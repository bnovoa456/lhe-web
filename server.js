const http = require('http');
const fs = require('fs');
const path = require('path');

const root = __dirname;
const port = Number(process.env.PORT || 8080);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.avif': 'image/avif',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json'
};

http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
  const publicPath = pathname.startsWith('/models/')
    ? `/public${pathname}`
    : pathname;
  let filePath = path.resolve(root, `.${publicPath}`);
  if (!filePath.startsWith(root)) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html');
  if (!fs.existsSync(filePath)) filePath = path.join(root, 'index.html');
  const extension = path.extname(filePath).toLowerCase();
  const contentType = types[extension] || 'application/octet-stream';
  const size = fs.statSync(filePath).size;
  const rangeHeader = extension === '.mp4' ? request.headers.range : null;

  if (rangeHeader) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    if (!range || (!range[1] && !range[2])) {
      response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }

    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[2] && range[1] ? Math.min(size - 1, Number(range[2])) : size - 1;
    if (start >= size || end < start) {
      response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }

    response.writeHead(206, {
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Type': contentType
    });
    fs.createReadStream(filePath, { start, end }).pipe(response);
    return;
  }

  response.writeHead(200, {
    'Accept-Ranges': extension === '.mp4' ? 'bytes' : 'none',
    'Content-Length': size,
    'Content-Type': contentType
  });
  fs.createReadStream(filePath).pipe(response);
}).listen(port, () => console.log(`Yoko disponible en http://localhost:${port}`));
