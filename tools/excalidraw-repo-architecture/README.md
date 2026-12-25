# Local Excalidraw renderer

The [skill](../../skills/excalidraw-repo-architecture/SKILL.md) turns evidence from a repository into an outline. This optional Node.js tool draws that outline with the [Excalidraw SDK](https://docs.excalidraw.com/docs/@excalidraw/excalidraw/api/utils/export). It has no model, account or API key requirement. A full checkout includes the renderer. Copying a single skill installs just the guidance.

## Try the example

Use Node.js 22 or newer and run from the repository root with a recent browser on the same machine.

```sh
tool=tools/excalidraw-repo-architecture
input=examples/excalidraw-repo-architecture/ramulus.json
node "$tool/atlas.mjs" check "$input"
npm ci --prefix "$tool" --ignore-scripts
node "$tool/atlas.mjs" render "$input" --out out --social
```

Open the printed loopback URL once. The browser renders locally and returns the results to the waiting command. The process exits after the export or after five minutes. In an agent environment, open that URL with the available browser tool. The server binds to `127.0.0.1`. Keep the temporary URL private. No project files are served. Once dependencies are present the export needs no internet connection.

PowerShell users can pass the same paths directly or set `$tool = 'tools/excalidraw-repo-architecture'` and `$inputFile = 'examples/excalidraw-repo-architecture/ramulus.json'` before using the commands above with `$inputFile`.

## Draw your own repository

1. Follow [the research guide](../../skills/excalidraw-repo-architecture/references/research.md). Copy and edit the [JSON example](../../examples/excalidraw-repo-architecture/ramulus.json). The [format](../../skills/excalidraw-repo-architecture/references/renderer.md) supports flows, comparisons, cards and sequences. Use a custom native scene for other layouts.
2. Run `check` or `render` with `--repo path/to/checkout` to verify that every source path resolves to a file in that checkout. Match the revision before checking. The example targets [this Ramulus commit](https://github.com/ramulus-ai/ramulus/tree/e6a54f54c1916e0bad0be70ab727dfda282f40ee).
3. Pass a new `--out` directory to `render`. For non-Latin text, install an appropriate browser font and use `--font path/to/font.ttf` for an embeddable PDF font with the required glyphs. Use `--no-pdf` to skip the PDF. Browser text metrics vary by machine. Inspect glyphs, label spacing and all referenced sources before sharing.
4. A label that exceeds its space stops the export. Shorten it in the outline and rerun. Keep hand edits in a separate copy of the scene. Regeneration reads only the JSON outline.

## Output

| File | Contents |
| --- | --- |
| `atlas.excalidraw` | Editable source with a centered index for multi-page guides. Links target Excalidraw's web editor. Other editors can navigate by frame number. |
| `01.excalidraw` and `01.png` | Each content board, plus `00` for an index when applicable. PNGs are 4000 × 2720 with editable scene data embedded. |
| `atlas.pdf` | Vector pages, selectable text and bookmarks. Click a tile to open a page or its number to return. |
| `sources.txt` and `outline.json` | Input evidence by page and the complete reproducible outline. |
| `report.json` | Page titles, element counts and PNG byte sizes. |
| `atlas.zip` | Source files, exports, outline and report. |
| `social.zip` | With `--social`, the original PNGs grouped by cover and batches of four. |

The renderer checks geometry and reopens the scenes and PNGs. These checks cannot determine whether a claim is true. Review the diagram against the code, and review all text, paths and embedded data for public use. The tool does not post anything.

Run the input and layout tests with `node --test tools/excalidraw-repo-architecture/test.mjs`. The renderer uses a lockfile and pins transitive versions for the SDK dependency tree. When upgrading, audit the lockfile and repeat a rendered export including a return arrow and a translated label.
