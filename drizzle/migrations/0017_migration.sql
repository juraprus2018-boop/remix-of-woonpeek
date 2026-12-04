CREATE TABLE public.amenity_cache (
  cache_key text PRIMARY KEY,
  results jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.amenity_cache ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.amenity_cache TO service_role;