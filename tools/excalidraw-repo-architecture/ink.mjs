// A small set of native Excalidraw drawing primitives
export const W = 2000,
  H = 1360;
export const c = {
  page: '#FFFEF9',
  paper: '#FFFFFF',
  ink: '#193C3B',
  mid: '#385B59',
  dim: '#526D6B',
  rule: '#C9D9D1',
  pine: '#065C50',
  teal: '#097761',
  teal2: '#26937A',
  mint: '#E1F5EA',
  mintEdge: '#79B8A2',
  light: '#F2F9F3',
  blue: '#245D9A',
  sky: '#EAF3FE',
  skyEdge: '#8BAFDA',
  indigo: '#264B79',
  purple: '#70519C',
  iris: '#F3EFFD',
  irisEdge: '#AF9ACE',
  plum: '#513876',
  sun: '#F6B654',
  gold: '#A45520',
  peach: '#FFF0D8',
  rust: '#AC502A',
  peachEdge: '#D8A264',
  bark: '#66391F',
  coral: '#F19A7B',
  yellow: '#FFE091',
  fresh: '#89D89F',
  azure: '#91CBED',
  lilac: '#CDB4EC',
  vanish: 'transparent',
};
export const tones = [
  [c.blue, c.sky, c.skyEdge],
  [c.teal, c.mint, c.mintEdge],
  [c.purple, c.iris, c.irisEdge],
  [c.gold, c.peach, c.peachEdge],
];
// One page at a time. Keep page IDs stable across translations.
let list = [],
  seq = 0,
  groups = [],
  prefix = '',
  notes = {},
  seed = 42;
const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) & 0x7fffffff;
function push(type, x, y, v = {}) {
  const id = prefix + '-' + (v.id || 'e' + ++seq);
  list.push({
    type,
    x,
    y,
    strokeColor: c.ink,
    backgroundColor: 'transparent',
    strokeWidth: 2,
    roughness: 0.25,
    strokeStyle: 'solid',
    fillStyle: 'solid',
    opacity: 100,
    angle: 0,
    seed: next(),
    groupIds: [...groups],
    ...v,
    id,
  });
  return id;
}
export function group(key, draw) {
  groups.unshift(prefix + '-g' + key);
  draw();
  groups.shift();
}
export function box(x, y, width, height, fill = c.paper, stroke = c.rule, sw = 2, id, opts = {}) {
  return push('rectangle', x, y, {
    width,
    height,
    backgroundColor: fill,
    strokeColor: stroke,
    strokeWidth: sw,
    roundness: { type: 3 },
    id,
    ...opts,
  });
}
export function oval(x, y, rx, ry, fill, stroke = c.vanish, sw = 2, id, opts = {}) {
  return push('ellipse', x - rx, y - ry, {
    width: rx * 2,
    height: ry * 2,
    backgroundColor: fill,
    strokeColor: stroke,
    strokeWidth: sw,
    id,
    ...opts,
  });
}
export function path(points, col = c.mid, sw = 2, opts = {}) {
  const [x, y] = points[0],
    xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  return push('line', x, y, {
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
    strokeColor: col,
    strokeWidth: sw,
    points: points.map(([u, v]) => [u - x, v - y]),
    roundness: null,
    ...opts,
  });
}
export const line = (x, y, u, v, col = c.rule, sw = 2, dash = false) =>
  path(
    [
      [x, y],
      [u, v],
    ],
    col,
    sw,
    { strokeStyle: dash ? 'dashed' : 'solid', roughness: 0.18 },
  );
export function flow(points, col = c.blue, opts = {}) {
  const { start, end, dash = false, both = false, sw = 3.3, head = 'arrow', id, curve = false } = opts;
  let [x, y] = points[0];
  return push('arrow', x, y, {
    points: points.map(([a, b]) => [a - x, b - y]),
    strokeColor: col,
    strokeWidth: sw,
    strokeStyle: dash ? 'dashed' : 'solid',
    roughness: 0.32,
    startArrowhead: both ? head : null,
    endArrowhead: head,
    roundness: curve ? { type: 2 } : null,
    id,
    ...(start ? { start: { id: prefix + '-' + start } } : {}),
    ...(end ? { end: { id: prefix + '-' + end } } : {}),
  });
}
export const arr = (x, y, u, v, col = c.blue, opts = {}) =>
  flow(
    [
      [x, y],
      [u, v],
    ],
    col,
    opts,
  );
