CREATE TABLE public.shared_readings (
  id text PRIMARY KEY DEFAULT substr(md5(random()::text || clock_timestamp()::text), 1, 12),
  lang text NOT NULL DEFAULT 'vi',
  tier text NOT NULL DEFAULT 'free',
  chapters jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT shared_tier CHECK (tier IN ('free','premium')),
  CONSTRAINT shared_lang CHECK (lang IN ('en','vi')),
  CONSTRAINT shared_size CHECK (jsonb_typeof(chapters) = 'array' AND jsonb_array_length(chapters) BETWEEN 1 AND 15 AND octet_length(chapters::text) < 30000)
);
GRANT SELECT, INSERT ON public.shared_readings TO anon, authenticated;
GRANT ALL ON public.shared_readings TO service_role;
ALTER TABLE public.shared_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_shared ON public.shared_readings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY create_shared ON public.shared_readings FOR INSERT TO anon, authenticated WITH CHECK (true);