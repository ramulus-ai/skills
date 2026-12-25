import { zipSync } from 'fflate';
import PDFDocument from 'pdfkit';
import drawSVG from 'svg-to-pdfkit';
import { finished } from 'node:stream/promises';
import { W, H } from './ink.mjs';

function sources(deck) {
  return (
    [
      deck.project + ' / ' + deck.revision,
      ...deck.pages.map((page, i) =>
        [String(i + 1).padStart(2, '0') + '  ' + page.title, ...page.sources].join('\n'),
      ),
    ].join('\n\n') + '\n'
  );
}

// Use the SDK's paths and baselines, then lay the original Unicode strings
// over them. Each line stays searchable and individually selectable.
async function pdf(deck, data, keys, font) {
  const scale = 0.6;
  const doc = new PDFDocument({
    size: [W * scale, H * scale],
    margin: 0,
    autoFirstPage: false,
    info: { Title: deck.project + ' / ' + deck.title, Creator: 'Excalidraw Repo Architecture' },
  });
  const buffers = [];
  doc.on('data', (b) => buffers.push(b));
  if (font) doc.registerFont('custom', font);
  for (const key of keys) {
    const n = Number(key);
    const items = JSON.parse(data.get(key + '.excalidraw')).elements;
    const labels = items.filter((e) => e.type === 'text');
    const svg = data.get(key + '.svg').toString();
    const baselines = Array.from(svg.matchAll(/<text\b[^>]*?\sy="([-\d.]+)"/g), (m) => Number(m[1]));
    if (labels.length !== baselines.length) throw new Error('Unexpected SVG label count');
    const vectors = svg
      .replace(/<defs>[\s\S]*?<\/defs>/g, '')
      .replace(/<text\b[^>]*>[\s\S]*?<\/text>/g, '')
      .replace(/<mask\/>/g, '')
      .replace('width="4000" height="2720"', 'width="2000" height="1360"')
      .replaceAll('stroke="transparent"', 'stroke="none"');
    if (/<(?:image|use|script|foreignObject)\b|href\s*=|url\s*\(/i.test(vectors))
      throw new Error('Unexpected external SVG resource');
    doc.addPage();
    doc.addNamedDestination(key, 'Fit');
    doc.outline.addItem(n ? key + '  ' + deck.pages[n - 1].title : deck.contents);
    doc.save().scale(scale);
    drawSVG(doc, vectors, 0, 0, {
      width: W,
      height: H,
      assumePt: true,
      imageCallback() {
        throw new Error('No linked images allowed');
      },
      documentCallback() {
        throw new Error('No external documents allowed');
      },
    });
    for (const [i, e] of labels.entries()) {
      if (
        !font &&
        /[^\u0020-\u007e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2026]/u.test(e.text)
      ) {
        throw new Error('Use --font with a suitable TTF or --no-pdf for this writing system.');
      }
      doc.font(font ? 'custom' : 'Helvetica').fontSize(e.fontSize);
      const width = doc.widthOfString(e.text);
      if (!width) throw new Error('Check font coverage for ' + e.text);
      doc
        .save()
        .fillColor(e.strokeColor)
        .translate(e.x, e.y + baselines[i])
        .transform(e.width / width, 0, 0, 1, 0, 0)
        .text(e.text, 0, 0, { baseline: 'alphabetic', lineBreak: false })
        .restore();
    }
    doc.restore();
    if (n === 0) {
      for (const [i] of deck.pages.entries()) {
        const tile = items.find((e) => e.id === 'p0-board' + i);
        doc.goTo(tile.x * scale, tile.y * scale, tile.width * scale, tile.height * scale, keys[i + 1]);
      }
    } else if (deck.pages.length > 1) {
      doc.goTo(28, 24, 65, 60, '00');
      doc.goTo(20, 770, 270, 44, '00');
    }
  }
  doc.end();
  await finished(doc);
  return Buffer.concat(buffers);
}

function archive(files) {
  return zipSync(Object.fromEntries([...files].map(([k, v]) => [k, Buffer.from(v)])), { level: 6 });
}

export async function finish(deck, data, report, flags) {
  const keys = report.map((r) => r.key);
  for (const key of keys) {
    const image = data.get(key + '.png');
    if (image.readUInt32BE(16) !== W * 2 || image.readUInt32BE(20) !== H * 2)
      throw new Error('Unexpected PNG dimensions');
  }
  const files = new Map([...data].filter(([name]) => !name.endsWith('.svg')));
  files.set('sources.txt', sources(deck));
  files.set('outline.json', JSON.stringify(deck, null, 2) + '\n');
  files.set('report.json', JSON.stringify(report, null, 2) + '\n');
  if (!flags['no-pdf']) files.set('atlas.pdf', await pdf(deck, data, keys, flags.font));
  files.set('atlas.zip', archive(files));
  if (flags.social) {
    const images = new Map();
    for (const key of keys) {
      const group = key === '00' ? 'cover' : 'group-' + Math.ceil(Number(key) / 4);
      images.set(group + '/' + key + '.png', data.get(key + '.png'));
    }
    files.set('social.zip', archive(images));
  }
  return files;
}
