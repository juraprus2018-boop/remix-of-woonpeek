CREATE TABLE public.facebook_daily_posts (
  post_date date PRIMARY KEY,
  kind text NOT NULL,
  city text,
  url text NOT NULL,
  caption text NOT NULL,
  facebook_post_id text,
  instagram_post_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.facebook_daily_posts TO authenticated;
GRANT ALL ON public.facebook_daily_posts TO service_role;
ALTER TABLE public.facebook_daily_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read daily Facebook posts" ON public.facebook_daily_posts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));