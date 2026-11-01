COMMENT ON TABLE public.perfumes IS 'DEPRECATED: perfume feature removed; no app code reads or writes this table. Drop after next publish.';
REVOKE SELECT ON public.perfumes FROM anon;