REVOKE INSERT, UPDATE ON public.agencies, public.agency_claim_requests, public.makelaar_leads, public.property_comments, public.chat_messages, public.conversations, public.housing_applications FROM PUBLIC, anon, authenticated, service_role;
REVOKE SELECT ON public.property_comments, public.chat_messages, public.conversations FROM anon, authenticated;
COMMENT ON TABLE public.agencies IS 'DEPRECATED: agency registration and portal retired at owner request; historical references retained.';
COMMENT ON TABLE public.agency_claim_requests IS 'DEPRECATED: office claims retired; no new submissions.';
COMMENT ON TABLE public.makelaar_leads IS 'DEPRECATED: agency lead registration retired; no new submissions.';
COMMENT ON TABLE public.property_comments IS 'DEPRECATED: public property comments retired; historical records retained.';
COMMENT ON TABLE public.chat_messages IS 'DEPRECATED: internal messages retired; historical records retained.';
COMMENT ON TABLE public.conversations IS 'DEPRECATED: internal chat retired; historical records retained.';
COMMENT ON TABLE public.housing_applications IS 'DEPRECATED: application tracker retired; historical records retained.';