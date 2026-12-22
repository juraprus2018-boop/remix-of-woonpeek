ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS rooms integer;

ALTER TABLE public.properties ADD COLUMN IF NOT EXISTS bedroom_estimate integer
  GENERATED ALWAYS AS (COALESCE(bedrooms, CASE WHEN rooms IS NOT NULL THEN GREATEST(rooms - 1, 0) END)) STORED;

CREATE INDEX IF NOT EXISTS properties_bedroom_estimate_idx ON public.properties (bedroom_estimate) WHERE status = 'actief';