export function t(
  x,
  cy,
  text,
  fontSize = 24,
  strokeColor = c.ink,
  align = 'left',
  fontFamily = 2,
  maxWidth = 0,
) {
  let id = push('text', x, cy, {
    text,
    fontSize,
    fontFamily,
    strokeColor,
    textAlign: align,
    verticalAlign: 'top',
    roughness: 0,
    strokeWidth: 1,
    lineHeight: fontFamily === 5 ? 1.25 : 1.23,
  });
  notes[id] = { x, y: cy, align, maxWidth };
  return id;
}
export const tc = (x, y, s, size, col, font = 2, limit = 0) =>
  t(x, y, s, size, col, 'center', font, limit);
export const tr = (x, y, s, size, col, font = 2, limit = 0) =>
  t(x, y, s, size, col, 'right', font, limit);
export function num(x, y, n, col = c.teal, bg = col, r = 20) {
  oval(x, y, r, r, bg, c.vanish);
  tc(x, y + 1, String(n), r * 1.1, '#ffffff', 2);
}
export function init(n) {
  list = [];
  seq = 0;
  prefix = 'p' + n;
  groups = [];
  notes = {};
  seed = 8807 * n;
  box(0, 0, W, H, c.page, c.vanish, 1, 'base', { roughness: 0, roundness: null, locked: true });
}
export function done() {
  return { list, notes, prefix };
}
export function art(key, x, y, z, drawing, col = c.ink) {
  group('art' + key, () => {
    const toPts = (ps) => ps.map(([i, j]) => [x + i * z, y + j * z]);
    const pen = (v) => Math.max(1.6, z * v);
    const p = (ps, fill = c.vanish, sc = col, sw = 2.7, round = false) =>
      path(toPts(ps), sc, pen(sw), {
        backgroundColor: fill,
        roundness: round ? { type: 2 } : null,
        roughness: 0.48,
      });
    const o = (a, b, rx, ry, bg = c.paper, sc = col, sw = 2.7, rotation = 0) =>
      oval(x + a * z, y + b * z, rx * z, ry * z, bg, sc, pen(sw), null, {
        angle: rotation,
        roughness: 0.45,
      });
    const b = (a, d, w, h, bg = c.paper, sc = col, sw = 2.7) =>
      box(x + a * z, y + d * z, w * z, h * z, bg, sc, pen(sw), null, { roughness: 0.45 });
    const l = (ps, sc = col, sw = 2.7, round = false) => p(ps, c.vanish, sc, sw, round);
    const dot = (a, d, r = 2.8, bg = col) => o(a, d, r, r, bg, c.vanish, 0.1);
    const sparkle = (a, d, r = 8, bg = c.yellow) =>
      p(
        [
          [a, d - r],
          [a + 2, d - 2],
          [a + r, d],
          [a + 2, d + 2],
          [a, d + r],
          [a - 2, d + 2],
          [a - r, d],
          [a - 2, d - 2],
          [a, d - r],
        ],
        bg,
        col,
        1.6,
      );
    const face = (a, d, s = 1, sc = col, blush = true) => {
      o(a - 13 * s, d, 2.4 * s, 3.7 * s, sc, c.vanish);
      o(a + 13 * s, d, 2.4 * s, 3.7 * s, sc, c.vanish);
      l(
        [
          [a - 4 * s, d + 3 * s],
          [a, d + 6 * s],
          [a + 4 * s, d + 3 * s],
        ],
        sc,
        2.2 * s,
        true,
      );
      if (blush) {
        o(a - 19 * s, d + 5 * s, 4 * s, 2.3 * s, '#FFB49D', c.vanish);
        o(a + 19 * s, d + 5 * s, 4 * s, 2.3 * s, '#FFB49D', c.vanish);
      }
    };
    const sprout = (a, d, s = 1) => {
      const pts = (ps) => ps.map(([i, j]) => [a + i * s, d + j * s]);
      l(
        pts([
          [0, 0],
          [0, -10],
          [5, -18],
        ]),
        col,
        2.8,
        true,
      );
      p(
        pts([
          [1, -10],
          [-11, -12],
          [-20, -26],
          [-7, -24],
          [1, -10],
        ]),
        '#9EE1AE',
        col,
        2.3,
        true,
      );
      p(
        pts([
          [2, -12],
          [9, -29],
          [24, -32],
          [17, -17],
          [2, -12],
        ]),
        '#5CC99B',
        col,
        2.3,
        true,
      );
    };
    const shadow = (cx, cy, w, fill = '#DAEAE1') => o(cx, cy, w, 5, fill, c.vanish);
    drawing({ p, o, b, l, dot, sparkle, face, sprout, shadow });
  });
}
export function server(key, x, y, z = 1, bg = '#BBEAD3', leaf = true) {
  art(key, x, y, z, ({ p, o, b, l, dot, sparkle, face, sprout, shadow }) => {
    shadow(58, 103, 55);
    if (leaf) sprout(53, 39, 0.98);
    b(19, 39, 84, 62, '#75B9A8');
    b(12, 33, 84, 61, bg);
    b(12, 33, 84, 37, '#FBFFF5');
    face(54, 50, 0.88);
    for (let i = 0; i < 3; i++) dot(25 + 8 * i, 82, 2.3, i === 0 ? c.sun : c.pine);
    l(
      [
        [62, 82],
        [83, 82],
      ],
      c.pine,
      3,
    );
    sparkle(108, 22, 8);
    l(
      [
        [0, 31],
        [6, 35],
      ],
      c.teal,
    );
    l(
      [
        [9, 22],
        [12, 28],
      ],
      c.teal,
    );
  });
}
export function laptop(key, x, y, z = 1, bg = '#C9E3FD') {
  art(key, x, y, z, ({ p, b, l, dot, face, sparkle, shadow }) => {
    shadow(60, 91, 60);
    b(12, 14, 94, 63, bg);
    b(19, 21, 80, 49, '#F9FFFD', c.ink, 2);
    face(59, 45, 1.02);
    p(
      [
        [12, 76],
        [105, 76],
        [117, 84],
        [6, 84],
        [12, 76],
      ],
      '#D4E4F7',
    );
    b(5, 83, 114, 6, '#ADCADE', c.ink, 2);
    l(
      [
        [50, 80],
        [70, 80],
      ],
      c.blue,
      2,
    );
    sparkle(4, 17, 6);
    dot(113, 36, 2.5, c.fresh);
  });
}
export function bot(key, x, y, z = 1, fg = '#DFCEF5', leaf = false) {
  art(key, x, y, z, ({ p, b, l, o, dot, face, sprout, sparkle, shadow }) => {
    shadow(58, 99, 50, '#E6DFEC');
    l(
      [
        [43, 77],
        [42, 94],
        [33, 94],
      ],
      c.ink,
      5,
    );
    l(
      [
        [68, 77],
        [70, 94],
        [79, 94],
      ],
      c.ink,
      5,
    );
    b(32, 60, 48, 26, fg);
    b(8, 36, 15, 21, c.sun);
    b(89, 36, 15, 21, c.sun);
    if (leaf) sprout(56, 27, 0.68);
    else {
      l([
        [53, 27],
        [58, 10],
      ]);
      dot(59, 9, 5, c.ink);
      dot(59, 9, 3, c.sun);
    }
    b(17, 21, 78, 49, fg);
    b(24, 29, 64, 33, '#FFFDFA', c.ink, 2.2);
    face(55, 44, 1.02);
    l(
      [
        [31, 74],
        [19, 84],
        [11, 79],
      ],
      c.ink,
      3.8,
      true,
    );
    l(
      [
        [80, 74],
        [96, 79],
        [110, 63],
      ],
      c.ink,
      3.6,
      true,
    );
    o(110, 62, 4, 4, c.yellow, c.ink, 2);
    sparkle(103, 14, 8);
    dot(55, 78, 3, c.purple);
  });
}
export function envelope(key, x, y, z = 1) {
  art(key, x, y, z, ({ p, b, l, dot, sparkle, shadow }) => {
    shadow(56, 80, 41);
    b(18, 23, 70, 46, '#FFF9EA');
    p(
      [
        [19, 27],
        [51, 51],
        [86, 27],
      ],
      '#FFE2A8',
    );
    l([
      [21, 67],
      [43, 46],
    ]);
    l([
      [85, 67],
      [64, 46],
    ]);
    dot(52, 50, 6, c.coral);
    l(
      [
        [3, 36],
        [12, 36],
      ],
      c.blue,
    );
    l(
      [
        [-5, 49],
        [9, 49],
      ],
      c.blue,
    );
    sparkle(93, 13, 8);
  });
}
export function folder(key, x, y, z = 1) {
  art(key, x, y, z, ({ p, b, l, dot, sparkle, face, shadow }) => {
    shadow(59, 94, 52);
    b(11, 18, 43, 35, '#FFC260');
    b(11, 28, 86, 54, '#FFC260');
    b(19, 14, 65, 57, '#FFFFFD');
    l(
      [
        [29, 23],
        [56, 23],
      ],
      c.mid,
      2,
    );
    l(
      [
        [29, 31],
        [71, 31],
      ],
      c.mid,
      2,
    );
    p(
      [
        [11, 45],
        [106, 43],
        [97, 88],
        [6, 88],
        [11, 45],
      ],
      '#FFE2A1',
    );
    face(53, 65, 0.89);
    sparkle(100, 21, 8);
  });
}
export function cloud(key, x, y, z = 1) {
  art(key, x, y, z, ({ p, l, o, dot, sparkle, face, shadow }) => {
    shadow(60, 83, 45, '#DBEAF6');
    p(
      [
        [24, 72],
        [8, 65],
        [5, 49],
        [14, 37],
        [25, 34],
        [36, 16],
        [53, 12],
        [71, 19],
        [80, 31],
        [95, 30],
        [109, 41],
        [112, 56],
        [100, 70],
        [78, 73],
        [24, 72],
      ],
      '#D9EFFF',
      c.ink,
      2.8,
      true,
    );
    face(59, 49, 0.96);
    l(
      [
        [11, 20],
        [22, 26],
      ],
      c.blue,
    );
    sparkle(99, 14, 2);
    dot(119, 31, 2.2, c.blue);
  });
}
export function database(key, x, y, z = 1) {
  art(key, x, y, z, ({ l, o, b, p, face, sparkle, shadow }) => {
    shadow(52, 100, 43, '#EDE6D0');
    for (const d of [48, 27, 6]) {
      o(52, d + 34, 37, 12, '#FFE2A5');
      b(15, d + 12, 74, 24, '#FFE2A5', c.vanish);
      l([
        [15, d + 12],
        [15, d + 34],
      ]);
      l([
        [89, d + 12],
        [89, d + 34],
      ]);
      o(52, d + 12, 37, 12, '#FFF4D6');
    }
    face(52, 61, 0.78);
    sparkle(98, 18, 6);
  });
}
export function parcel(key, x, y, z = 1) {
  art(key, x, y, z, ({ p, l, o, b, sprout, face, shadow, sparkle }) => {
    shadow(62, 93, 48, '#EEE4CD');
    p(
      [
        [12, 33],
        [56, 16],
        [102, 31],
        [59, 51],
        [12, 33],
      ],
      '#FFF2CB',
    );
    p(
      [
        [12, 33],
        [59, 51],
        [59, 95],
        [13, 75],
        [12, 33],
      ],
      '#F7CE88',
    );
    p(
      [
        [59, 51],
        [102, 31],
        [102, 75],
        [59, 95],
        [59, 51],
      ],
      '#E5AA60',
    );
    p(
      [
        [32, 26],
        [42, 22],
        [87, 39],
        [87, 55],
        [76, 61],
        [76, 44],
        [32, 26],
      ],
      '#FFF5D9',
      c.ink,
      1.9,
    );
    face(36, 58, 0.68);
    sparkle(108, 17, 8);
  });
}
