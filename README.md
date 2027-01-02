# Yoko

Sitio oficial de Yoko, agencia de desarrollo web y soluciones digitales con demostraciones interactivas.

## Tecnologías

- HTML5 semántico y accesible
- CSS responsive
- JavaScript sin librerías
- Node.js para el servidor local y scripts de build
- Three.js y GSAP/ScrollTrigger para la escena 3D

## Requisitos

- Node.js 18 o superior

## Ejecutar localmente

```powershell
npm install
npm start
```

Abrir `http://localhost:8080`.

## Comandos

- `npm start`: inicia el sitio local.
- `npm run build`: genera una copia desplegable en `dist/`.
- `npm test`: verifica las rutas principales y metadatos básicos.

## Rutas

- `/`: sitio principal de Yoko
- `/demos/restaurante/`: demostración conceptual de restaurante
- `/demos/cafeteria/`: demostración conceptual de cafetería
- `/demos/barberia/`: demostración conceptual de barbería

## Agregar una demo

Crear `demos/<nombre>/index.html`, `estilos.css` y `app.js`; enlazarla desde la portada y agregarla a `scripts/check.js` y `sitemap.xml`.

## Formulario y variables

El formulario principal abre el cliente de correo y no guarda datos. Para envío automático se puede integrar un proveedor de formularios o endpoint propio mediante variables de entorno. No agregue secretos al frontend.

## Publicación

Ejecutar `npm run build` y publicar el contenido de `dist/` en Netlify, Vercel, GitHub Pages u otro hosting estático. Antes de publicar, reemplazar el dominio placeholder `yoko.example` en `sitemap.xml`, `robots.txt` y los metadatos sociales.
