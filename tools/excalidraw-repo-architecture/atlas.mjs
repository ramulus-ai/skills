import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { validate } from './input.mjs';

const help = [
  'node atlas.mjs check outline.json [--repo checkout]',
  'node atlas.mjs render outline.json --out new-directory [--repo checkout]',
  '                      [--font font.ttf | --no-pdf] [--social]',
  'Open the printed URL in a browser on this machine to render once.',
].join('\n');

async function render(deck, flags) {
  const target = resolve(flags.out);
  if (existsSync(target)) throw new Error('Choose a new output directory');
  if (flags.font && !existsSync(flags.font)) throw new Error('Font file does not exist');
  const { build } = await import('esbuild');
  const { finish } = await import('./exports.mjs');
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL('browser.mjs', import.meta.url))],
    bundle: true,
    write: false,
    platform: 'browser',
    conditions: ['production'],
    format: 'esm',
    minify: true,
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  const prefix = '/' + randomBytes(24).toString('hex') + '/';
  const expected = new Set(['atlas.excalidraw']);
  const keys = deck.pages.map((_, i) => String(i + 1).padStart(2, '0'));
  if (keys.length > 1) keys.unshift('00');
  for (const k of keys) for (const ext of ['png', 'svg', 'excalidraw']) expected.add(k + '.' + ext);
  const html =
    '<!doctype html><meta charset="utf-8"><title>Excalidraw export</title>' +
    '<p id="status">Preparing diagrams...</p><script type="module" src="app.js"></script>';
  const resources = new Map([
    ['', ['text/html', html]],
    ['app.js', ['text/javascript', bundle.outputFiles[0].contents]],
    ['outline.json', ['application/json', JSON.stringify(deck)]],
  ]);
  const data = new Map();
  let origin,
    closing = false;
  const server = createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; img-src 'self' data: blob:; object-src 'none'; frame-ancestors 'none'",
    );
    const reject = (code, msg) => {
      res.writeHead(code, { 'Content-Type': 'text/plain' });
      res.end(msg);
    };
    if (closing || 'http://' + req.headers.host !== origin || !req.url.startsWith(prefix))
      return reject(404, 'Unknown request');
    const resource = req.url.slice(prefix.length);
    if (req.method === 'GET' && resources.has(resource)) {
      const [mime, body] = resources.get(resource);
      res.writeHead(200, { 'Content-Type': mime + '; charset=utf-8' });
      res.end(body);
      return;
    }
    if (
      req.method !== 'POST' ||
      req.headers.origin !== origin ||
      (!expected.has(resource) && !['finish', 'error'].includes(resource))
    )
      return reject(403, 'Invalid request');
    try {
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 8 * 1024 * 1024) throw new Error('Board too large');
        chunks.push(chunk);
      }
      const body = Buffer.concat(chunks);
      if (resource === 'error') throw new Error(body.toString().slice(0, 1024));
      if (resource === 'finish') {
        if (closing || expected.size !== data.size) throw new Error('Incomplete export');
        closing = true;
        const report = JSON.parse(body);
        if (!Array.isArray(report) || report.map((row) => row.key).join() !== keys.join())
          throw new Error('Invalid board order');
        const files = await finish(deck, data, report, flags);
        mkdirSync(target, { mode: 0o700 });
        for (const [key, content] of files)
          writeFileSync(join(target, key), content, { flag: 'wx', mode: 0o600 });
        console.log('Exported ' + keys.length + ' boards to ' + target);
        res.end('OK');
        stop();
        return;
      }
      if (closing || data.has(resource)) return reject(409, 'Duplicate output');
      data.set(resource, body);
      res.end('OK');
    } catch (error) {
      reject(400, error.message);
      stop(error);
    }
  });
  const timer = setTimeout(() => stop(new Error('Local export timed out after 5 minutes')), 300000);
  function stop(error) {
    closing = true;
    clearTimeout(timer);
    server.close();
    // Close any speculative sockets the browser opened without a request.
    setTimeout(() => server.closeAllConnections(), 500).unref();
    if (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  }
  server.listen(0, '127.0.0.1', () => {
    origin = 'http://127.0.0.1:' + server.address().port;
    console.log('Open in a local browser: ' + origin + prefix);
  });
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      repo: { type: 'string' },
      out: { type: 'string' },
      font: { type: 'string' },
      'no-pdf': { type: 'boolean' },
      social: { type: 'boolean' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  const [action, path] = positionals;
  if (values.help) {
    console.log(help);
    return;
  }
  if (
    positionals.length !== 2 ||
    !['check', 'render'].includes(action) ||
    (action === 'render' && !values.out) ||
    (values['no-pdf'] && values.font)
  )
    throw new Error(help);
  const deck = validate(JSON.parse(readFileSync(path, 'utf8')), values.repo);
  if (action === 'check') {
    console.log('Valid outline with ' + deck.pages.length + ' content boards.');
    return;
  }
  await render(deck, values);
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
