import {
  convertToExcalidrawElements as convert,
  getCommonBounds,
  serializeAsJSON,
  exportToBlob,
  exportToSvg,
  loadFromBlob,
  restoreElements,
} from '@excalidraw/excalidraw';
import { layout } from './layouts.mjs';
import { c, W, H } from './ink.mjs';

const status = document.getElementById('status');
const options = { regenerateIds: false };
const state = {
  viewBackgroundColor: c.page,
  exportBackground: true,
  exportWithDarkMode: false,
  exportScale: 2,
};

async function save(name, body) {
  const res = await fetch(name, { method: 'POST', body });
  if (!res.ok) throw new Error(await res.text());
}

async function reopen(elements, name, background = c.page) {
  const json = serializeAsJSON(elements, { ...state, viewBackgroundColor: background }, {}, 'local');
  const scene = JSON.parse(json);
  scene.source = 'https://excalidraw.com';
  const data = JSON.stringify(scene);
  const loaded = await loadFromBlob(new Blob([data], { type: 'application/json' }), null, null);
  const actual = loaded.elements;
  const ids = new Map(actual.map((e) => [e.id, e]));
  if (ids.size !== elements.length || actual.length !== elements.length)
    throw new Error('Round-trip failed for ' + name);
  for (const e of actual) {
    for (const link of [
      e.frameId,
      e.startBinding?.elementId,
      e.endBinding?.elementId,
      ...(e.boundElements ?? []).map((b) => b.id),
    ]) {
      if (link && !ids.has(link)) throw new Error('Unknown element ' + link);
    }
    if (e.link && !ids.has(new URL(e.link).searchParams.get('element')))
      throw new Error('Broken frame link');
  }
  await save(name + '.excalidraw', data);
  return actual;
}

function draw(deck, n) {
  const { list, notes } = layout(deck, n);
  const elements = convert(list, options);
  const labels = elements.filter((e) => e.type === 'text');
  for (const e of labels) {
    const a = notes[e.id];
    e.x = a.x - (a.align === 'center' ? e.width / 2 : a.align === 'right' ? e.width : 0);
    e.y = a.y - e.height / 2;
    if (a.maxWidth && e.width > a.maxWidth + 1) throw new Error('Shorten this label: ' + e.text);
  }
  for (const [i, a] of labels.entries())
    for (const b of labels.slice(i + 1)) {
      const dx = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const dy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      if (dx > 1 && dy > 1) throw new Error('Overlapping labels: ' + a.text + ' / ' + b.text);
    }
  const [x1, y1, x2, y2] = getCommonBounds(elements);
  if (x1 < 0 || y1 < 0 || x2 > W || y2 > H) throw new Error('Content outside the board');
  return elements;
}

function frame(deck, n, elements) {
  const id = 'board-' + n,
    z = n ? 1 : 0.55,
    gutter = n ? 100 : 0;
  const slot = n === 0 ? 4 : n <= 4 ? n - 1 : n;
  const x = ((slot % 3) - 1) * 2400 - (W * z) / 2,
    y = (Math.floor(slot / 3) - 1) * 1810 - (H * z) / 2;
  const children = elements.map((e) => {
    const result = {
      ...e,
      index: null,
      frameId: id,
      x: e.x * z + x,
      y: e.y * z + y,
      width: e.width * z,
      height: e.height * z,
      strokeWidth: e.strokeWidth * z,
    };
    if (e.points) result.points = e.points.map(([a, b]) => [a * z, b * z]);
    if (e.fontSize) result.fontSize = e.fontSize * z;
    if (
      !n &&
      e.type === 'text' &&
      e.groupIds.some((g) => g.startsWith('p0-gindex')) &&
      /^0[1-8]$/.test(e.text)
    ) {
      result.link = 'https://excalidraw.com/?element=board-' + Number(e.text);
    }
    if (n && e.type === 'text' && e.y > 1270 && e.text === deck.project)
      result.link = 'https://excalidraw.com/?element=board-0';
    return result;
  });
  const rect = { x: x - gutter, y: y - gutter, width: W * z + 2 * gutter, height: H * z + 2 * gutter };
  Object.assign(children[0], rect);
  const name = n ? String(n).padStart(2, '0') + '  ' + deck.pages[n - 1].title : deck.contents;
  const [border] = convert([{ type: 'frame', children: [], name, id, ...rect }], options);
  return [...children, { ...border, index: null, ...rect, name }];
}

async function run() {
  const deck = await (await fetch('outline.json')).json();
  const multi = deck.pages.length > 1,
    master = [];
  const reports = [];
  for (let n = multi ? 0 : 1; n <= deck.pages.length; n++) {
    const key = String(n).padStart(2, '0');
    const title = n ? deck.pages[n - 1].title : deck.contents;
    status.textContent = 'Rendering ' + title;
    try {
      const elements = await reopen(draw(deck, n), key);
      const data = { elements, files: {}, appState: state, exportPadding: 0 };
      const svg = await exportToSvg({ ...data, skipInliningFonts: true });
      await save(key + '.svg', new XMLSerializer().serializeToString(svg));
      const png = await exportToBlob({
        ...data,
        appState: { ...state, exportEmbedScene: true },
        mimeType: 'image/png',
        getDimensions: (w, h) => ({ width: w * 2, height: h * 2, scale: 2 }),
      });
      const roundTrip = await loadFromBlob(png, null, null);
      if (roundTrip.elements.length !== elements.length) throw new Error('Embedded PNG scene mismatch');
      await save(key + '.png', png);
      reports.push({ key, title, elements: elements.length, bytes: png.size });
      if (multi) master.push(...frame(deck, n, elements));
      else master.push(...elements);
    } catch (error) {
      throw new Error('Board ' + key + ' (' + title + '): ' + error.message);
    }
  }
  const restored = restoreElements(master, null, { repairBindings: true, refreshDimensions: false });
  await reopen(restored, 'atlas', multi ? '#ECEFE8' : c.page);
  await save('finish', JSON.stringify(reports));
  status.textContent = 'Export complete. You can close this tab.';
}

run().catch(async (error) => {
  status.textContent = error.message;
  try {
    await save('error', error.message);
  } catch {
    /* The renderer may already have closed. */
  }
});
