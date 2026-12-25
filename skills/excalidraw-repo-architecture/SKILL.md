---
name: excalidraw-repo-architecture
description: Turn a codebase into editable Excalidraw architecture diagrams. Use for a repository walkthrough, system map, data flow, request sequence, or illustrated multi-page guide grounded in source code.
license: Apache-2.0
---

# Excalidraw Repo Architecture

Help a reader explain how this particular system works by following one action through it. Deliver a real `.excalidraw` file with editable text, shapes and arrows. Use the user's language for the artwork and handoff. Preserve literal API names, paths and identifiers.

## Choose the scope

- For a focused question, draw a single view around the path the user cares about. For an unfamiliar repository, start with the runtime overview.
- For a full guide, build an illustrated index and a set of linked boards. [Research and story](references/research.md) suggests eight complementary views. Combine or omit views that have little to show. Keep the order and art direction of a requested series.
- For a translation, start with the editable original. Keep its revision, examples, identifiers, illustrations and navigation. Rewrite labels for available space. Save a separate language edition.
- For a sharing request, preserve the original images and their order unless the user requests a redesign. [Exports and localization](references/delivery.md) covers PDF, original PNGs, language checks and social bundles.

## Establish the evidence

1. Identify the repository and revision the user means. Check workspace instructions, the current commit and local changes. For an installed release, match the public tag or state which revision you used. Preserve the user's working tree.
2. Read the architecture notes, manifests and actual entry points. Follow the composition code that selects a concrete implementation. Distinguish default, optional, dormant and planned paths. Check the current source when a diagram in the docs disagrees.
3. Trace at least one representative request where relevant. Identify the caller, operation, transport, decision maker, effect, durable write and path back to the reader. Look for a failure and recovery branch. Keep intermediate acknowledgements distinct from completion.
4. Record each board's claims alongside repository-relative paths and symbols. Mark inferences, examples and external black boxes clearly. Use only evidence that can be shared with this audience. Do not execute the target project just to learn its structure.

## Draw and verify

Follow [Layout and native elements](references/drawing.md) for the visual grammar and a portable scene recipe. Choose the simplest available route.

- With a local Excalidraw tool, author native elements, group components and bind connectors to their endpoints. Use distinct visual structures for topology, ownership, time and recovery.
- For repeatable exports, [Renderer input](references/renderer.md) describes the optional [companion tool](https://github.com/ramulus-ai/skills/tree/main/tools/excalidraw-repo-architecture) and its example. A skill-only install may omit the tool. Use a reviewed checkout if available. Respect local policies on installing dependencies and opening browsers.
- Without the companion tool, create the native scene directly using the portable recipe. Keep it functional offline. Never upload a private repository or diagram to a hosted editor for verification.

Inspect a rendered image of each board. Check labels at reading size, line crossings, arrow direction, contrast and the shortest available space after translation. Fix the source and render again. Reopen the exported scene when possible. Confirm the groups, connections, order and index destinations survived. If only structural checks were possible, say exactly what is still unverified.

## Hand off

Lead with the editable source and a viewable preview. Include the revision, a short reading path, material assumptions and any requested exports. Keep the evidence list with the deliverables. Discard local paths, private endpoints and secrets from shareable files, including embedded scene metadata. Preparing artifacts is separate from posting or publishing them.
