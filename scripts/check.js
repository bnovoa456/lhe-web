const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const routes = [
  'index.html',
  'demos/restaurante/index.html',
  'demos/cafeteria/index.html',
  'demos/barberia/index.html',
  'demos/experiencias/index.html',
  'demos/experiencias/cafe/index.html',
  'demos/experiencias/tecnologia/index.html',
  'demos/experiencias/bodega/index.html',
  'demos/experiencias/perfumeria/index.html'
];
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

const models = [
  'gold_dragon_coin_001_rag.glb',
  'coffe cup.glb',
  'aiphone_15_pro_-_low_poly_smartphone.glb',
  'red_wine_bottle__black__gold_label.glb',
  'perfume_bottle.glb'
];
for (const model of models) {
  const file = path.join(root, 'public', 'models', model);
  if (!fs.existsSync(file)) {
    console.error(`Falta el modelo 3D: public/models/${model}`);
    errors++;
    continue;
  }
  const header = fs.readFileSync(file).subarray(0, 4).toString('ascii');
  if (header !== 'glTF') {
    console.error(`El archivo 3D public/models/${model} no tiene una cabecera GLB válida.`);
    errors++;
  }
}

if (errors) process.exit(1);
console.log(`Verificación OK: ${routes.length} rutas y ${models.length} modelos GLB.`);
