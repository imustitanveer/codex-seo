---
name: seo-audit
description: >
  Run a full website SEO audit in Codex: crawl up to 500 pages, evaluate technical
  SEO, content quality, on-page signals, schema, performance, images, and AI search
  readiness, then produce a health score and prioritized action plan.
---

# Full Website SEO Audit (Codex)

Use this skill when the user asks for a full SEO audit, website health check, or complete SEO analysis of a domain.

## Invocation

- Explicit: `$seo-audit` followed by URL and scope
- Natural language: "Run a full SEO audit for https://example.com"

## Workflow

1. Fetch homepage HTML using `scripts/fetch_page.py`.
2. Detect business type from homepage signals.
3. Crawl internal URLs (up to 500 pages), respecting robots.txt and redirect limits.
4. Run category analysis:
   - Technical SEO: crawlability, indexability, security, canonicalization, CWV
   - Content quality: E-E-A-T signals, thin/duplicate content, readability
   - On-page SEO: titles, meta descriptions, headings, internal linking
   - Structured data: schema presence, quality, and opportunities
   - Performance: LCP, INP, CLS and rendering bottlenecks
   - Images: alt text coverage, size/format/compression issues
   - AI search readiness: citability structure and authority signals
5. Aggregate results into an SEO Health Score (0-100).
6. Produce a prioritized remediation plan (Critical, High, Medium, Low).

## Crawl Configuration

- Max pages: 500
- Respect robots.txt: Yes
- Follow redirects: Yes (max 3 hops)
- Timeout per page: 30 seconds
- Concurrent requests: 5
- Delay between requests: 1 second

## Helper Scripts

- `scripts/fetch_page.py`: fetch HTML with redirect handling and SSRF protection
- `scripts/parse_html.py`: parse titles, meta, headings, links, schema, word count
- `scripts/analyze_visual.py`: Playwright checks for above-the-fold and mobile basics
- `scripts/capture_screenshot.py`: screenshot capture for desktop/mobile evidence

## Output Artifacts

- `FULL-AUDIT-REPORT.md`: complete findings and evidence
- `ACTION-PLAN.md`: prioritized fixes with impact and urgency
- `screenshots/`: desktop/mobile captures (if Playwright is available)

## Scoring Weights

| Category | Weight |
|----------|--------|
| Technical SEO | 25% |
| Content Quality | 25% |
| On-Page SEO | 20% |
| Schema / Structured Data | 10% |
| Performance (CWV) | 10% |
| Images | 5% |
| AI Search Readiness | 5% |

## Optional Live Data Enrichment

If DataForSEO MCP tools are available, enrich the audit with live SERP, backlinks, on-page/lighthouse data, listings, and AI visibility signals.
