# Project architecture rules

- Daisycon confirms all matched feed listings in batches before optional enrichment; enrichment uses bounded parallel writes in oldest-update order, so time limits cannot hide present listings or starve a fixed feed tail.

- Homepage and shared search links use the shared budget parser/serializer; minimum and maximum prices remain explicit across list and map queries and are never cleared by price facets, so searches cannot silently exceed the chosen budget.
- Pages are server-rendered by TanStack Start; city hub and filter metadata comes from one active-rental snapshot loader with municipal aliases merged, and build-time sitemaps in dist use active canonical property URLs split per city plus only indexable city pages, without generated lastmod fallbacks, so crawlers get current HTML and focused URL lists without a static-file cap.
- Browser-only libraries (Leaflet, pdfjs) load only on the client via clientOnlyLazy or dynamic import at point of use, because module-scope window access silently drops server-rendered content.
- Property summaries derive only from supplied listing fields; missing availability dates and room totals remain unknown, so editorial content and structured data cannot invent rental conditions.
- Property detail display data passes through propertyDetailData and shares propertyFacts labels; missing text, photos, prices, dates and coordinates stay safe and unknown, so incomplete feeds cannot crash rendering or fabricate facts.

- Public property overview queries share a projection with only the first photo and no raw importer payload; full detail and editor reads remain separate so galleries and editing stay complete.
- Runtime DOM AI translation is disabled on both client and edge endpoint; fixed locale files own UI translations to prevent per-visitor generation costs.
- Admin dashboard property reads use only summary fields and the first photo; paginated editing reads remain complete to avoid loading all listing descriptions for statistics.

- TikTok automation posts recent active rentals as photo carousels by default, uses up to 35 real listing photos, and includes the canonical property URL in every caption, because each social post must lead directly to its listing.- Listing landing pages use one structure, /huurwoningen|koopwoningen/{city}/{filter}; old type/budget/aanbod-in paths redirect there and filter pages are indexed only with enough listings, to avoid duplicate URLs for one search intent.
- Agencies (makelaars) are owned via agencies.owner_user_id, not a role; their feed listings are stored as properties with user_id = owner and agency_id set, so existing property RLS covers editing.
- Agency removal uses an admin-authorized transactional RPC that deactivates associated listings before deleting the agency, preserving property history and the owner's user account.
- Profile creation runs through an idempotent app-owned auth signup trigger so every registered account appears in profile-based user management without assigning privileges from user metadata.

- Public listing pages use providerPage for filtered per-provider ranges and providerOrder for loaded sets; global provider-priority slots preserve stable id tie-breaks and page-sized reads instead of reordering individual pages.

- Explore derives city and source facets from loaded map listings within the viewport or postcode radius, excluding each facet's own selection so users can switch filters without extra nationwide queries.
- Shared Logo renders the uploaded color or light CDN asset, while favicon and installed-app icons remain local public files, so every placement uses the supplied identity without duplicating artwork.
- The alert-digest template owns its email layout and theme separately from other transactional emails, so housing-mail redesigns cannot alter authentication, contact or welcome messages.
- Press publications store optional editorial image metadata and a related blog slug in their existing data object, so rich releases remain compatible with automated releases without schema changes.
- City rental insights share a paginated exact-city active-rental query and pure statistical calculation across city and canonical rental routes, with attributed local context and explicit samples, so price comparisons never mix sales or silently truncated listing data.
- Facebook captions and link attachments share the edge-function listing URL helper, including daily video captions, so every posting path follows the same destination rule.
- Visitor browsers never call third-party geodata services (Overpass, PDOK, Nominatim) directly; they go through /api/public proxy routes with fallback sources, so outages cannot cause console errors or broken pages.
- Property detail routes prefetch the listing in their loader via propertyQueryOptions and build head() from the shared propertySeo helper, with SSR query dehydration in the router, so the first HTML carries the full page, title and canonical.
- Root head carries only sitewide tags; each page's title, description, robots, canonical and share tags come from its route head() or from SEOHead's React-hoisted tags (skipped when the route head sets a title), so server HTML always has exactly one page-specific title.
- Experiments assign variants client-side after hydration with server HTML always rendering control, so tests never create SEO duplicates or flicker-dependent content.

