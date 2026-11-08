-- Anonymous AI/share usage is capped server-side; allow the new usage categories.
ALTER TABLE public.ask_usage DROP CONSTRAINT IF EXISTS ask_usage_source_check;
ALTER TABLE public.ask_usage ADD CONSTRAINT ask_usage_source_check
  CHECK (source = ANY (ARRAY['library','ai','fallback','limited','skill','reading','share']));
CREATE INDEX IF NOT EXISTS ask_usage_source_time ON public.ask_usage (source, created_at DESC);
GRANT ALL ON public.ask_usage TO service_role;

-- Shared summaries are now created and read only through validated server functions.
DROP POLICY IF EXISTS create_shared ON public.shared_readings;
DROP POLICY IF EXISTS read_shared ON public.shared_readings;
REVOKE ALL ON public.shared_readings FROM anon, authenticated;
GRANT ALL ON public.shared_readings TO service_role;
ALTER TABLE public.shared_readings ENABLE ROW LEVEL SECURITY;