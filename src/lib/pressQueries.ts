import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const pressListOptions = () =>
  queryOptions({
    queryKey: ["press-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("press_releases")
        .select("slug, kind, title, summary, city_name, reference_date, sample_size, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });

/** Returns null only when the release does not exist; source errors throw so they never look like a 404. */
export const pressReleaseOptions = (slug: string) =>
  queryOptions({
    queryKey: ["press", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("press_releases")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .maybeSingle();
      if (error) throw error;
      return data ?? null;
    },
  });
