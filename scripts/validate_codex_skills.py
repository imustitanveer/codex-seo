#!/usr/bin/env python3
"""Validate Codex skill-pack integrity.

Checks:
- every skills/* directory has SKILL.md
- SKILL.md has YAML frontmatter with name + description
- referenced local file paths in backticks exist (best-effort)
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = ROOT / "skills"

PATH_PATTERN = re.compile(r"`([^`]+(?:\.[a-zA-Z0-9]+))`")


def parse_frontmatter(text: str) -> dict[str, str] | None:
    if not text.startswith("---\n"):
        return None
    parts = text.split("\n---\n", 1)
    if len(parts) != 2:
        return None
    front = parts[0].splitlines()[1:]
    data: dict[str, str] = {}
    for line in front:
        if ":" not in line:
            continue
        k, v = line.split(":", 1)
        data[k.strip()] = v.strip()
    return data


def validate_skill(skill_dir: Path) -> list[str]:
    errors: list[str] = []
    skill_md = skill_dir / "SKILL.md"

    if not skill_md.exists():
        errors.append(f"missing SKILL.md: {skill_dir}")
        return errors

    text = skill_md.read_text(encoding="utf-8")
    fm = parse_frontmatter(text)
    if fm is None:
        errors.append(f"invalid or missing frontmatter: {skill_md}")
    else:
        if "name" not in fm or not fm["name"]:
            errors.append(f"missing frontmatter.name: {skill_md}")
        if "description" not in fm or not fm["description"]:
            errors.append(f"missing frontmatter.description: {skill_md}")

    for raw in PATH_PATTERN.findall(text):
        if raw.startswith(("http://", "https://")):
            continue
        if raw.startswith("/"):
            continue
        p = Path(raw)
        candidates = [
            (skill_dir / p),
            (ROOT / p),
        ]
        if any(c.exists() for c in candidates):
            continue
        # Ignore obvious non-path tokens and output artifact filenames.
        if "/" not in raw:
            continue
        errors.append(f"broken reference in {skill_md}: `{raw}`")

    return errors


def main() -> int:
    if not SKILLS_DIR.exists():
        print("skills directory not found", file=sys.stderr)
        return 1

    all_errors: list[str] = []
    for entry in sorted(SKILLS_DIR.iterdir()):
        if entry.is_dir():
            all_errors.extend(validate_skill(entry))

    if all_errors:
        print("Skill validation failed:")
        for err in all_errors:
            print(f"- {err}")
        return 1

    print("Skill validation passed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
