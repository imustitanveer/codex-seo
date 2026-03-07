# Installation (Codex-First)

## Prerequisites

- Python 3.8+
- `pip`
- Codex App, Codex CLI, or Codex IDE integration

Optional:
- Playwright (for screenshots/visual checks)
- Node.js 18+ (if you plan to use `backend/`)

## Install skills

From the repo root:

```bash
./install.sh
```

Default target:
- `$CODEX_HOME/skills` if `CODEX_HOME` is set
- otherwise `~/.codex/skills`

## Install options

```bash
./install.sh --target /custom/skills/dir
./install.sh --with-playwright
./install.sh --skip-deps
./install.sh --with-claude-legacy
```

`--with-claude-legacy` is for migration only; Codex is the primary target.

## Windows

```powershell
.\install.ps1
```

Options:
- `-TargetDir <path>`
- `-WithPlaywright`
- `-SkipDeps`
- `-WithClaudeLegacy`

## Verify installation

1. Ensure skill folders exist in your Codex skill directory.
2. Start Codex in this repository.
3. Run either:
   - `$seo-audit audit https://example.com`
   - `Run a technical SEO audit for https://example.com`

## Uninstall

```bash
./uninstall.sh
```

Custom target:
```bash
./uninstall.sh --target /custom/skills/dir
```

Also remove legacy Claude copies (optional):
```bash
./uninstall.sh --remove-claude-legacy
```
