CREATE TABLE public.reading_cache (
  key text PRIMARY KEY,
  title text NOT NULL,
  lines jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.reading_cache TO service_role;
ALTER TABLE public.reading_cache ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.reading_cache IS 'Server-only: finished chapter readings keyed by a SHA-256 of calculated chart facts + context + topic + language (no birth inputs).';