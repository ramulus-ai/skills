# Layout and native elements

## Art direction

Choose a visual motif from the project. A server holding a job, a pair of linked worktrees or a small character carrying an envelope can make a handoff easier to follow. Draw it with grouped ellipses, lines and rounded rectangles so it remains editable. Keep it clear of the main path. Use a project logo only when permitted.

For a landscape series, try 2000 × 1360 scene units per board. Leave a 56-unit outer margin, a title strip and a quiet source footer. Aim for 44–54 unit titles, 26–32 unit node names and 20–24 unit labels. Measure the actual typeface. Shorten or wrap an explanation before shrinking all its peers. Keep a readable version at presentation scale.

- Assign colors by role and keep the mapping across pages. Use a warm or cool paper background, dark ink, muted borders and one accent per role. Label every path whose meaning would otherwise depend on color.
- Use a left-to-right flow with room between boxes for verbs and payloads. Put a response on a separate return arrow if it carries different information. Use dashed lines for events only when the legend explains this.
- Use vertical lifelines for time, solid columns for a comparison and explicit outcomes for a decision. Mark alternatives or concurrent branches so the reader does not infer a false ordering.
- Number pages. In a series, use a centered contents frame with short questions or teasers. Group each component's illustration, shape and labels. Put arrow bindings on the shapes. Keep the background locked and the other elements editable.

## Portable scene recipe

If you already have the Excalidraw SDK, pass a list of skeletons to `convertToExcalidrawElements`, set `regenerateIds: false` for explicit unique IDs, and call `serializeAsJSON(elements, appState, files, "local")`. Reopen using `loadFromBlob`. For this small example, start with two named rectangles and an arrow.

```json
[
  {"id":"client","type":"rectangle","x":40,"y":100,"width":280,"height":100,"backgroundColor":"#E4F1FE","fillStyle":"solid","label":{"text":"Client","fontFamily":2}},
  {"id":"worker","type":"rectangle","x":640,"y":100,"width":280,"height":100,"backgroundColor":"#DDF6F3","fillStyle":"solid","label":{"text":"Worker","fontFamily":2}},
  {"id":"request","type":"arrow","x":329,"y":150,"points":[[0,0],[302,0]],"start":{"id":"client"},"end":{"id":"worker"},"label":{"text":"Send job","fontFamily":2}}
]
```

Skeletons are inputs to the SDK. Convert them before saving. For a raw file without the SDK, use a JSON object containing `type: "excalidraw"`, `version: 2`, `source: "https://excalidraw.com"`, an `elements` array, `appState` with `viewBackgroundColor`, and `files: {}` for a vector-only scene. The following builder shows the minimum useful geometry for grouped text and a bound straight connector. Substitute your own facts.

```js
const elements = []
function add(id, type, x, y, width, height, properties = {}) {
  const n = elements.length + 1
  elements.push({
    id, type, x, y, width, height, angle: 0, strokeColor: "#142E49",
    backgroundColor: "transparent", fillStyle: "solid", strokeWidth: 2,
    strokeStyle: "solid", roughness: 0.4, opacity: 100, groupIds: [],
    frameId: null, roundness: null, seed: n, version: 1, versionNonce: n,
    isDeleted: false, boundElements: [], updated: 1, link: null,
    locked: false, ...properties
  })
}
function label(id, text, x, y, width, groupIds = []) {
  add(id, "text", x, y, width, 30, {
    text, originalText: text, fontFamily: 2, fontSize: 24, lineHeight: 1.25,
    textAlign: "center", verticalAlign: "top", containerId: null,
    autoResize: false, groupIds
  })
}
for (const [id, x, name, fill] of [
  ["client", 40, "Client", "#E4F1FE"], ["worker", 640, "Worker", "#DDF6F3"]
]) {
  const groupIds = ["group-" + id]
  add(id, "rectangle", x, 100, 280, 100, {
    groupIds, roundness: { type: 3 }, backgroundColor: fill,
    boundElements: [{ id: "request", type: "arrow" }]
  })
  label(id + "-text", name, x + 10, 135, 260, groupIds)
}
add("request", "arrow", 329, 150, 302, 0, {
  points: [[0, 0], [302, 0]], startArrowhead: null, endArrowhead: "arrow",
  startBinding: { elementId: "client", focus: 0, gap: 9 },
  endBinding: { elementId: "worker", focus: 0, gap: 9 }
})
label("payload", "Send job", 349, 109, 262)
const scene = {
  type: "excalidraw", version: 2, source: "https://excalidraw.com",
  elements, appState: { viewBackgroundColor: "#FCFDFC" }, files: {}
}
```

Write `JSON.stringify(scene)` to a new `.excalidraw` file. Use unique IDs across the entire document. Set each board element's `frameId` to the containing frame. For multi-board files, keep the index centered near the origin and use page numbers as a fallback in hosts that do not resolve Excalidraw element links. Verify the saved result in the intended editor.

## Offset requests and responses

For the rectangles above, keep the request above the midpoint and the reply below it. Replace the original arrow with both SDK skeletons below. Keep the rectangles first. The SDK computes both end bindings from the actual geometry. This keeps a reply with a different payload easy to edit.

```json
[
  {"id":"submit","type":"arrow","x":329,"y":126,"points":[[0,0],[302,0]],"start":{"id":"client"},"end":{"id":"worker"},"label":{"text":"Submit job","fontFamily":2}},
  {"id":"receipt","type":"arrow","x":631,"y":174,"points":[[0,0],[-302,0]],"start":{"id":"worker"},"end":{"id":"client"},"label":{"text":"Return job ID","fontFamily":2}}
]
```

In raw JSON, reverse both the endpoint IDs and the sign of the reply's horizontal offset. Include both arrow IDs in the rectangles' `boundElements`. Use a positive bounding width for both. Check the offsets again after dragging either endpoint.
