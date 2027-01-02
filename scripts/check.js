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

const homepagePath = path.join(root, 'index.html');
const homepage = fs.readFileSync(homepagePath, 'utf8');
const servicesIndex = homepage.indexOf('id="servicios"');
const contactIndex = homepage.indexOf('id="contacto"');
if (servicesIndex === -1 || contactIndex === -1 || servicesIndex > contactIndex) {
  console.error('La sección de servicios debe aparecer antes del formulario de contacto.');
  errors++;
}

const preloaderMarker = '<!-- YOKO_PRELOADER -->';
const preloaderPartial = path.join(root, 'partials', 'yoko-preloader.html');
const preloaderMarkup = fs.existsSync(preloaderPartial) ? fs.readFileSync(preloaderPartial, 'utf8') : '';
if (
  homepage.split(preloaderMarker).length !== 2
  || !preloaderMarkup
  || /\bid\s*=/.test(preloaderMarkup)
  || !homepage.includes('css/yoko-preloader.css')
  || !homepage.includes('js/yoko-preloader.js')
) {
  console.error('Falta la única marca de inserción o el parcial del preloader Yoko.');
  errors++;
}

const aboutImage = path.join(root, 'public', 'images', 'web1.avif');
if (!homepage.includes('src="public/images/web1.avif"') || !fs.existsSync(aboutImage)) {
  console.error('Falta la nueva imagen web1 de la sección Nosotros.');
  errors++;
}

const models = [
  'gold_dragon_coin_001_rag.glb',
  'coffecup.glb',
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
