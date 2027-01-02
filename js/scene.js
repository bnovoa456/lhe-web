const canvas = document.querySelector('.webgl-scene');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobile = window.matchMedia('(max-width: 760px)');
const pointerFine = window.matchMedia('(pointer: fine)');

if (canvas) {
  const fallback = (reason) => {
    document.body.classList.add('scene-fallback');
    if (reason) console.warn('La moneda 3D no pudo iniciarse; se muestra el respaldo visual.', reason);
  };

  async function startScene() {
    const modelUrl = new URL('../public/models/gold_dragon_coin_001_rag.glb', import.meta.url).href;
    try {
      const asset = await fetch(modelUrl, { method: 'HEAD' });
      const type = asset.headers.get('content-type') || '';
      if (!asset.ok || type.includes('text/html')) {
        fallback();
        return;
      }
    } catch {
      fallback();
      return;
    }
    let THREE;
    let GLTFLoader;
    let DRACOLoader;
    try {
      [THREE, { GLTFLoader }, { DRACOLoader }] = await Promise.all([
        import('https://esm.sh/three@0.170.0'),
        import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js'),
        import('https://esm.sh/three@0.170.0/examples/jsm/loaders/DRACOLoader.js')
      ]);
    } catch (error) {
      fallback(error);
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !mobile.matches, powerPreference: 'high-performance' });
    } catch (error) {
      fallback(error);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
    camera.position.set(0, 0, 8.2);
    const sculpture = new THREE.Group();
    scene.add(sculpture);

    const ambient = new THREE.HemisphereLight(0xcbd7ff, 0x141820, 1.65);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xf5f7ff, 3.2);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const goldLight = new THREE.DirectionalLight(0xffc568, 4.5);
    goldLight.position.set(2.8, 3.6, 5);
    scene.add(goldLight);
    const rim = new THREE.PointLight(0x2563ff, 48, 14, 2);
    rim.position.set(4, 1.2, -1.5);
    scene.add(rim);
    const fill = new THREE.PointLight(0x9fb8ff, 18, 12, 2);
    fill.position.set(-4, -2, 3);
    scene.add(fill);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.25 : 1.7));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const state = {
      x: 0.92, y: -0.02, z: 0, scale: 1.17,
      rx: -0.12, ry: 0.18, rz: 0.03, opacity: 0.9,
      cameraX: 0, cameraY: 0, cameraZ: 8.2, light: 1
    };
    const desired = { ...state };
    let modelReady = false;
    let raf = 0;
    let lastFrame = 0;
    let scrollTimeline;
    let nativeScrollUpdate = null;
    let rebuildingTimeline = false;
    let pointerX = 0;
    let pointerY = 0;
    let pointerCurrentX = 0;
    let pointerCurrentY = 0;

    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(dracoLoader);
    loader.load(modelUrl, (gltf) => {
      const model = gltf.scene;
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const longestSide = Math.max(size.x, size.y, size.z) || 1;
      model.scale.setScalar(3.35 / longestSide);
      model.position.sub(center.multiplyScalar(3.35 / longestSide));
      model.traverse((item) => {
        if (!item.isMesh) return;
        item.castShadow = false;
        item.receiveShadow = false;
        const materials = Array.isArray(item.material) ? item.material : [item.material];
        materials.forEach((material) => {
          if ('metalness' in material) material.metalness = Math.min(material.metalness, 0.48);
          if ('roughness' in material) material.roughness = Math.min(Math.max(material.roughness, 0.32), 0.5);
          material.color.set(0xffd18a);
          material.needsUpdate = true;
        });
      });
      sculpture.add(model);
      modelReady = true;
      document.body.classList.add('scene-ready');
      resize();
      createScrollTimeline();
      requestFrame();
    }, undefined, fallback);

    function resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.fov = mobile.matches ? 39 : 34;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile.matches ? 1.25 : 1.7));
      renderer.setSize(width, height, false);
      scrollTimeline?.scrollTrigger?.refresh();
    }

    const waypoints = [
      { id: 'inicio', x: 0.92, y: -0.02, z: 0, scale: 1.12, rx: -0.12, ry: 0.18, rz: 0.03, opacity: 0.9, cameraX: 0, cameraY: 0, cameraZ: 8.2, light: 1 },
      { id: 'servicios', x: 3.55, y: 0.02, z: -0.2, scale: 0.72, rx: 0.1, ry: 1.15, rz: -0.06, opacity: 0.16, cameraX: 0.08, cameraY: 0.1, cameraZ: 8.5, light: 0.72 },
      { id: 'proyectos', x: 1.38, y: -0.05, z: 0.15, scale: 1.14, rx: -0.08, ry: 2.55, rz: 0.08, opacity: 0.88, cameraX: 0, cameraY: -0.08, cameraZ: 7.7, light: 1.22 },
      { id: 'demos', x: 3.45, y: 0.04, z: -0.1, scale: 0.7, rx: 0.06, ry: 3.15, rz: -0.04, opacity: 0.2, cameraX: 0, cameraY: 0.04, cameraZ: 8.8, light: 0.72 },
      { id: 'nosotros', x: -1.9, y: 0.02, z: -0.25, scale: 0.68, rx: -0.05, ry: 4.05, rz: 0.02, opacity: 0.28, cameraX: -0.12, cameraY: 0.02, cameraZ: 9.1, light: 0.56 },
      { id: 'contacto', x: -3.35, y: -1.5, z: -0.35, scale: 0.48, rx: -0.12, ry: 6.46, rz: 0.03, opacity: 0.9, cameraX: -0.3, cameraY: -0.2, cameraZ: 9.6, light: 0.7 }
    ];

    function waypointFor(element) {
      if (!mobile.matches) return element;
      return {
        ...element,
        x: element.x > 0 ? 1.6 : -1.6,
        scale: element.scale * 0.68,
        opacity: element.opacity * 0.75,
        cameraZ: element.cameraZ + 0.45
      };
    }

    async function createScrollTimeline() {
      if (reducedMotion.matches) return;
      if (nativeScrollUpdate) {
        window.removeEventListener('scroll', nativeScrollUpdate);
        nativeScrollUpdate = null;
      }
      if (rebuildingTimeline) return;
      rebuildingTimeline = true;
      let gsap;
      let ScrollTrigger;
      try {
        const [gsapModule, triggerModule] = await Promise.all([
          import('https://esm.sh/gsap@3.12.5'),
          import('https://esm.sh/gsap@3.12.5/ScrollTrigger')
        ]);
        gsap = gsapModule.gsap || gsapModule.default;
        ScrollTrigger = triggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);
      } catch (error) {
        console.warn('GSAP no está disponible; se usará el progreso nativo del scroll.', error);
        rebuildingTimeline = false;
        bindNativeScroll();
        return;
      }

      const start = document.querySelector('#inicio');
      const end = document.querySelector('#contacto');
      if (!start || !end) {
        rebuildingTimeline = false;
        return;
      }
      const firstY = start.getBoundingClientRect().top + window.scrollY;
      const lastY = end.getBoundingClientRect().top + window.scrollY + end.offsetHeight - window.innerHeight;
      const span = Math.max(1, lastY - firstY);
      const stops = waypoints.map((point) => {
        const section = document.getElementById(point.id);
        const y = section ? section.getBoundingClientRect().top + window.scrollY : firstY;
        return { point: waypointFor(point), at: Math.min(1, Math.max(0, (y - firstY) / span)) };
      });
      stops[0].at = 0;
      stops[stops.length - 1].at = 1;
      const timeline = gsap.timeline({
        defaults: { ease: 'sine.inOut' },
        scrollTrigger: { trigger: document.body, start: 'top top', end: `+=${Math.max(1, lastY - firstY)}`, scrub: 1.15, invalidateOnRefresh: true }
      });
      Object.keys(state).forEach((property) => {
        desired[property] = stops[0].point[property];
      });
      for (let index = 1; index < stops.length; index += 1) {
        const segment = Math.max(0.001, stops[index].at - stops[index - 1].at);
        const { id, ...values } = stops[index].point;
        timeline.to(desired, { ...values, duration: segment }, stops[index - 1].at);
      }
      scrollTimeline = timeline;
      rebuildingTimeline = false;
      requestFrame();
    }

    function bindNativeScroll() {
      const update = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? window.scrollY / max : 0;
        const index = Math.min(waypoints.length - 2, Math.floor(progress * (waypoints.length - 1)));
        const local = progress * (waypoints.length - 1) - index;
        const a = waypointFor(waypoints[index]);
        const b = waypointFor(waypoints[index + 1]);
        Object.keys(desired).forEach((key) => { desired[key] = a[key] + (b[key] - a[key]) * local; });
        requestFrame();
      };
      if (nativeScrollUpdate) window.removeEventListener('scroll', nativeScrollUpdate);
      nativeScrollUpdate = update;
      window.addEventListener('scroll', nativeScrollUpdate, { passive: true });
      update();
    }

    function onPointerMove(event) {
      if (!pointerFine.matches || mobile.matches || reducedMotion.matches) return;
      pointerX = (event.clientX / window.innerWidth - 0.5) * 0.1;
      pointerY = (event.clientY / window.innerHeight - 0.5) * 0.08;
      requestFrame();
    }

    function render(time) {
      raf = 0;
      if (!modelReady || document.hidden) return;
      if (time - lastFrame < 16) { requestFrame(); return; }
      lastFrame = time;
      const ease = reducedMotion.matches ? 1 : 0.075;
      for (const property of Object.keys(state)) state[property] += (desired[property] - state[property]) * ease;
      pointerCurrentX += (pointerX - pointerCurrentX) * 0.045;
      pointerCurrentY += (pointerY - pointerCurrentY) * 0.045;
      const drift = reducedMotion.matches ? 0 : time;
      sculpture.position.set(state.x + pointerCurrentX, state.y + pointerCurrentY + Math.sin(drift * 0.00032) * 0.025, state.z);
      sculpture.rotation.set(
        state.rx + pointerCurrentY * 0.12 + Math.sin(drift * 0.00019) * 0.012,
        state.ry + pointerCurrentX * 0.16 + Math.sin(drift * 0.00016) * 0.018,
        state.rz + Math.cos(drift * 0.00021) * 0.009
      );
      sculpture.scale.setScalar(state.scale);
      canvas.style.opacity = String(state.opacity);
      camera.position.set(state.cameraX - pointerCurrentX * 0.35, state.cameraY - pointerCurrentY * 0.28, state.cameraZ);
      camera.lookAt(state.cameraX * 0.18, state.cameraY * 0.18, 0);
      rim.intensity = 48 * state.light;
      fill.intensity = 18 * (0.5 + state.light * 0.5);
      renderer.render(scene, camera);
      if (!reducedMotion.matches) requestFrame();
    }

    function requestFrame() {
      if (!raf && !document.hidden) raf = window.requestAnimationFrame(render);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
      } else requestFrame();
    });
    window.addEventListener('resize', resize, { passive: true });
    mobile.addEventListener('change', () => {
      resize();
      scrollTimeline?.scrollTrigger?.kill();
      scrollTimeline?.kill();
      scrollTimeline = null;
      createScrollTimeline();
    });
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        scrollTimeline?.scrollTrigger?.kill();
        scrollTimeline?.kill();
        scrollTimeline = null;
        if (nativeScrollUpdate) {
          window.removeEventListener('scroll', nativeScrollUpdate);
          nativeScrollUpdate = null;
        }
        const { id, ...rest } = waypoints[0];
        Object.assign(desired, rest);
      } else createScrollTimeline();
      if (!reducedMotion.matches) requestFrame();
    });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pagehide', () => {
      if (raf) window.cancelAnimationFrame(raf);
      scrollTimeline?.scrollTrigger?.kill();
      scrollTimeline?.kill();
      if (nativeScrollUpdate) window.removeEventListener('scroll', nativeScrollUpdate);
      dracoLoader.dispose();
      sculpture.traverse((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) {
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    }, { once: true });
  }

  startScene();
}
