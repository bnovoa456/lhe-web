const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });

function copy(source, destination) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === 'dist' || entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'partials' || entry.name === 'lhe-demo-suite-starter.zip') continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      if (path.resolve(from) === path.join(root, 'demos', 'experiencias', 'src')) continue;
      fs.mkdirSync(to, { recursive: true });
      copy(from, to);
    } else {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
  }
}

copy(root, dist);
const indexPath = path.join(dist, 'index.html');
const preloaderPath = path.join(root, 'partials', 'yoko-preloader.html');
const preloaderMarker = '<!-- YOKO_PRELOADER -->';
const indexHtml = fs.readFileSync(indexPath, 'utf8');
if (indexHtml.split(preloaderMarker).length !== 2) {
  throw new Error(`Se esperaba una sola marca de inserción del preloader en ${indexPath}.`);
}
fs.writeFileSync(indexPath, indexHtml.replace(preloaderMarker, fs.readFileSync(preloaderPath, 'utf8').trim()));
console.log('Build listo en dist/');
