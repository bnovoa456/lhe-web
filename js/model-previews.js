const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const modelUrls = {
  coffee: new URL('../public/models/coffecup.glb', import.meta.url).href,
  technology: new URL('../public/models/aiphone_15_pro_-_low_poly_smartphone.glb', import.meta.url).href,
  winery: new URL('../public/models/red_wine_bottle__black__gold_label.glb', import.meta.url).href,
  perfume: new URL('../public/models/perfume_bottle.glb', import.meta.url).href
};
const modelSizes = { coffee: 2.25, technology: 2.5, winery: 2.6, perfume: 2.5 };
let modulesPromise;
let loaderPromise;
const loadedModels = new Map();

function loadModules() {
  if (!modulesPromise) {
    modulesPromise = Promise.all([
      import('https://esm.sh/three@0.170.0'),
      import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js')
    ]).then(([THREE, { GLTFLoader }]) => {
      loaderPromise = new GLTFLoader();
      return THREE;
    });
  }
  return modulesPromise;
}

async function loadModel(kind) {
  if (!loadedModels.has(kind)) {
    loadedModels.set(kind, loadModules().then(() => loaderPromise.loadAsync(modelUrls[kind])).catch((error) => {
      loadedModels.delete(kind);
      throw error;
    }));
  }
  const gltf = await loadedModels.get(kind);
  return gltf.scene.clone(true);
}

async function createModelPreview(canvas, kind, visible) {
  const THREE = await loadModules();
  const object = await loadModel(kind);
  const card = canvas.closest('a');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
  camera.position.set(0, 0, 5.8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !window.matchMedia('(max-width: 700px)').matches,
    powerPreference: 'low-power'
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  scene.add(new THREE.HemisphereLight(0xe6ebff, 0x17191e, 2));
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 3);
  keyLight.position.set(-3, 4, 5);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xc7d2ff, 1.8);
  fillLight.position.set(3, 1, -2);
  scene.add(fillLight);
  const accentLight = new THREE.PointLight(0xffffff, 16, 10);
  accentLight.position.set(2, 2, 3);
  scene.add(accentLight);

  const root = new THREE.Group();
  object.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(object);
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = modelSizes[kind] / Math.max(size.x, size.y, size.z);
  object.scale.setScalar(scale);
  object.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
  root.add(object);
  root.rotation.set(0.08, 0.42, -0.025);
  scene.add(root);

  let frame = 0;
  let lastFrame = 0;
  let targetX = 0;
  let targetY = 0;
  let pointerX = 0;
  let pointerY = 0;
  let isVisible = visible;

  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (reducedMotion.matches) renderer.render(scene, camera);
  };

  const render = (now) => {
    if (!isVisible) {
      frame = 0;
      return;
    }
    const elapsed = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;
    const follow = 1 - Math.exp(-elapsed * 6);
    pointerX += (targetX - pointerX) * follow;
    pointerY += (targetY - pointerY) * follow;

    if (!reducedMotion.matches) {
      root.rotation.x = 0.08 + pointerY * 0.1;
      root.rotation.y = 0.42 + pointerX * 0.16 + now * 0.00008;
      root.rotation.z = pointerX * 0.035;
    }

    renderer.render(scene, camera);
    if (!reducedMotion.matches) {
      frame = requestAnimationFrame(render);
    } else {
      frame = 0;
    }
  };

  const setVisible = (value) => {
    isVisible = value;
    if (!isVisible) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      return;
    }
    if (!frame && isVisible) frame = requestAnimationFrame(render);
  };

  card.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches) return;
    const rect = card.getBoundingClientRect();
    targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  card.addEventListener('pointerleave', () => {
    targetX = 0;
    targetY = 0;
  });

  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(canvas);
  } else {
    window.addEventListener('resize', resize, { passive: true });
  }
  resize();
  canvas.classList.add('is-ready');
  setVisible(visible);
  return { setVisible };
}

function startPreviewObserver(selector, getKind) {
  const elements = document.querySelectorAll(selector);
  if (!elements.length) return;

  const states = new Map();
  const create = async (canvas) => {
    const id = states.get(canvas)?.id;
    if (id) window.dispatchEvent(new CustomEvent('yoko:scene-start', { detail: { id } }));
    try {
      const preview = await createModelPreview(canvas, getKind(canvas), true);
      const state = states.get(canvas);
      if (state) {
        state.preview = preview;
        preview.setVisible(state.visible);
      }
    } catch (error) {
      console.error(`No se pudo cargar la vista 3D (${getKind(canvas)}).`, error);
    } finally {
      if (id) window.dispatchEvent(new CustomEvent('yoko:scene-finish', { detail: { id } }));
    }
  };

  if (!('IntersectionObserver' in window)) {
    elements.forEach((canvas, index) => {
      states.set(canvas, { id: `model-preview-${index}`, visible: true, preview: null });
      create(canvas);
    });
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const state = states.get(entry.target);
      if (!state) return;
      state.visible = entry.isIntersecting;
      if (entry.isIntersecting && !state.started) {
        state.started = true;
        create(entry.target);
      } else if (state.preview) {
        state.preview.setVisible(state.visible);
      }
    });
  }, { rootMargin: '180px 0px' });

  elements.forEach((canvas, index) => {
    states.set(canvas, { id: `model-preview-${index}`, visible: false, started: false, preview: null });
    observer.observe(canvas);
  });
}

startPreviewObserver('[data-model-preview]', (canvas) => canvas.dataset.modelPreview);
