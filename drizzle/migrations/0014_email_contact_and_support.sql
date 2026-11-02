ALTER TABLE public.consultation_bookings ADD COLUMN contact_email text;
ALTER TABLE public.consultation_bookings ALTER COLUMN zalo SET DEFAULT '';
COMMENT ON COLUMN public.consultation_bookings.zalo IS 'DEPRECATED: replaced by contact_email';

CREATE TABLE public.support_inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket text NOT NULL DEFAULT ('SN-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6))),
  user_id uuid,
  name text NOT NULL,
  email text NOT NULL,
  topic text NOT NULL,
  message text NOT NULL,
  lang text NOT NULL DEFAULT 'vi',
  ai_answer text,
  status text NOT NULL DEFAULT 'resolved_ai',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.support_inquiries TO authenticated;
GRANT ALL ON public.support_inquiries TO service_role;
ALTER TABLE public.support_inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_inquiries ON public.support_inquiries FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));