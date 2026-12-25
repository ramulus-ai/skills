import { realpathSync, statSync } from 'node:fs';
import { relative, resolve, isAbsolute, sep } from 'node:path';

export const artwork = ['laptop', 'server', 'bot', 'folder', 'cloud', 'database', 'envelope', 'parcel'];

function expect(ok, message) {
  if (!ok) throw new Error(message);
}

function string(value, field) {
  expect(
    typeof value === 'string' && value.trim() && value.length <= 512 && !/[\x00-\x1f\x7f]/u.test(value),
    field + ' must be a nonempty, single-line string (max 512 characters)',
  );
}

function array(value, min, max, field) {
  expect(
    Array.isArray(value) && value.length >= min && value.length <= max,
    field + ' needs ' + (min === max ? min : min + ' to ' + max) + ' entries',
  );
}

function fields(obj, names, label) {
  expect(obj && typeof obj === 'object' && !Array.isArray(obj), label + ' must be an object');
  for (const name of Object.keys(obj)) {
    expect(names.includes(name), label + ' has an unknown field: ' + name);
  }
}

function source(file, root, label) {
  string(file, label);
  expect(
    !/[\\:#?]/.test(file) &&
      !file.startsWith('~') &&
      !file.split('/').some((p) => !p || p === '..' || p === '.'),
    label + ' needs a relative file path',
  );
  if (!root) return;
  const resolved = realpathSync(resolve(root, file));
  const rel = relative(root, resolved);
  expect(
    !isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep) && statSync(resolved).isFile(),
    label + ' must be a file inside the checkout: ' + file,
  );
}

function tuples(items, min, max, label) {
  array(items, min, max, label);
  items.forEach((tuple, i) => {
    const key = label + '[' + i + ']';
    array(tuple, 3, 3, key);
    expect(artwork.includes(tuple[0]), key + ' has an unknown illustration');
    tuple.forEach((s) => string(s, key));
  });
}

export function validate(deck, repo) {
  const root = repo && realpathSync(repo);
  const headings = ['project', 'title', 'subtitle', 'revision', 'contents'];
  fields(deck, [...headings, 'pages'], 'outline');
  for (const name of headings) string(deck[name], name);
  array(deck.pages, 1, 8, 'pages');
  const titles = new Set();
  const layouts = new Map([
    ['flow', ['nodes', 'edges']],
    ['cards', ['cards']],
    ['sequence', ['actors', 'steps']],
    ['matrix', ['columns', 'rows']],
  ]);
  for (const [i, page] of deck.pages.entries()) {
    const label = 'Page ' + (i + 1);
    const layout = layouts.get(page?.kind);
    expect(layout, label + ' needs a valid kind');
    const common = ['title', 'summary', 'note'];
    if (page.art !== undefined) expect(artwork.includes(page.art), label + ' has an unknown art value');
    fields(page, ['kind', 'art', 'sources', ...common, ...layout], label);
    for (const key of common) string(page[key], label + ' ' + key);
    expect(!titles.has(page.title), label + ' has a duplicate title');
    titles.add(page.title);
    array(page.sources, 1, 16, label + ' sources');
    for (const name of page.sources) source(name, root, label + ' source');
    if (page.kind === 'cards') tuples(page.cards, 4, 4, label + ' cards');
    if (page.kind === 'flow') {
      tuples(page.nodes, 2, 4, label + ' nodes');
      const count = page.nodes.length - 1;
      array(page.edges, count, count, label + ' edges');
      for (const edge of page.edges) {
        array(edge, 1, 2, label + ' edge');
        edge.forEach((s) => string(s, label + ' edge'));
      }
    }
    if (page.kind === 'sequence') {
      array(page.actors, 3, 5, label + ' actors');
      page.actors.forEach((s) => string(s, label + ' actor'));
      array(page.steps, 3, 8, label + ' steps');
      for (const step of page.steps) {
        array(step, 3, 4, label + ' step');
        const [from, to, text, mode] = step;
        expect(
          from !== to &&
            [from, to].every((n) => Number.isInteger(n) && n >= 0 && n < page.actors.length),
          label + ' step needs two different valid actor indices',
        );
        string(text, label + ' step');
        expect(mode === undefined || mode === 'event', label + ' unknown step style');
      }
    }
    if (page.kind === 'matrix') {
      array(page.columns, 2, 4, label + ' columns');
      page.columns.forEach((s) => string(s, label + ' column'));
      array(page.rows, 2, 6, label + ' rows');
      for (const row of page.rows) {
        array(row, page.columns.length, page.columns.length, label + ' row');
        row.forEach((s) => string(s, label + ' cell'));
      }
    }
  }
  return deck;
}
