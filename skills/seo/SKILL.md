---
name: seo
description: >
  Codex SEO orchestrator for full-site audits, page-level analysis, technical SEO,
  schema, sitemaps, images, GEO/AI search readiness, and strategic SEO planning.
  Use when users ask for SEO audits, rankings diagnostics, schema validation,
  Core Web Vitals guidance, sitemap reviews, or AI-search optimization.
---

# SEO Orchestrator (Codex-Native)

Use this as the top-level routing skill for SEO work in Codex.

## Invocation

- Explicit: `$seo` then describe the task.
- Natural language: "Audit https://example.com for SEO and prioritize fixes."
- Do not rely on Claude-style slash commands.

## Routing

Select one or more sub-skills based on user intent:

- `seo-audit`: full-site audit and scoring
- `seo-page`: single-page deep analysis
- `seo-technical`: crawlability, indexability, rendering, security
- `seo-content`: E-E-A-T and content quality
- `seo-schema`: structured data detection/validation/generation
- `seo-images`: image optimization analysis
- `seo-sitemap`: sitemap validation/generation
- `seo-geo`: AI search / GEO optimization
- `seo-plan`: strategic roadmap by business type
- `seo-programmatic`: programmatic SEO analysis/planning
- `seo-competitor-pages`: comparison/alternatives pages
- `seo-hreflang`: international SEO
- `seo-dataforseo` (optional extension): live SEO/MCP data enrichment

## Orchestration Workflow

1. Confirm URL/scope and any constraints (crawl depth, output format).
2. Detect business type (SaaS, local service, ecommerce, publisher, agency, other).
3. Run relevant sub-skills; parallelize independent analyses when possible.
4. Consolidate findings into one report with severity and owner-ready fixes.
5. Produce an SEO Health Score (0-100) with category weights below.

## Shared Scoring Model

| Category | Weight |
|----------|--------|
| Technical SEO | 25% |
| Content Quality | 25% |
| On-Page SEO | 20% |
| Schema / Structured Data | 10% |
| Performance (CWV) | 10% |
| Images | 5% |
| AI Search Readiness | 5% |

## Priority Levels

- Critical: indexing blockers or severe risk; fix immediately
- High: major ranking impact; fix within 1 week
- Medium: meaningful optimization; fix within 1 month
- Low: incremental improvement; backlog

## References

Load on demand from `references/`:

- `references/cwv-thresholds.md`
- `references/schema-types.md`
- `references/eeat-framework.md`
- `references/quality-gates.md`
