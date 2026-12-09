ALTER TABLE public.remedy_shipments ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;

CREATE OR REPLACE FUNCTION public.apply_refund(_request uuid)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.refund_requests%ROWTYPE; o public.orders%ROWTYPE; b public.consultation_bookings%ROWTYPE;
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
  ELSIF o.kind LIKE 'remedy:%' THEN
    UPDATE public.remedy_shipments SET cancelled_at = now() WHERE order_id = o.id AND cancelled_at IS NULL;
  ELSIF o.kind = 'booking' AND o.booking_id IS NOT NULL THEN
    SELECT * INTO b FROM public.consultation_bookings WHERE id = o.booking_id FOR UPDATE;
    IF FOUND AND b.status NOT IN ('cancelled', 'expired') THEN
      IF coalesce(b.credit_applied_vnd, 0) > 0 THEN
        INSERT INTO public.entitlements(user_id, credit_vnd) VALUES (o.user_id, b.credit_applied_vnd)
        ON CONFLICT (user_id) DO UPDATE SET credit_vnd = public.entitlements.credit_vnd + EXCLUDED.credit_vnd, updated_at = now();
      END IF;
      UPDATE public.consultation_bookings SET status = 'cancelled' WHERE id = b.id;
    END IF;
  END IF;
  RETURN 'refunded';
END $$;

REVOKE ALL ON FUNCTION public.apply_refund(uuid) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_refund(uuid) TO service_role;