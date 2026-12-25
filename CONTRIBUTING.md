# Contributing a skill

Choose one recurring workflow with a result another person can inspect. Search the catalog before adding a new name. Extend an existing skill if the trigger and outcome are the same.

1. Create `skills/<name>/SKILL.md`. Use lowercase ASCII letters, digits and single hyphens. Keep the name stable so existing installations and links still work.
2. Describe what the skill produces and when to invoke it. Keep instructions in English and let the user choose the language of the result. Put optional detail under `references/` and link it from the entry point.
3. Run `uv run scripts/catalog.py --write` to refresh the README. Run `uv run scripts/catalog.py` to check the whole collection. The script declares its own dependencies for [uv](https://docs.astral.sh/uv/).
4. Try the skill from a copy of its folder outside this checkout. Exercise a normal request and a relevant failure or uncertainty. In the PR, include the prompts, results, checks and any known gaps. For a visual workflow, include a scrubbed preview.

A skill starts with a description specific enough to select it without reading the body.

```markdown
---
name: trace-a-request
description: Trace an application request across process boundaries. Use when a contributor needs a source-linked walkthrough of a specific call.
license: Apache-2.0
---

# Trace a request

Start at the caller the user named. Find the handler that actually runs and follow the response to the caller. Cite the file and symbol for each transition. Flag a boundary if the implementation is outside the available source.
```

## Portability

- Keep the skill usable with only its entry point and linked Markdown references. Optional Codex interface metadata lives at `agents/openai.yaml` inside the skill. Ramulus portable packages carry the Markdown files.
- Put optional executables in `tools/<name>/`, with their own setup, tests and dependency files. Keep sample inputs and outputs in `examples/<name>/`. Link to those resources by public URL from an installable skill and explain the fallback for a standalone install.
- Keep instructions specific to the task. Installing a skill grants no permission to publish, install software on a user's behalf or change a project's settings.
- Use public or synthetic examples. Remove credentials, personal accounts, private hostnames, machine paths and session data. Inspect embedded metadata and downloadable archives too. Include attribution and permission for any third-party material.
- Do not commit generated dependency directories or add a sample named `SKILL.md` outside the catalog. Keep each portable file under 128 KiB and use regular, non-executable files.

Contributions are licensed under the [Apache License 2.0](LICENSE). Use a branch and a pull request for changes to this collection.
