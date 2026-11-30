import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? '18082');
const tunnel = [18086, 18087].includes(port);
if (![18082, 18083].includes(port) && !tunnel) throw new Error('Usa uno de los puertos web de la demo.');

const root = fileURLToPath(new URL(tunnel ? '../.expo/tunnel-dist/' : '../dist/', import.meta.url));
const index = path.join(root, 'index.html');
await stat(index).catch(() => { throw new Error('Ejecuta npm run web:build primero.'); });
const types = new Map(Object.entries({
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
}));

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  let filename = path.resolve(root, '.' + pathname);
  if (filename !== path.resolve(root) && !filename.startsWith(root)) {
    response.writeHead(404).end();
    return;
  }
  let file = await stat(filename).catch(() => null);
  if (!file?.isFile() && (pathname === '/' ||
    (!path.extname(pathname) && request.headers.accept?.includes('text/html')))) {
    filename = index;
    file = await stat(index).catch(() => null);
  }
  if (!file?.isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, {
    'Content-Type': types.get(path.extname(filename)) ?? 'application/octet-stream',
    'Content-Length': file.size,
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  });
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  const content = createReadStream(filename);
  content.on('error', () => response.destroy());
  response.on('close', () => content.destroy());
  content.pipe(response);
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `El puerto local ${port} ya está en uso.` : error.message);
  process.exitCode = 1;
});
server.listen(port, '127.0.0.1', () => {
  console.log(`Creciendo Web disponible en http://127.0.0.1:${port}`);
});
