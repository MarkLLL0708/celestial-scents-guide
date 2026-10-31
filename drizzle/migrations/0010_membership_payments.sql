CREATE TABLE public.entitlements (
  user_id uuid PRIMARY KEY,
  premium boolean NOT NULL DEFAULT false,
  premium_since timestamptz,
  credit_vnd integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.entitlements TO authenticated;
GRANT ALL ON public.entitlements TO service_role;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_entitlement ON public.entitlements FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY admin_entitlement ON public.entitlements FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.consultation_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  slot_at timestamptz NOT NULL,
  duration_min integer NOT NULL DEFAULT 60,
  full_name text NOT NULL,
  zalo text NOT NULL,
  questions text NOT NULL DEFAULT '',
  price_vnd integer NOT NULL,
  credit_applied_vnd integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'pending_payment',
  meeting_link text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX booking_slot_taken ON public.consultation_bookings (slot_at) WHERE status <> 'cancelled';
GRANT SELECT ON public.consultation_bookings TO authenticated;
GRANT ALL ON public.consultation_bookings TO service_role;
ALTER TABLE public.consultation_bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_bookings ON public.consultation_bookings FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY admin_bookings ON public.consultation_bookings FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL,
  amount_vnd integer NOT NULL,
  transfer_code text NOT NULL UNIQUE,
  booking_id uuid REFERENCES public.consultation_bookings(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  sepay_tx_id bigint,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_orders ON public.orders FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY admin_orders ON public.orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.guarantee_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id),
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'submitted',
  credit_vnd integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);
GRANT SELECT ON public.guarantee_claims TO authenticated;
GRANT ALL ON public.guarantee_claims TO service_role;
ALTER TABLE public.guarantee_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_claims ON public.guarantee_claims FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY admin_claims ON public.guarantee_claims FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.sepay_transactions (
  id bigint PRIMARY KEY,
  payload jsonb NOT NULL,
  matched_order uuid,
  received_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.sepay_transactions TO service_role;
ALTER TABLE public.sepay_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_sepay ON public.sepay_transactions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
GRANT SELECT ON public.sepay_transactions TO authenticated;

-- Atomic: mark paid + unlock. Only service_role may call.
CREATE OR REPLACE FUNCTION public.settle_sepay_payment(_tx bigint, _code text, _amount integer, _payload jsonb)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.orders%ROWTYPE;
BEGIN
  INSERT INTO public.sepay_transactions(id, payload) VALUES (_tx, _payload) ON CONFLICT (id) DO NOTHING;
  IF NOT FOUND THEN RETURN 'duplicate'; END IF;
  SELECT * INTO o FROM public.orders WHERE transfer_code = upper(_code) FOR UPDATE;
  IF NOT FOUND THEN RETURN 'no_order'; END IF;
  IF o.status = 'paid' THEN RETURN 'already_paid'; END IF;
  IF _amount < o.amount_vnd THEN RETURN 'underpaid'; END IF;
  UPDATE public.orders SET status = 'paid', paid_at = now(), sepay_tx_id = _tx WHERE id = o.id;
  UPDATE public.sepay_transactions SET matched_order = o.id WHERE id = _tx;
  IF o.kind = 'premium' THEN
    INSERT INTO public.entitlements(user_id, premium, premium_since) VALUES (o.user_id, true, now())
    ON CONFLICT (user_id) DO UPDATE SET premium = true, premium_since = coalesce(public.entitlements.premium_since, now()), updated_at = now();
  ELSIF o.kind = 'booking' AND o.booking_id IS NOT NULL THEN
    UPDATE public.consultation_bookings SET status = 'confirmed' WHERE id = o.booking_id;
  END IF;
  RETURN 'paid';
END $$;
REVOKE ALL ON FUNCTION public.settle_sepay_payment(bigint, text, integer, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.settle_sepay_payment(bigint, text, integer, jsonb) TO service_role;