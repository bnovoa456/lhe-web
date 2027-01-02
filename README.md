# Yoko

Sitio oficial de Yoko, agencia de desarrollo web y soluciones digitales con demostraciones interactivas.

## Tecnologías

- HTML5 semántico y accesible
- CSS responsive
- React para el catálogo y las experiencias 3D
- Three.js, React Three Fiber y Drei
- GSAP ScrollTrigger sincronizado con Lenis
- Node.js y Vite para desarrollo y build
- Three.js y GSAP/ScrollTrigger para la escena 3D

## Requisitos

- Node.js 18 o superior

## Ejecutar localmente

```powershell
npm install
npm start
```

Abrir `http://localhost:5173`.
No abras las páginas directamente con `file://`: las experiencias React y sus modelos 3D necesitan servirse por HTTP.

## Comandos

- `npm start`: inicia el sitio local con Vite.
- `npm run build`: genera una copia desplegable en `dist/`.
- `npm test`: verifica las rutas, metadatos y modelos GLB.

## Rutas

- `/`: sitio principal de Yoko
- `/demos/restaurante/`: demostración conceptual de restaurante
- `/demos/cafeteria/`: demostración conceptual de cafetería
- `/demos/barberia/`: demostración conceptual de barbería
- `/demos/experiencias/`: catálogo de las cuatro experiencias 3D
- `/demos/experiencias/cafe/`: café de especialidad
- `/demos/experiencias/tecnologia/`: tecnología
- `/demos/experiencias/bodega/`: bodega; experiencia informativa para mayores de 18 años
- `/demos/experiencias/perfumeria/`: perfumería

## Agregar una demo

Crear `demos/<nombre>/index.html`, `estilos.css` y `app.js`; enlazarla desde la portada y agregarla a `scripts/check.js` y `sitemap.xml`.

Las experiencias interactivas están en `demos/experiencias/src/`. Las rutas React se compilan como páginas separadas mediante `vite.config.js`; el resto del sitio continúa con sus rutas estáticas.

El preloader de la portada se mantiene como parcial en `partials/yoko-preloader.html`; `scripts/build.js` lo inserta en `dist/index.html`. Su progreso espera la carga inicial de imágenes, el video cuando comienza a cargarse y las vistas 3D que se inicien mientras el preloader está activo.

## Formulario y variables

El formulario principal abre el cliente de correo y no guarda datos. Para envío automático se puede integrar un proveedor de formularios o endpoint propio mediante variables de entorno. No agregue secretos al frontend.

## Publicación

El workflow de GitHub Actions compila `dist/` y lo publica en GitHub Pages al hacer push a `main`. En la configuración del repositorio, seleccionar GitHub Actions como origen de publicación de Pages. Para otros hostings estáticos, ejecutar `npm run build` y publicar `dist/`. Antes de publicar, reemplazar el dominio placeholder `yoko.example` en `sitemap.xml`, `robots.txt` y los metadatos sociales.
