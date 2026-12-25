import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validate } from './input.mjs';
import { layout } from './layouts.mjs';

const sample = new URL('../../examples/excalidraw-repo-architecture/ramulus.json', import.meta.url);
const read = () => JSON.parse(readFileSync(sample));
test('the example covers all four layouts', () => {
  const deck = validate(read());
  assert.deepEqual(
    new Set(deck.pages.map((p) => p.kind)),
    new Set(['flow', 'matrix', 'sequence', 'cards']),
  );
});
test('single-page outlines and translated labels are valid', () => {
  const deck = read();
  deck.pages = deck.pages.slice(0, 1);
  deck.project = 'Café';
  assert.equal(validate(deck).project, 'Café');
});
test('invalid connectors and ragged matrices are rejected', () => {
  const deck = read();
  deck.pages[0].edges.pop();
  assert.throws(() => validate(deck), /edges/);
  const m = read();
  m.pages.find((p) => p.kind === 'matrix').rows[0].push('extra');
  assert.throws(() => validate(m), /row/);
  const s = read();
  s.pages.find((p) => p.kind === 'sequence').steps[0][1] = 88;
  assert.throws(() => validate(s), /indices/);
});
test('the checkout check rejects missing paths and escapes', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'atlas-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const deck = read();
  deck.pages = deck.pages.slice(0, 1);
  const check = (p) => {
    deck.pages[0].sources = [p];
    return validate(deck, root);
  };
  writeFileSync(join(root, 'a.ts'), '');
  assert.ok(check('a.ts'));
  for (const p of ['../outside', '/etc/example', 'C:\\file.md', 'https://example.org', 'missing.ts'])
    assert.throws(() => check(p));
  if (process.platform !== 'win32') {
    symlinkSync(sample, join(root, 'link'));
    assert.throws(() => check('link'), /inside/);
  }
});
test('the index and body use unique IDs and reversible flow endpoints', (t) => {
  // This stub tests scene structure. The browser export measures the actual fonts.
  globalThis.document = {
    createElement: () => ({ getContext: () => ({ measureText: (s) => ({ width: s.length * 9 }) }) }),
  };
  t.after(() => delete globalThis.document);
  const deck = read(),
    ids = new Set();
  for (let i = 0; i <= deck.pages.length; i++) {
    const scene = layout(deck, i);
    for (const e of scene.list) {
      assert.ok(!ids.has(e.id), e.id);
      ids.add(e.id);
    }
    const arrows = scene.list.filter((e) => e.type === 'arrow');
    if (i === 1) {
      assert.equal(arrows.length, 6);
      assert.equal(arrows[0].start.id, arrows[1].end.id);
      assert.equal(arrows[0].end.id, arrows[1].start.id);
      assert.ok(arrows[1].points[1][0] < 0);
    }
  }
});
