# MCP Integration

## Overview

Core skills work without MCP. MCP integrations are optional enrichments for live data.

## Supported integrations in this repo

- DataForSEO extension (`extensions/dataforseo`)
- Any additional MCP servers you configure in Codex

## Codex setup pattern

Configure MCP servers in your Codex environment settings, then verify tools are available in-session before invoking extension skills.

## DataForSEO notes

When DataForSEO MCP tools are available, `seo-dataforseo` can provide:
- live SERP snapshots
- keyword metrics
- backlink and competitor data
- on-page/lighthouse analysis
- GEO/LLM mention signals

If tools are unavailable, extension skills should fail gracefully and continue with best-effort non-MCP analysis.

## Best practices

- Treat live data calls as cost-sensitive operations.
- Prefer narrow prompts (specific keyword/domain/page) over broad bulk calls.
- Cache outputs in your working artifacts to avoid repeated calls.
