# Three.js scene

`ModelScene` recibe una referencia de progreso normalizado (0–1), actualizada por GSAP
ScrollTrigger. Lenis y ScrollTrigger comparten el ticker de GSAP. El grupo del modelo
interpola posición, escala y rotación en `useFrame`; la cámara y la luz cambian con el
avance y el sello aparece al final. `ModelLoader` carga los GLB con `useGLTF`, soporte
Draco/Meshopt y normalización del bounding box. Un límite de error muestra una figura
procedural cuando el archivo no carga.

Para calibrar el encuadre, ajustá `targetSize` en cada `*.config.js` después de inspeccionar
los GLB reales. Los archivos 3D se cargan solo en su ruta, no en el catálogo.
