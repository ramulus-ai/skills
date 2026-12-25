import {
  W,
  H,
  c,
  tones,
  init,
  done,
  group,
  box,
  oval,
  t,
  tc,
  tr,
  num,
  line,
  arr,
  laptop,
  server,
  bot,
  database,
  folder,
  parcel,
  cloud,
  envelope,
} from './ink.mjs';

const drawings = { laptop, server, bot, database, folder, parcel, cloud, envelope };
const motif = (page, i) =>
  page.art ?? ['laptop', 'folder', 'parcel', 'cloud', 'envelope', 'bot', 'server', 'database'][i];
const digits = (n) => String(n).padStart(2, '0');

// Measure with the same browser and font stack used by Excalidraw.
// Preserve identifiers. A long token should be edited, not silently clipped.
function paragraph(x, y, width, text, size, color, limit = 2, centered = false) {
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.font = size + 'px Helvetica, Arial, sans-serif';
  const tokens = text.match(
    /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[^\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\s]+|\s+/gu,
  );
  const lines = [];
  let line = '';
  for (const token of tokens) {
    if (line && ctx.measureText((line + token).trimEnd()).width > width - 6) {
      lines.push(line.trim());
      line = '';
    }
    line += token;
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length > limit) throw new Error('Shorten to fit ' + limit + ' line(s): ' + text);
  for (const [i, s] of lines.entries()) {
    t(
      x,
      y + (i - (lines.length - 1) / 2) * size * 1.38,
      s,
      size,
      color,
      centered ? 'center' : 'left',
      2,
      width,
    );
  }
}

function picture(name, id, x, y, z = 1) {
  drawings[name](id, x - 55 * z, y - 53 * z, z);
}

function panel(x, y, w, h, k, id) {
  const [, bg, edge] = tones[k];
  box(x + 3, y + 5, w, h, '#E7ECE6', c.vanish, 1);
  box(x, y, w, h, bg, edge, 2, id);
}

function contents(deck) {
  picture('laptop', 'cover-client', 1160, 231, 2.25);
  picture('server', 'cover-host', 1495, 195, 2.65);
  picture('bot', 'cover-worker', 1810, 235, 2.1);
  for (const [x, y] of [
    [1340, 223],
    [1664, 220],
  ]) {
    line(x - 30, y, x + 30, y, c.teal, 3, true);
    oval(x, y, 8, 8, c.yellow, c.ink, 2);
  }
  paragraph(70, 107, 910, deck.project, 72, c.pine, 2);
  paragraph(72, 252, 925, deck.title, 46, c.ink, 2);
  paragraph(72, 376, 1030, deck.subtitle, 27, c.mid, 2);
  line(60, 469, 1940, 469);
  t(68, 521, deck.contents, 34, c.ink, 'left', 2, 1000);
  tr(1934, 521, deck.revision, 23, c.dim, 2, 780);
  const count = Math.ceil(deck.pages.length / 2);
  const gap = Math.min(218, 740 / count);
  const start = 575 + (740 - count * gap) / 2;
  deck.pages.forEach((page, i) => {
    const x = 60 + (i % 2) * 955,
      y = start + Math.floor(i / 2) * gap,
      h = gap - 25;
    group('index' + i, () => {
      panel(x, y, 925, h, Math.floor(i / 2), 'board' + i);
      picture(motif(page, i), 'index' + i, x + 81, y + h / 2, 1.03);
      t(x + 164, y + h / 2 - 39, page.title, 30, c.ink, 'left', 2, 636);
      paragraph(x + 164, y + h / 2 + 23, 674, page.summary, 22, c.mid);
      tr(x + 870, y + h / 2 - 27, digits(i + 1), 32, tones[Math.floor(i / 2)][0]);
    });
  });
}

function flow(page) {
  const n = page.nodes.length;
  const gap = n === 4 ? 203 : 273;
  const w = (1880 - (n - 1) * gap) / n;
  for (const [i, [art, title, detail]] of page.nodes.entries()) {
    const x = 60 + i * (w + gap),
      cx = x + w / 2;
    group('node' + i, () => {
      panel(x, 313, w, 681, i, 'node' + i);
      picture(art, 'n' + i, cx, 493, 2.15);
      paragraph(cx, 671, w - 38, title, 32, tones[i][0], 2, true);
      line(x + 42, 749, x + w - 42, 749, tones[i][2], 1.5);
      paragraph(cx, 861, w - 56, detail, 25, c.ink, 5, true);
    });
  }
  for (const [i, [request, response]] of page.edges.entries()) {
    const left = 60 + i * (w + gap) + w,
      right = left + gap;
    const start = 'node' + i,
      end = 'node' + (i + 1);
    group('request' + i, () => {
      const y = response ? 538 : 664;
      paragraph(left + gap / 2, y - 52, gap - 14, request, 22, c.blue, 2, true);
      arr(left + 9, y, right - 9, y, c.blue, { start, end });
    });
    if (response)
      group('reply' + i, () => {
        arr(right - 9, 784, left + 9, 784, c.teal, { start: end, end: start, dash: true });
        paragraph(left + gap / 2, 834, gap - 14, response, 22, c.teal, 2, true);
      });
  }
}

