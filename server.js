
// Local static development server; GitHub Pages does not need this file.

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = resolve(import.meta.dirname);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.ttf': 'font/ttf'
};

http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(
      new URL(req.url, 'http://localhost').pathname
    );

    const file = resolve(
      root,
      '.' + (pathname === '/' ? '/index.html' : pathname)
    );

    if (!file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }

    const data = await readFile(file);

    res.writeHead(200, {
      'Content-Type': mime[extname(file)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff'
    }).end(data);

  } catch {
    res.writeHead(404).end('Not found');
  }

}).listen(
  Number(process.env.PORT) || 8080,
  '127.0.0.1',
  () => console.log(
    'Cluebound: http://127.0.0.1:' + (process.env.PORT || 8080)
  )
);