- Account features linked through LocalizedLink must have explicit NL/EN/DE/FR routes using the same page component and private-page metadata, so localized URLs never fall through to legacy city redirects.
- HuurzoneTip swaps to built-in EN/DE/FR expat copy on non-NL locales, ignoring Dutch props, so foreign visitors always get an understandable affiliate prompt.
- Build-time public snapshots are skipped only in development mode; production sitemap generation still fails on source errors, so preview availability does not depend on live data and publishing cannot silently ship partial sitemaps.

- Public homepage and listing loaders prefetch the same shared query options used by their components, so SSR includes real cards and hydration reuses the first page without duplicate fetching.
- Canonical URLs pass through seoUrl to strip tracking, fragments and trailing slashes; absent social images stay absent instead of falling back to brand artwork.
- Landing filters are parsed once in landingFilters for loaders and pages; manual SEO HTML checks run with at most two concurrent requests and never infer Google indexation from HTML.
- Search SSR and interactive list queries share searchFilters and city-name query options, so URL budgets, income caps and fuzzy city matching produce the same first-page cache key.
- SEOHead and property heads apply seoLanguagePolicy to canonical, robots and alternates in both server HTML and hydration, so translated pages cannot silently acquire conflicting crawl directives.
- Press, postcode and buurt routes prefetch shared query options in their loaders; postcode and buurt pages are noindex below 6 active rentals and press source errors never render as 404, so crawlers get real first HTML without thin or false-missing pages.
- Rent-index and heatmap routes prefetch rentalReportQueries, which page through all exact-city active rentals and throw on source errors; they are noindex below 6 rentals (heatmap also needs a postcode with 3 prices), so reports never show truncated or invented samples.
- Top lists, market monitor and CBS figure pages prefetch cityReportQueries in their loaders with exact-city, paginated reads; rent stats exclude sales and thin samples are noindex, so first HTML never shows truncated or mixed figures.
- City hub and filter pages skip their own CollectionPage/ItemList/Breadcrumb JSON-LD when the route head already emits it (useRouteHeadSchema), so each page carries one copy of every schema type.
- City sitemaps add postcode (6 rentals by 4-digit prefix), rent-index, heatmap and buurt paths via reportPaths, counted exactly as those pages count (exact city name, 6 rentals, heatmap postcode with 3 located prices), so the sitemap never lists URLs that render noindex.
- Property lists render PropertyCard inside the shared property-grid utility (auto-fill columns, non-card children span the full row), so every listing page uses the same 3-column card layout without per-page breakpoints.
- Text uses a metric-matched "Sora Fallback" and ad slots reserve their height while banners load, so font swaps and late banners cannot shift the layout (CLS).
- Listing banners use property-ad-grid container queries to follow six cards in three columns or eight in four columns, so advertisements never interrupt a full desktop row.
- Homepage highlight selection runs after hydration and remembers the previous choice in session storage, so random visits do not mismatch server HTML or repeat when alternatives exist.

- Property detail response widgets share PropertyResponseCta; primary and sticky affiliate CTAs use native sponsored anchors with non-blocking click logging so navigation does not depend on popup scripts.
- Overview card CTAs reuse their enclosing canonical detail link instead of opening affiliate popups, so visitors review the listing before responding on the detail page.

- International editorial routes use internationalContent for their catalog, explicit content language and self-canonical heads; original prefixed translations retain Dutch-only crawl policy. International city queries and their sitemap use exact municipal aliases and six active rentals, so publishing never promotes thin or mismatched selections.

- Retired portal sources share retiredPortals for HTTP 301 targets and sitemap exclusions; import endpoints and schedules are removed while property rows stay inactive, preserving historical links without restoring obsolete supply.

- Retired website features share retiredFeatures for server and client redirects and sitemap exclusions; redirect-only routes never import retired screens, and database write privileges stay revoked so hidden registrations cannot still accept submissions.

- Edge jobs that publish public pages (imports, blog, press) report them through _shared/indexNow.ts as soon as each batch is saved, so time-limited runs still notify Bing.
