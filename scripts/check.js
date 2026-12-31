const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const routes = ['index.html', 'demos/restaurante/index.html', 'demos/cafeteria/index.html', 'demos/barberia/index.html'];
let errors = 0;

for (const route of routes) {
  const file = path.join(root, route);
  if (!fs.existsSync(file)) {
    console.error(`Falta ruta: ${route}`);
    errors++;
  } else {
    const html = fs.readFileSync(file, 'utf8');
    if (!/<title>[^<]+<\/title>/.test(html)) {
      console.error(`Falta title: ${route}`);
      errors++;
    }
    if (!/<meta name="description"/.test(html)) {
      console.error(`Falta meta description: ${route}`);
      errors++;
    }
  }
}

if (errors) process.exit(1);
console.log(`Verificación OK: ${routes.length} rutas.`);
