#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_CODEX_HOME="${CODEX_HOME:-${HOME}/.codex}"
TARGET_DIR="${DEFAULT_CODEX_HOME}/skills"
REMOVE_CLAUDE="false"

usage() {
  cat <<USAGE
Codex SEO uninstaller

Usage:
  ./uninstall.sh [options]

Options:
  --target <dir>           Skill directory to remove from (default: ${DEFAULT_CODEX_HOME}/skills)
  --remove-claude-legacy   Also remove ~/.claude/skills copies for migrated users
  -h, --help               Show this help
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      TARGET_DIR="$2"
      shift 2
      ;;
    --remove-claude-legacy)
      REMOVE_CLAUDE="true"
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      usage
      exit 1
      ;;
  esac
done

if [[ ! -d "${TARGET_DIR}" ]]; then
  echo "Nothing to remove: ${TARGET_DIR} does not exist"
  exit 0
fi

for skill_dir in "${ROOT_DIR}/skills"/*/; do
  [[ -d "${skill_dir}" ]] || continue
  skill_name="$(basename "${skill_dir}")"
  rm -rf "${TARGET_DIR}/${skill_name}"
done

for shared in schema pdf scripts hooks requirements.txt; do
  rm -rf "${TARGET_DIR}/seo-shared-${shared}" 2>/dev/null || true
done

if [[ "${REMOVE_CLAUDE}" == "true" ]]; then
  CLAUDE_DIR="${HOME}/.claude/skills"
  for skill_dir in "${ROOT_DIR}/skills"/*/; do
    [[ -d "${skill_dir}" ]] || continue
    skill_name="$(basename "${skill_dir}")"
    rm -rf "${CLAUDE_DIR}/${skill_name}"
  done
fi

echo "Uninstall complete."
