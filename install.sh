#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_CODEX_HOME="${CODEX_HOME:-${HOME}/.codex}"
TARGET_DIR="${DEFAULT_CODEX_HOME}/skills"
INSTALL_CLAUDE="false"
INSTALL_DEPS="true"
INSTALL_PLAYWRIGHT="false"

usage() {
  cat <<USAGE
Codex SEO installer

Usage:
  ./install.sh [options]

Options:
  --target <dir>          Install skills into this directory (default: ${DEFAULT_CODEX_HOME}/skills)
  --with-claude-legacy    Also install a legacy copy into ~/.claude/skills
  --skip-deps             Skip Python dependency installation
  --with-playwright       Install Playwright Chromium (optional)
  -h, --help              Show this help
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --target)
      TARGET_DIR="$2"
      shift 2
      ;;
    --with-claude-legacy)
      INSTALL_CLAUDE="true"
      shift
      ;;
    --skip-deps)
      INSTALL_DEPS="false"
      shift
      ;;
    --with-playwright)
      INSTALL_PLAYWRIGHT="true"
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

command -v python3 >/dev/null 2>&1 || { echo "python3 is required." >&2; exit 1; }

mkdir -p "${TARGET_DIR}"

echo "Installing Codex SEO skills to: ${TARGET_DIR}"

for skill_dir in "${ROOT_DIR}/skills"/*/; do
  [[ -d "${skill_dir}" ]] || continue
  skill_name="$(basename "${skill_dir}")"
  dest="${TARGET_DIR}/${skill_name}"
  rm -rf "${dest}"
  mkdir -p "${dest}"
  cp -R "${skill_dir}"* "${dest}/"
done

# Install shared resources used by multiple skills.
for shared in schema pdf scripts hooks requirements.txt; do
  if [[ -e "${ROOT_DIR}/${shared}" ]]; then
    rm -rf "${TARGET_DIR}/seo-shared-${shared}" 2>/dev/null || true
    if [[ -d "${ROOT_DIR}/${shared}" ]]; then
      mkdir -p "${TARGET_DIR}/seo-shared-${shared}"
      cp -R "${ROOT_DIR}/${shared}/"* "${TARGET_DIR}/seo-shared-${shared}/" 2>/dev/null || true
    else
      cp "${ROOT_DIR}/${shared}" "${TARGET_DIR}/seo-shared-${shared}"
    fi
  fi
done

if [[ "${INSTALL_CLAUDE}" == "true" ]]; then
  CLAUDE_DIR="${HOME}/.claude/skills"
  mkdir -p "${CLAUDE_DIR}"
  for skill_dir in "${ROOT_DIR}/skills"/*/; do
    [[ -d "${skill_dir}" ]] || continue
    skill_name="$(basename "${skill_dir}")"
    dest="${CLAUDE_DIR}/${skill_name}"
    rm -rf "${dest}"
    mkdir -p "${dest}"
    cp -R "${skill_dir}"* "${dest}/"
  done
  echo "Legacy Claude install completed at: ${CLAUDE_DIR}"
fi

if [[ "${INSTALL_DEPS}" == "true" && -f "${ROOT_DIR}/requirements.txt" ]]; then
  echo "Installing Python dependencies from requirements.txt"
  python3 -m pip install --quiet -r "${ROOT_DIR}/requirements.txt" || {
    echo "Dependency install failed. Run manually:" >&2
    echo "python3 -m pip install -r ${ROOT_DIR}/requirements.txt" >&2
  }
fi

if [[ "${INSTALL_PLAYWRIGHT}" == "true" ]]; then
  echo "Installing Playwright Chromium"
  python3 -m playwright install chromium || {
    echo "Playwright install failed; visual analysis scripts may be unavailable." >&2
  }
fi

echo "Done."
echo "Codex skills installed under: ${TARGET_DIR}"
echo "Invoke with explicit skill names (example): \$seo-audit https://example.com"
