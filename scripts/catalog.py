# /// script
# requires-python = ">=3.11"
# dependencies = ["pyyaml==6.0.3"]
# ///
"""Validate portable skills and refresh their README catalog."""

import argparse
import html
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
START = "<!-- catalog:start -->"
END = "<!-- catalog:end -->"
LINK = re.compile(r"\]\(([^)\s]+)(?:\s+[^)]*)?\)")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_skill(folder):
    require(folder.is_dir() and not folder.is_symlink(), "expected a directory")
    files = {}
    for path in sorted(folder.rglob("*")):
        rel = path.relative_to(folder).as_posix()
        require(not path.is_symlink() and not path.name.startswith("."), f"invalid path {rel}")
        if path.is_dir():
            continue
        require(path.is_file() and not path.stat().st_mode & 0o111, f"invalid file {rel}")
        require(rel in ("SKILL.md", "agents/openai.yaml") or
                (rel.startswith("references/") and rel.endswith(".md") and path.name != "SKILL.md"),
                f"keep tools and examples outside the portable package ({rel})")
        require(path.stat().st_size <= 128 * 1024, f"{rel} exceeds 128 KiB")
        files[rel] = path.read_text(encoding="utf-8")
    require("SKILL.md" in files and len(files) <= 128, "need SKILL.md and at most 128 files")
    parts = re.match(r"\A---\n(.*?)\n---\n(.+)\Z", files["SKILL.md"], re.S)
    require(parts and parts[2].strip(), "expected YAML frontmatter and a body")
    meta = yaml.safe_load(parts[1])
    require(isinstance(meta, dict), "frontmatter must be a mapping")
    name = folder.name
    require(meta.get("name") == name, "name must match the directory")
    require(len(name) <= 64 and re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name), "invalid slug")
    desc = meta.get("description")
    require(isinstance(desc, str) and 1 <= len(desc.strip()) <= 1024, "invalid description")
    require("[TODO:" not in files["SKILL.md"], "replace the starter text")

    if "agents/openai.yaml" in files:
        config = yaml.safe_load(files["agents/openai.yaml"])
        require(isinstance(config, dict) and isinstance(config.get("interface"), dict),
                "agents/openai.yaml needs an interface")
        prompt = config["interface"].get("default_prompt")
        require(prompt is None or (isinstance(prompt, str) and "$" + name in prompt),
                "default_prompt should mention the skill by name")

    pending, seen = ["SKILL.md"], set()
    while pending:
        current = pending.pop()
        if current in seen:
            continue
        seen.add(current)
        for ref in LINK.findall(files[current]):
            if ref.startswith(("https://", "http://", "#")):
                continue
            path = ((folder / current).parent / ref.partition("#")[0]).resolve()
            require(path.is_relative_to(folder.resolve()), f"link leaves skill: {ref}")
            rel = path.relative_to(folder.resolve()).as_posix()
            require(rel in files and rel.endswith(".md"), f"broken reference: {ref}")
            pending.append(rel)
    missing = sorted(set(files) - seen - {"agents/openai.yaml"})
    require(not missing, f"unreachable references: {missing}")
    return " ".join(desc.split())


def update(root, write=False):
    rows = ["| Skill | When to use it |", "| --- | --- |"]
    for folder in sorted((root / "skills").iterdir()):
        try:
            desc = read_skill(folder)
        except (ValueError, yaml.YAMLError) as error:
            raise ValueError(f"{folder.name}: {error}") from error
        summary = html.escape(desc, quote=False).replace("|", "&#124;")
        rows.append(f"| [{folder.name}](skills/{folder.name}/SKILL.md) | {summary} |")
    require(len(rows) > 2, "empty collection")
    readme = root / "README.md"
    text = readme.read_text(encoding="utf-8")
    require(text.count(START) == text.count(END) == 1 and
            text.index(START) < text.index(END), "check README catalog markers")
    new = text.partition(START)[0] + START + "\n" + "\n".join(rows) + "\n" + END + text.partition(END)[2]
    if write:
        readme.write_text(new, encoding="utf-8")
    require(write or new == text, "stale catalog. Run uv run scripts/catalog.py --write")
    return len(rows) - 2


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="refresh the README")
    try:
        print(f"Skills checked: {update(ROOT, parser.parse_args().write)}")
    except (ValueError, OSError) as error:
        sys.exit(str(error))
