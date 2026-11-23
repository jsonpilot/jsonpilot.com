// Minimal static server for the `out/` export, mirroring public/.htaccess:
// /about → about.html (even when an about/ folder exists), trailing slash → none, unknown → 404.html.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const ROOT = new URL('../../out/', import.meta.url).pathname;
const PORT = Number(process.env.PORT || 4173);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.xml': 'application/xml',
};
const isFile = async (p) => (await stat(p).catch(() => null))?.isFile() ?? false;

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path.length > 1 && path.endsWith('/')) { res.writeHead(301, { Location: path.slice(0, -1) }); return res.end(); }
  const candidates = path === '/' ? ['index.html'] : [path.slice(1) + '.html', path.slice(1)];
  for (const c of candidates) {
    const file = join(ROOT, c);
    if (!file.startsWith(ROOT) || !(await isFile(file))) continue;
    const type = /(opengraph|twitter)-image$/.test(file) ? 'image/png' : TYPES[extname(file)] ?? 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type });
    return res.end(await readFile(file));
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(await readFile(join(ROOT, '404.html')).catch(() => 'Not found'));
}).listen(PORT, '127.0.0.1', () => console.log(`Serving out/ on http://127.0.0.1:${PORT}`));
