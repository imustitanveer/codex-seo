# DataForSEO MCP Setup (Codex)

Use this to configure DataForSEO MCP access in Codex.

## Prerequisites

- DataForSEO account credentials
- Node.js 20+
- `npx` available

## Example MCP configuration

Add a `dataforseo` MCP server entry in your Codex MCP settings (location depends on your Codex runtime):

```json
{
  "mcpServers": {
    "dataforseo": {
      "command": "npx",
      "args": ["-y", "dataforseo-mcp-server"],
      "env": {
        "DATAFORSEO_USERNAME": "your-email",
        "DATAFORSEO_PASSWORD": "your-password",
        "ENABLED_MODULES": "SERP,KEYWORDS_DATA,ONPAGE,DATAFORSEO_LABS,BACKLINKS,DOMAIN_ANALYTICS,BUSINESS_DATA,CONTENT_ANALYSIS,AI_OPTIMIZATION",
        "FIELD_CONFIG_PATH": "/absolute/path/to/field-config.json"
      }
    }
  }
}
```

## Field config path

If you installed this extension with default settings, field config is typically at:

- macOS/Linux: `~/.codex/skills/seo-dataforseo/field-config.json`
- Windows: `%USERPROFILE%\\.codex\\skills\\seo-dataforseo\\field-config.json`

## Verification

1. Restart Codex.
2. Run a simple prompt with `$seo-dataforseo`.
3. Confirm tool calls succeed before running large/bulk requests.
