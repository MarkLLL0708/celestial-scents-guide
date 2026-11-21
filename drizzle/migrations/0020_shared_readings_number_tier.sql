DO $$ DECLARE c text; BEGIN
SELECT conname INTO c FROM pg_constraint WHERE conrelid='public.shared_readings'::regclass AND pg_get_constraintdef(oid) LIKE '%tier = ANY%';
IF c IS NOT NULL THEN EXECUTE format('ALTER TABLE public.shared_readings DROP CONSTRAINT %I', c); END IF; END $$;
ALTER TABLE public.shared_readings ADD CONSTRAINT shared_readings_tier_check CHECK (tier IN ('free','premium','palm','number'));