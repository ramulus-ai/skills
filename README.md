# Ramulus Skills

[![Checks](https://github.com/ramulus-ai/skills/actions/workflows/check.yml/badge.svg)](https://github.com/ramulus-ai/skills/actions/workflows/check.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)

A collection of optional [Agent Skills](https://agentskills.io/specification) maintained by [Ramulus](https://github.com/ramulus-ai). Each folder under [skills/](skills) works on its own. The instructions are in English. Ask for results in the language you prefer.

## Install one skill

Use the [skills CLI](https://github.com/vercel-labs/skills) in a project. The first command lists the catalog. The second lets you pick your agent.

```sh
npx skills add ramulus-ai/skills --list
npx skills add ramulus-ai/skills --skill excalidraw-repo-architecture
```

[More installation options](#installation-options) · [Contribute a skill](CONTRIBUTING.md)

## Catalog

<!-- catalog:start -->
| Skill | When to use it |
| --- | --- |
| [excalidraw-repo-architecture](skills/excalidraw-repo-architecture/SKILL.md) | Turn a codebase into editable Excalidraw architecture diagrams. Use for a repository walkthrough, system map, data flow, request sequence, or illustrated multi-page guide grounded in source code. |
<!-- catalog:end -->

## Example

> Use $excalidraw-repo-architecture to explain this repository to a new contributor. Trace one request from the user action to storage and back. Draw editable diagrams, cite the relevant files and show how the system recovers from a disconnect.

[![A task travels from Workbench through the Client SDK and Host to an agent CLI, then events flow back.](examples/excalidraw-repo-architecture/overview.png)](examples/excalidraw-repo-architecture/ramulus.pdf)

[Read all eight diagrams](examples/excalidraw-repo-architecture/ramulus.pdf) · [Get the editable Excalidraw file](https://raw.githubusercontent.com/ramulus-ai/skills/main/examples/excalidraw-repo-architecture/ramulus.excalidraw) · [See the outline](examples/excalidraw-repo-architecture/ramulus.json) · [Reproduce the example](tools/excalidraw-repo-architecture)

The guide describes [Ramulus at e6a54f54](https://github.com/ramulus-ai/ramulus/tree/e6a54f54c1916e0bad0be70ab727dfda282f40ee). The agent reads the code and writes the outline. The optional local renderer handles layout and exports. You can use the skill without the renderer.

## Installation options

Choose **one** route per agent to avoid duplicate entries. Review a skill before using it. A project installation travels with that project if you commit it. A global installation is available across your projects.

### Ramulus Library

Open **Library**, add a Skill from a GitHub source, paste `https://github.com/ramulus-ai/skills` and select a skill. You can also use a [single skill directory](https://github.com/ramulus-ai/skills/tree/main/skills/excalidraw-repo-architecture). Review its contents and choose the agents and workspaces that should receive it. These optional skills are separate from the [built-in capabilities](https://github.com/ramulus-ai/ramulus/tree/main/builtins/skills).

### Skills CLI

Target specific agents or install for your user. Use `--copy` when you prefer ordinary files to symlinks. Add `-y` for a reviewed, non-interactive installation.

```sh
# Project
npx skills add ramulus-ai/skills -s excalidraw-repo-architecture -a codex -a claude-code

# User
npx skills add ramulus-ai/skills -s excalidraw-repo-architecture -a cursor -g --copy

# All skills in this collection for a specific agent
npx skills add ramulus-ai/skills --skill '*' -a opencode
```

Other targets include `gemini-cli` and `github-copilot`. See `npx skills --help` for supported agents and update options. For reproducible setups, keep the generated project lockfile and restore it with `npx skills install --frozen-lockfile`.

### Codex

For a single skill, ask Codex to install the folder.

```text
$skill-installer install https://github.com/ramulus-ai/skills/tree/main/skills/excalidraw-repo-architecture
```

For the collection, use a Codex CLI with plugin support.

```sh
codex plugin marketplace add ramulus-ai/skills
codex plugin add ramulus-skills@ramulus-ai
```

### Claude Code

Install the collection from the marketplace.

```text
/plugin marketplace add ramulus-ai/skills
/plugin install ramulus-skills@ramulus-ai
```

Use `/ramulus-skills:excalidraw-repo-architecture` after plugin installation. A standalone install uses `/excalidraw-repo-architecture` instead.

### Manual and offline

Download the [source ZIP](https://github.com/ramulus-ai/skills/archive/refs/heads/main.zip) or use a reviewed checkout. Copy the entire `skills/<name>/` folder, including its references. For example, from the extracted repository, on macOS or Linux with a new destination:

```sh
name=excalidraw-repo-architecture
mkdir -p .agents/skills
test ! -e ".agents/skills/$name" && cp -R "skills/$name" ".agents/skills/$name"
```

Use the destination for your agent. On Windows, the same folders can be copied using File Explorer.

| Agent | Project folder | User folder |
| --- | --- | --- |
| Codex | `.agents/skills/` | `~/.agents/skills/` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` |

Start a new session if the agent caches its skill list. Use a reviewed commit when your team needs a fixed revision. To uninstall, use the installer that added the skill, or remove only the specific folder you copied.

## Maintenance

The [contributor guide](CONTRIBUTING.md) explains how to add a skill, test it outside the repository and regenerate the catalog. Project-specific instructions stay with their projects.

[Apache License 2.0](LICENSE)
