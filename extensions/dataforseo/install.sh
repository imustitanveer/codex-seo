#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
EXT_DIR="${ROOT_DIR}/extensions/dataforseo"
TARGET_DIR="${CODEX_HOME:-${HOME}/.codex}/skills"

if [[ "${1:-}" == "--target" ]]; then
  TARGET_DIR="$2"
fi

mkdir -p "${TARGET_DIR}/seo-dataforseo"
cp "${EXT_DIR}/skills/seo-dataforseo/SKILL.md" "${TARGET_DIR}/seo-dataforseo/SKILL.md"
cp "${EXT_DIR}/field-config.json" "${TARGET_DIR}/seo-dataforseo/field-config.json"

echo "Installed: ${TARGET_DIR}/seo-dataforseo"
echo "Next: configure your Codex MCP settings for dataforseo-mcp-server."
