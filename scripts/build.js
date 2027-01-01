const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });

function copy(source, destination) {
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    if (entry.name === 'dist' || entry.name === 'node_modules' || entry.name === '.git') continue;
    const from = path.join(source, entry.name);
    const to = path.join(destination, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(to, { recursive: true });
      copy(from, to);
    } else {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(from, to);
    }
  }
}

copy(root, dist);

const publicModels = path.join(root, 'public', 'models');
const distModels = path.join(dist, 'models');
if (fs.existsSync(publicModels)) {
  fs.mkdirSync(distModels, { recursive: true });
  for (const entry of fs.readdirSync(publicModels)) {
    const from = path.join(publicModels, entry);
    const to = path.join(distModels, entry);
    if (fs.statSync(from).isFile()) fs.copyFileSync(from, to);
  }
}
console.log('Build listo en dist/');
