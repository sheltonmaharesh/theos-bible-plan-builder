// A small static server for the tests. It serves the repository like
// Cloudflare Pages does: files as they are, and the page addresses listed
// in _redirects (/story, /about, /how-to-read, ...) as index.html. Like Cloudflare
// Pages for a site without a 404.html, any other unknown address also gets index.html.
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 8123);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json',
  '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };

const rewrites = new Map();
for (const line of (await readFile(join(root, '_redirects'), 'utf8')).split('\n')) {
  const [from, to, code] = line.trim().split(/\s+/);
  if (from && !from.startsWith('#') && code === '200') rewrites.set(from, to);
}

http.createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/+$/, '') || '/';
  if (rewrites.has(path)) path = rewrites.get(path);
  if (path === '/') path = '/index.html';
  const file = normalize(join(root, path));
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    if (!extname(path)) {
      res.writeHead(200, { 'content-type': TYPES['.html'] });
      res.end(await readFile(join(root, 'index.html')));
      return;
    }
    res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  }
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`));
