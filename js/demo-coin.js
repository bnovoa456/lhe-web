const coinCanvases = document.querySelectorAll('[data-yoko-coin]');

coinCanvases.forEach((canvas) => {
  const section = canvas.closest('.yoko-demo-seal');
  let renderer = null;
  let scene = null;
  let camera = null;
  let coin = null;
  let frame = 0;
  let visible = false;
  let pointerX = 0;
  let pointerY = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function resize() {
    if (!renderer || !camera || !section) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function animate(time) {
    if (!renderer || !scene || !camera || !coin || !visible) return;
    if (!reducedMotion.matches) {
      coin.rotation.y += .001;
      coin.rotation.x += (pointerY * .12 - coin.rotation.x) * .035;
      coin.rotation.z += (pointerX * .08 - coin.rotation.z) * .035;
    }
    renderer.render(scene, camera);
    frame = requestAnimationFrame(animate);
  }

  async function loadCoin() {
    try {
      const [THREE, { GLTFLoader }] = await Promise.all([
        import('https://esm.sh/three@0.170.0'),
        import('https://esm.sh/three@0.170.0/examples/jsm/loaders/GLTFLoader.js')
      ]);

      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(34, 1, .1, 80);
      camera.position.set(0, 0, 5.8);
      camera.lookAt(0, 0, 0);
      scene.add(new THREE.HemisphereLight(0xffe7bd, 0x18130b, 1.8));
      const key = new THREE.DirectionalLight(0xfff1d2, 4);
      key.position.set(-3, 4, 5);
      scene.add(key);
      const gold = new THREE.DirectionalLight(0xffb744, 4.2);
      gold.position.set(3, 1.5, 4);
      scene.add(gold);
      const rim = new THREE.PointLight(0x5274d8, 24, 10, 2);
      rim.position.set(2, -2, -2);
      scene.add(rim);

      const sculpture = new THREE.Group();
      scene.add(sculpture);
      const modelUrl = new URL('../public/models/gold_dragon_coin_001_rag.glb', import.meta.url).href;
      const gltf = await new GLTFLoader().loadAsync(modelUrl);
      const model = gltf.scene;
      model.rotation.x = -.08;
      model.rotation.y = Math.PI + .16;
      const bounds = new THREE.Box3().setFromObject(model);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = 3 / (Math.max(size.x, size.y, size.z) || 1);
      model.scale.setScalar(scale);
      model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
      model.traverse((item) => {
        if (!item.isMesh) return;
        const materials = Array.isArray(item.material) ? item.material : [item.material];
        materials.forEach((material) => {
          if ('metalness' in material) material.metalness = Math.min(material.metalness, .48);
          if ('roughness' in material) material.roughness = Math.min(Math.max(material.roughness, .32), .5);
          material.color.set(0xffd18a);
          material.needsUpdate = true;
        });
      });
      sculpture.add(model);
      coin = sculpture;
      resize();
      if ('ResizeObserver' in window) {
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
      }
      window.addEventListener('resize', resize, { passive: true });
      if (visible) frame = requestAnimationFrame(animate);
    } catch (error) {
      console.error('No se pudo cargar public/models/gold_dragon_coin_001_rag.glb.', error);
      renderer?.dispose();
      renderer = null;
      section?.classList.add('yoko-demo-seal--fallback');
    }
  }

  section?.addEventListener('pointermove', (event) => {
    const bounds = section.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * 2;
    pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * 2;
  });
  section?.addEventListener('pointerleave', () => {
    pointerX = 0;
    pointerY = 0;
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible && !coin && !renderer) loadCoin();
      if (visible && coin && !frame) frame = requestAnimationFrame(animate);
      if (!visible && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }, { rootMargin: '150px 0px' });
    observer.observe(section || canvas);
  } else {
    visible = true;
    loadCoin();
  }
});
