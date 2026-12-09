ALTER TABLE public.ask_usage DROP CONSTRAINT IF EXISTS ask_usage_source_check;
ALTER TABLE public.ask_usage ADD CONSTRAINT ask_usage_source_check CHECK (source = ANY (ARRAY['library','ai','fallback','limited','skill','reading','share','palm','chat','contact','click']));

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS paid_vnd integer NOT NULL DEFAULT 0;
UPDATE public.orders SET paid_vnd = amount_vnd WHERE status = 'paid' AND paid_vnd = 0;

DROP INDEX IF EXISTS public.booking_slot_taken;
CREATE UNIQUE INDEX booking_slot_taken ON public.consultation_bookings (slot_at) WHERE status NOT IN ('cancelled','expired','paid_after_expiry');

CREATE OR REPLACE FUNCTION public.expire_stale_bookings()
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b record; n integer := 0;
BEGIN
  FOR b IN
    SELECT cb.id, cb.user_id, cb.credit_applied_vnd FROM public.consultation_bookings cb
    WHERE cb.status = 'pending_payment' AND cb.created_at < now() - interval '30 minutes'
      AND NOT EXISTS (SELECT 1 FROM public.orders o WHERE o.booking_id = cb.id AND o.status = 'paid')
    FOR UPDATE SKIP LOCKED
  LOOP
    UPDATE public.consultation_bookings SET status = 'expired' WHERE id = b.id;
    IF b.credit_applied_vnd > 0 THEN
      INSERT INTO public.entitlements(user_id, credit_vnd) VALUES (b.user_id, b.credit_applied_vnd)
      ON CONFLICT (user_id) DO UPDATE SET credit_vnd = public.entitlements.credit_vnd + EXCLUDED.credit_vnd, updated_at = now();
    END IF;
    n := n + 1;
  END LOOP;
  RETURN n;
END $$;

CREATE OR REPLACE FUNCTION public.add_credit(_user uuid, _amount integer)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE total integer;
BEGIN
  IF _amount < 0 THEN RAISE EXCEPTION 'negative credit'; END IF;
  INSERT INTO public.entitlements(user_id, credit_vnd) VALUES (_user, _amount)
  ON CONFLICT (user_id) DO UPDATE SET credit_vnd = public.entitlements.credit_vnd + EXCLUDED.credit_vnd, updated_at = now()
  RETURNING credit_vnd INTO total;
  RETURN total;
END $$;

