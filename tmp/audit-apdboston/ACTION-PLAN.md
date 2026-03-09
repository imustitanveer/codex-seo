# APD Boston - Prioritized SEO Action Plan

## Week 0-1 (Critical + High)
1. **Unblock crawl/index infrastructure**
- Permit public access to:
  - `/robots.txt`
  - `/sitemap.xml` (or `/sitemap_index.xml`, `/wp-sitemap.xml`)
  - Primary service/location URLs
- Review IP2Location Country Blocker rules and whitelist major crawler user-agents and networks where possible.
- Success criteria:
  - All endpoints return `200` to external checks.

2. **Robots and sitemap hardening**
- Publish a clean `robots.txt` with:
  - `User-agent: *`
  - clear `Disallow` only for private/admin paths
  - `Sitemap: https://apdboston.com/sitemap.xml` (or canonical sitemap index)
- Validate sitemap XML formatting and URL canonicals.

3. **Schema normalization**
- Keep one canonical `Organization`, one `WebSite`, one `LocalBusiness` graph per page.
- Fix `SearchAction.target` to full template URL.
- Correct `PostalAddress` field assignments (`streetAddress`, `addressLocality`, `postalCode`, etc.).

## Week 2-4 (Medium)
1. **Performance simplification**
- Trim inline CSS payloads.
- Defer or remove low-value third-party scripts.
- Prioritize critical rendering path for above-the-fold section.

2. **Content/E-E-A-T uplift on service pages**
- Add unique owner/crew expertise proof, project evidence, and service FAQs per page.
- Add clear local proof elements (permits, neighborhoods served, before/after case studies).

3. **AI/GEO cleanup**
- Fix encoding/character issues in `llms.txt`.
- Keep concise, citable summaries for key service pages.

## Validation Checklist (post-fix)
- `robots.txt`: 200 and valid
- Sitemap index + child sitemaps: 200 and parseable
- Homepage + 10 key URLs: 200 from external checks
- Rich Results / Schema validator: no critical errors
- CWV baseline captured and compared (mobile + desktop)
