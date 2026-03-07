#!/usr/bin/env bash
set -euo pipefail

TARGET_DIR="${CODEX_HOME:-${HOME}/.codex}/skills"

if [[ "${1:-}" == "--target" ]]; then
  TARGET_DIR="$2"
fi

rm -rf "${TARGET_DIR}/seo-dataforseo"
echo "Removed: ${TARGET_DIR}/seo-dataforseo"
echo "If configured, remove dataforseo MCP server from your Codex MCP settings manually."
