CREATE TABLE public.remedy_shipments (
  order_id uuid PRIMARY KEY REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  capsule text NOT NULL,
  full_name text NOT NULL,
  phone text NOT NULL,
  province text NOT NULL,
  address text NOT NULL,
  kit_vnd integer NOT NULL,
  shipping_vnd integer NOT NULL,
  carrier text NOT NULL DEFAULT 'jt',
  tracking_code text,
  shipped_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.remedy_shipments TO authenticated;
GRANT ALL ON public.remedy_shipments TO service_role;
ALTER TABLE public.remedy_shipments ENABLE ROW LEVEL SECURITY;
CREATE POLICY own_shipments ON public.remedy_shipments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY admin_shipments ON public.remedy_shipments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));