CREATE OR REPLACE FUNCTION public.book_master(_user uuid, _slot timestamptz, _minutes integer, _name text, _email text, _questions text, _price integer, _code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE credit integer := 0; applied integer; due integer; bid uuid; o public.orders%ROWTYPE; open_b public.consultation_bookings%ROWTYPE;
BEGIN
  PERFORM public.expire_stale_bookings();
  INSERT INTO public.entitlements(user_id) VALUES (_user) ON CONFLICT (user_id) DO NOTHING;
  SELECT credit_vnd INTO credit FROM public.entitlements WHERE user_id = _user FOR UPDATE;
  SELECT * INTO open_b FROM public.consultation_bookings WHERE user_id = _user AND status = 'pending_payment' ORDER BY created_at DESC LIMIT 1;
  IF FOUND THEN
    SELECT * INTO o FROM public.orders WHERE booking_id = open_b.id ORDER BY created_at DESC LIMIT 1;
    RETURN jsonb_build_object('error', null, 'existing', true, 'booking_id', open_b.id, 'applied', open_b.credit_applied_vnd,
      'order_id', o.id, 'code', o.transfer_code, 'amount', o.amount_vnd);
  END IF;
  applied := least(_price, greatest(coalesce(credit, 0), 0));
  due := _price - applied;
  BEGIN
    INSERT INTO public.consultation_bookings(user_id, slot_at, duration_min, full_name, zalo, contact_email, questions, price_vnd, credit_applied_vnd, status)
    VALUES (_user, _slot, _minutes, _name, '', _email, _questions, _price, applied, CASE WHEN due = 0 THEN 'confirmed' ELSE 'pending_payment' END)
    RETURNING id INTO bid;
  EXCEPTION WHEN unique_violation THEN
    RETURN jsonb_build_object('error', 'taken');
  END;
  IF applied > 0 THEN
    UPDATE public.entitlements SET credit_vnd = credit_vnd - applied, updated_at = now() WHERE user_id = _user;
  END IF;
  IF due > 0 THEN
    INSERT INTO public.orders(user_id, kind, amount_vnd, transfer_code, booking_id) VALUES (_user, 'booking', due, _code, bid) RETURNING * INTO o;
    RETURN jsonb_build_object('error', null, 'existing', false, 'booking_id', bid, 'applied', applied, 'order_id', o.id, 'code', o.transfer_code, 'amount', o.amount_vnd);
  END IF;
  RETURN jsonb_build_object('error', null, 'existing', false, 'booking_id', bid, 'applied', applied, 'order_id', null);
END $$;

CREATE OR REPLACE FUNCTION public.apply_refund(_request uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.refund_requests%ROWTYPE; o public.orders%ROWTYPE;
BEGIN
  SELECT * INTO r FROM public.refund_requests WHERE id = _request AND status = 'pending' FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_pending'; END IF;
  UPDATE public.refund_requests SET status = 'refunded', decided_at = now() WHERE id = r.id;
  SELECT * INTO o FROM public.orders WHERE id = r.order_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'refunded'; END IF;
  UPDATE public.orders SET status = 'refunded' WHERE id = o.id;
  IF o.kind = 'premium' THEN
    IF NOT EXISTS (SELECT 1 FROM public.orders WHERE user_id = o.user_id AND kind = 'premium' AND status = 'paid' AND id <> o.id) THEN
      UPDATE public.entitlements SET premium = false, updated_at = now() WHERE user_id = o.user_id;
    END IF;
  ELSIF o.kind = 'booking' AND o.booking_id IS NOT NULL THEN
    UPDATE public.consultation_bookings SET status = 'cancelled' WHERE id = o.booking_id;
  END IF;
  RETURN 'refunded';
END $$;

CREATE OR REPLACE FUNCTION public.settle_sepay_payment(_tx bigint, _code text, _amount integer, _payload jsonb)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders%ROWTYPE; bstatus text; total integer;
BEGIN
  INSERT INTO public.sepay_transactions(id, payload) VALUES (_tx, _payload) ON CONFLICT (id) DO NOTHING;
  IF NOT FOUND THEN RETURN 'duplicate'; END IF;
  SELECT * INTO o FROM public.orders WHERE transfer_code = upper(_code) FOR UPDATE;
  IF NOT FOUND THEN RETURN 'no_order'; END IF;
  UPDATE public.sepay_transactions SET matched_order = o.id WHERE id = _tx;
  IF o.status = 'paid' THEN RETURN 'already_paid'; END IF;
  total := o.paid_vnd + greatest(_amount, 0);
  UPDATE public.orders SET paid_vnd = total WHERE id = o.id;
  IF total < o.amount_vnd THEN RETURN 'partial'; END IF;
  UPDATE public.orders SET status = 'paid', paid_at = now(), sepay_tx_id = _tx WHERE id = o.id;
  IF o.kind = 'premium' THEN
    INSERT INTO public.entitlements(user_id, premium, premium_since) VALUES (o.user_id, true, now())
    ON CONFLICT (user_id) DO UPDATE SET premium = true, premium_since = coalesce(public.entitlements.premium_since, now()), updated_at = now();
  ELSIF o.kind = 'booking' AND o.booking_id IS NOT NULL THEN
    SELECT status INTO bstatus FROM public.consultation_bookings WHERE id = o.booking_id FOR UPDATE;
    IF bstatus = 'pending_payment' THEN
      UPDATE public.consultation_bookings SET status = 'confirmed' WHERE id = o.booking_id;
    ELSE
      UPDATE public.consultation_bookings SET status = 'paid_after_expiry' WHERE id = o.booking_id;
    END IF;
  END IF;
  RETURN 'paid';
END $$;

REVOKE ALL ON FUNCTION public.expire_stale_bookings() FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.add_credit(uuid, integer) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.book_master(uuid, timestamptz, integer, text, text, text, integer, text) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.apply_refund(uuid) FROM public, anon, authenticated;
REVOKE ALL ON FUNCTION public.settle_sepay_payment(bigint, text, integer, jsonb) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_stale_bookings() TO service_role;
GRANT EXECUTE ON FUNCTION public.add_credit(uuid, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.book_master(uuid, timestamptz, integer, text, text, text, integer, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.apply_refund(uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.settle_sepay_payment(bigint, text, integer, jsonb) TO service_role;