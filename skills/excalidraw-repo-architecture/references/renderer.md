# Optional local renderer

Use this route when you have a trusted checkout of [ramulus-ai/skills](https://github.com/ramulus-ai/skills). The tool is separate so this skill stays portable. To work without it, use [native scene authoring](drawing.md). The agent researches the project and writes the outline. The renderer draws, measures and exports it.

## Run

From the collection root, use Node.js 22 or newer. Install dependencies in the tool directory, never in the target project. A read-only checkout can be copied to a private working directory. Inspect the [complete example](https://github.com/ramulus-ai/skills/blob/main/examples/excalidraw-repo-architecture/ramulus.json) for all layouts.

```sh
tool=tools/excalidraw-repo-architecture
node "$tool/atlas.mjs" check path/to/atlas.json --repo path/to/project
npm ci --prefix "$tool" --ignore-scripts
node "$tool/atlas.mjs" render path/to/atlas.json --out path/to/new-output --social
```

Open the temporary loopback URL printed by the command in an available local browser on the same machine. Leave the page open until the process reports success. Inspect the files in the output directory. If a label overflows, shorten it in the input and rerun with a fresh output path. No browser profile or credentials are needed. See the [tool documentation](https://github.com/ramulus-ai/skills/tree/main/tools/excalidraw-repo-architecture) for PDF fonts and options.

## Input

Use UTF-8 JSON. Every display string comes from the outline, so write all copy in the requested language. Keep identifiers short and unbroken. Set `revision` to a verified commit, tag or honest working-copy label. List real relative files in each page's `sources`. `--repo` checks existence in the supplied checkout, not the truth of the claims. Omit the flag when checking an outline without its corresponding checkout.

```json
{
  "project": "Example",
  "title": "Architecture and data flow",
  "subtitle": "How one job moves from request to result",
  "revision": "example",
  "contents": "Contents",
  "pages": [
    {
      "kind": "flow",
      "title": "Submitting a job",
      "summary": "The client can check progress using the job ID.",
      "note": "The first response confirms acceptance. A separate event reports completion.",
      "sources": ["src/api.ts", "src/worker.ts"],
      "nodes": [
        ["laptop", "Client", "Collects the input."],
        ["server", "API", "Records the job and schedules work."],
        ["bot", "Worker", "Processes the job and reports a result."]
      ],
      "edges": [["Submit", "Job ID"], ["Run", "Result"]]
    }
  ]
}
```

A single page needs no cover. Two through eight pages get an index automatically. For each page supply `title`, `summary`, `note` and `sources`. Keep the summary short enough to reuse in the index. Select one layout.

| kind | Fields |
| --- | --- |
| `flow` | `nodes` has 2–4 triples of illustration, title and detail. `edges` has one tuple per adjacent pair. Give a forward label and optionally a return label. |
| `sequence` | `actors` has 3–5 names. `steps` has 3–8 tuples of zero-based sender index, receiver index, label and optional `"event"` for a dashed arrow. |
| `matrix` | `columns` has 2–4 headings. `rows` has 2–6 arrays of strings with exactly one value per column. |
| `cards` | `cards` has four triples of illustration, title and detail. Use for independent concepts. |

Illustrations are `laptop`, `server`, `bot`, `folder`, `cloud`, `database`, `envelope` and `parcel`. Override a page’s default index and header illustration with its optional `art` field. These are starting layouts. For a custom topology or project-specific illustration, use the editable primitives described in the drawing guide.
