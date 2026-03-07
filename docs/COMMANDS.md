# Skill Invocation Reference (Codex)

This repository is skill-based, not slash-command based.

## Invocation styles

### Explicit skill invocation

```text
$seo-audit audit https://example.com and give me prioritized fixes
$seo-page analyze https://example.com/pricing
$seo-schema validate schema on https://example.com
$seo-sitemap analyze https://example.com/sitemap.xml
$seo-plan build a SaaS SEO roadmap for 6 months
```

### Natural language

```text
Run a full SEO audit for https://example.com.
Check this page for technical SEO issues: https://example.com/about.
Generate hreflang tags for en-US, en-GB, and fr-FR versions.
```

Codex may auto-discover matching skills from metadata. Use `$skill-name` when you want deterministic routing.

## Main skills

- `seo`: orchestrator and routing
- `seo-audit`: full-site audit
- `seo-page`: page-level deep analysis
- `seo-technical`: technical SEO
- `seo-content`: E-E-A-T and content quality
- `seo-schema`: structured data
- `seo-sitemap`: sitemap analysis/generation
- `seo-images`: image optimization
- `seo-geo`: AI search/GEO optimization
- `seo-plan`: SEO strategy planning
- `seo-programmatic`: programmatic SEO
- `seo-competitor-pages`: comparison page generation
- `seo-hreflang`: international SEO

## Optional extension skill

- `seo-dataforseo`: live data via DataForSEO MCP tools

Use it as:

```text
$seo-dataforseo get live SERP results for "best crm for startups"
$seo-dataforseo analyze backlinks for example.com
$seo-dataforseo fetch LLM mention trends for my brand
```
