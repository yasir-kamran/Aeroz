#!/usr/bin/env node
/**
 * AEROZ static dev server — zero dependencies.
 * Run with: npm start
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const PORT = process.env.PORT || 8000;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml':  'application/xml; charset=utf-8',
  '.txt':  'text/plain; charset=utf-8',
  '.svg':  'image/svg+xml',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif':  'image/gif',
  '.webp': 'image/webp',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.ttf':  'font/ttf',
  '.map':  'application/json; charset=utf-8'
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, {
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Access-Control-Allow-Origin': '*',
    ...headers
  });
  res.end(body);
};

const server = http.createServer((req, res) => {
  try {
    let urlPath = decodeURIComponent(req.url.split('?')[0]);
    if (urlPath === '/') urlPath = '/index.html';

    let filePath = path.join(ROOT, urlPath);
    // Prevent path traversal
    if (!filePath.startsWith(ROOT)) return send(res, 403, 'Forbidden');

    fs.stat(filePath, (err, stats) => {
      if (err) {
        // Try .html fallback for clean URLs
        if (!path.extname(filePath)) {
          const htmlPath = filePath + '.html';
          if (fs.existsSync(htmlPath)) filePath = htmlPath;
          else return send(res, 404, `404 Not Found: ${urlPath}`);
        } else {
          return send(res, 404, `404 Not Found: ${urlPath}`);
        }
      } else if (stats.isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }

      fs.readFile(filePath, (e, data) => {
        if (e) return send(res, 404, `404 Not Found: ${urlPath}`);
        const ext = path.extname(filePath).toLowerCase();
        const type = MIME[ext] || 'application/octet-stream';
        send(res, 200, data, { 'Content-Type': type });
        console.log(`\x1b[32m200\x1b[0m ${req.method} ${urlPath}`);
      });
    });
  } catch (e) {
    send(res, 500, 'Internal Server Error');
    console.error(e);
  }
});

server.listen(PORT, () => {
  const url = `http://localhost:${PORT}`;
  console.log(`\n  \x1b[36mAEROZ\x1b[0m static server running`);
  console.log(`  \x1b[2m→\x1b[0m  ${url}\n`);

  // Auto-open browser (Windows / macOS / Linux)
  const opener = process.platform === 'win32'
    ? `start "" "${url}"`
    : process.platform === 'darwin'
      ? `open "${url}"`
      : `xdg-open "${url}"`;
  exec(opener, () => {});
});

process.on('SIGINT', () => { console.log('\n  Stopping server...'); server.close(() => process.exit(0)); });