function cards(page) {
  page.cards.forEach(([art, title, text], i) => {
    const x = 60 + (i % 2) * 955,
      y = 250 + Math.floor(i / 2) * 413;
    group('card' + i, () => {
      panel(x, y, 925, 381, i, 'card' + i);
      picture(art, 'c' + i, x + 154, y + 194, 2.02);
      paragraph(x + 318, y + 103, 565, title, 33, tones[i][0], 2);
      paragraph(x + 318, y + 237, 555, text, 26, c.ink, 5);
    });
  });
}

function matrix(page) {
  const w = 1880 / page.columns.length,
    h = 751 / page.rows.length;
  page.columns.forEach((name, i) => {
    const x = 60 + i * w;
    group('head' + i, () => {
      box(x, 238, w - 8, 85, tones[i][1], c.vanish);
      paragraph(x + 24, 280, w - 54, name, 26, tones[i][0], 2);
    });
  });
  page.rows.forEach((row, j) => {
    const y = 327 + j * h;
    group('row' + j, () => {
      if (j % 2) box(60, y, 1872, h, '#F2F6F3', c.vanish);
      row.forEach((s, i) => {
        paragraph(
          84 + i * w,
          y + h / 2,
          w - 56,
          s,
          i === 0 ? 26 : 24,
          i === 0 ? c.pine : c.ink,
          Math.floor((h - 20) / 36),
        );
      });
      line(74, y + h, 1922, y + h, c.rule, 1.4);
    });
  });
}

function sequence(page) {
  const n = page.actors.length;
  const xs = page.actors.map((_, i) => 230 + (i * 1540) / (n - 1));
  page.actors.forEach((name, i) => {
    group('actor' + i, () => {
      const cx = xs[i],
        k = i % 4;
      panel(cx - 166, 229, 332, 100, k, 'actor' + i);
      paragraph(cx, 281, 300, name, 27, tones[k][0], 2, true);
      line(cx, 335, cx, 1072, tones[k][2], 2, true);
      oval(cx, 1072, 5, 5, tones[k][0]);
    });
  });
  page.steps.forEach(([from, to, text, event], i) => {
    const y = 419 + (i * 630) / (page.steps.length - 1);
    const color = event ? c.teal : c.blue,
      dir = Math.sign(to - from);
    const a = xs[from],
      b = xs[to],
      w = Math.abs(a - b);
    group('step' + i, () => {
      num(91, y - 16, i + 1, color, color, 20);
      box(Math.min(a, b) + 13, y - 66, w - 26, 57, c.page, c.vanish, 1);
      paragraph((a + b) / 2, y - 40, w - 40, text, 22, color, 2, true);
      arr(a + 9 * dir, y, b - 9 * dir, y, color, { dash: Boolean(event) });
      oval(a, y, 5, 5, color);
    });
  });
}

export function layout(deck, n) {
  init(n);
  if (n === 0) contents(deck);
  else {
    const p = deck.pages[n - 1];
    group('title', () => {
      num(93, 87, digits(n), c.pine, c.pine, 32);
      t(159, 82, p.title, 46, c.ink, 'left', 2, 1550);
      paragraph(160, 151, 1540, p.summary, 26, c.mid);
      picture(motif(p, n - 1), 'head', 1855, 102, 1.35);
      line(60, 204, 1940, 204);
    });
    ({ flow, sequence, cards, matrix })[p.kind](p);
    group('note', () => {
      box(60, 1120, 1880, 117, c.peach, c.peachEdge, 1.5);
      paragraph(98, 1179, 1793, p.note, 26, c.bark, 2);
    });
    group('footer', () => {
      line(60, 1270, 1940, 1270);
      t(65, 1315, deck.project, 23, c.pine, 'left', 2, 410);
      tc(994, 1316, p.sources[0], 20, c.mid, 2, 970);
      tr(
        1932,
        1316,
        deck.revision + '    /    ' + digits(n) + ' / ' + digits(deck.pages.length),
        21,
        c.mid,
        2,
        410,
      );
    });
  }
  return done();
}
