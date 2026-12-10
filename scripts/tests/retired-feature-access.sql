-- All checks must return true. Historical records are deliberately retained.
SELECT
  NOT EXISTS (
    SELECT 1 FROM unnest(ARRAY['agencies', 'agency_claim_requests', 'makelaar_leads', 'property_comments', 'chat_messages', 'conversations', 'housing_applications']) AS t(name)
    CROSS JOIN unnest(ARRAY['anon', 'authenticated', 'service_role']) AS r(name)
    WHERE has_table_privilege(r.name, 'public.' || t.name, 'INSERT')
       OR has_table_privilege(r.name, 'public.' || t.name, 'UPDATE')
  ) AS retired_submissions_blocked,
  NOT EXISTS (
    SELECT 1 FROM cron.job WHERE jobname IN ('makelaar-feed-import-daily', 'agency-feed-import-daily', 'fetch-realtors-weekly', 'fetch-search-console-daily', 'rollup-traffic-hourly')
  ) AS retired_jobs_removed,
  EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'daisycon-import-daily') AS partner_import_retained,
  has_table_privilege('anon', 'public.daisycon_clicks', 'INSERT') AS affiliate_click_logging_retained;
