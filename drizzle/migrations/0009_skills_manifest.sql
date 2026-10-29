CREATE TABLE public.skills_manifest (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_set text NOT NULL,
  name text NOT NULL,
  path text NOT NULL UNIQUE,
  kind text NOT NULL DEFAULT 'reference',
  size_kb numeric NOT NULL DEFAULT 0,
  domains text[] NOT NULL DEFAULT '{}',
  priority integer NOT NULL DEFAULT 50,
  risky boolean NOT NULL DEFAULT false,
  enabled boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skills_manifest TO authenticated;
GRANT ALL ON public.skills_manifest TO service_role;
ALTER TABLE public.skills_manifest ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_skills ON public.skills_manifest FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
INSERT INTO public.app_settings(key, value) VALUES
  ('SKILLS_ENGINE', '"off"'), ('RISKY_DOMAINS', '"off"'), ('MAX_SKILL_KB', '140')
ON CONFLICT (key) DO NOTHING;