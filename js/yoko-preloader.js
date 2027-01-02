(() => {
  const preloader = document.querySelector('[data-yoko-preloader]');
  if (!preloader) return;

  const canvas = preloader.querySelector('.yoko-preloader__canvas');
  const progressElement = preloader.querySelector('[data-yoko-progress]');
  const context = canvas?.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const filaments = Array.from({ length: 14 }, (_, index) => ({
    phase: (index / 14) * Math.PI * 2,
    speed: (0.0045 + (index % 4) * 0.0014) * (index % 2 === 0 ? 1 : -1),
    amplitude: 12 + (index % 5) * 6.5,
    frequency: 2 + (index % 3),
    alpha: 0.055 + (index % 3) * 0.025,
    width: 1.4 + (index % 4) * 1.1
  }));
  const particles = Array.from({ length: 180 }, (_, index) => ({
    angle: (index / 180) * Math.PI * 2,
    radiusOffset: ((index * 37) % 29) - 14,
    size: 0.6 + (index % 3) * 0.55,
    alpha: 0.12 + (index % 5) * 0.07,
    drift: ((index % 7) - 3) * 0.0008
  }));
  const pendingAssets = new Set();
  const pendingScenes = new Set();
  const listeners = [];
  let taskCount = 1;
  let completedTasks = 0;
  let targetProgress = 0;
  let progress = 0;
  let time = 0;
  let frame = 0;
  let finishing = false;
  let width = 0;
  let height = 0;
  let centerX = 0;
  let centerY = 0;
  let baseRadius = 0;
  let introVideoTracked = false;
  let resizeObserver;

  function updateProgressText() {
    if (!progressElement) return;
    const value = Math.floor(progress);
    progressElement.textContent = `${value}%`;
    progressElement.setAttribute('aria-valuenow', String(value));
  }

  function drawFilament(filament) {
    const segments = 120;
    context.beginPath();
    for (let index = 0; index <= segments; index += 1) {
      const unit = index / segments;
      const angle = unit * Math.PI * 2 + time * filament.speed;
      const wave = Math.sin(unit * Math.PI * 2 * filament.frequency + filament.phase + time * 0.015) * filament.amplitude
        + Math.cos(unit * Math.PI * 4 - time * 0.01) * (filament.amplitude * 0.45);
      const radius = baseRadius + wave;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();

    const gradient = context.createLinearGradient(
      centerX - baseRadius,
      centerY + baseRadius * 0.6,
      centerX + baseRadius,
      centerY - baseRadius * 0.7
    );
    gradient.addColorStop(0, `rgba(255,255,255,${filament.alpha * 1.6})`);
    gradient.addColorStop(0.35, `rgba(255,255,255,${filament.alpha * 0.55})`);
    gradient.addColorStop(0.72, `rgba(255,255,255,${filament.alpha * 1.2})`);
    gradient.addColorStop(1, `rgba(255,255,255,${filament.alpha * 0.35})`);

    context.strokeStyle = gradient;
    context.lineWidth = filament.width;
    context.shadowColor = 'rgba(255,255,255,.45)';
    context.shadowBlur = 16;
    context.stroke();
  }

  function draw() {
    if (!context || !width || !height) return;
    context.globalCompositeOperation = 'source-over';
    context.fillStyle = 'rgba(0,0,0,.28)';
    context.fillRect(0, 0, width, height);

    const halo = context.createRadialGradient(centerX, centerY, baseRadius * 0.72, centerX, centerY, baseRadius * 1.28);
    halo.addColorStop(0, 'rgba(255,255,255,0)');
    halo.addColorStop(0.75, 'rgba(255,255,255,.06)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = halo;
    context.beginPath();
    context.arc(centerX, centerY, baseRadius * 1.28, 0, Math.PI * 2);
    context.fill();

    context.globalCompositeOperation = 'lighter';
    filaments.forEach(drawFilament);
    context.shadowBlur = 0;
    particles.forEach((particle) => {
      const angle = particle.angle + time * particle.drift;
      const radius = baseRadius + particle.radiusOffset + Math.sin(angle * 3 + time * 0.02) * 8;
      context.fillStyle = `rgba(255,255,255,${particle.alpha})`;
      context.beginPath();
      context.arc(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius, particle.size, 0, Math.PI * 2);
      context.fill();
    });
  }

  function render() {
    frame = 0;
    if (finishing) return;
    if (!reducedMotion.matches) {
      time += 1;
      progress += (targetProgress - progress) * 0.018;
      if (targetProgress - progress < 0.1) progress = targetProgress;
    }
    updateProgressText();
    draw();
    if (!reducedMotion.matches) frame = window.requestAnimationFrame(render);
  }

  function requestRender() {
    if (reducedMotion.matches) {
      progress = targetProgress;
      updateProgressText();
      draw();
    } else if (!frame && !finishing) {
      frame = window.requestAnimationFrame(render);
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    centerX = width / 2;
    centerY = height / 2;
    baseRadius = Math.min(width, height) * 0.3;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw();
  }

  function updateTargetProgress() {
    targetProgress = Math.max(targetProgress, Math.min(92, (completedTasks / taskCount) * 92));
    requestRender();
  }

  function checkReady() {
    if (!pendingAssets.size && !pendingScenes.size) window.finishYokoPreloader();
  }

  function settleTask(id) {
    if (!pendingAssets.delete(id)) return;
    completedTasks += 1;
    updateTargetProgress();
    checkReady();
  }

  function trackAsset(id, isReady, element, events) {
    taskCount += 1;
    if (isReady) {
      completedTasks += 1;
      updateTargetProgress();
      return;
    }

    pendingAssets.add(id);
    const settle = () => settleTask(id);
    events.forEach((eventName) => element.addEventListener(eventName, settle, { once: true }));
    listeners.push(() => events.forEach((eventName) => element.removeEventListener(eventName, settle)));
  }

  function trackIntroVideo(video) {
    if (introVideoTracked) return;
    introVideoTracked = true;
    trackAsset('intro-video', video.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA, video, ['canplay', 'error']);
  }

  function onSceneStart(event) {
    const id = event.detail?.id;
    if (!id || pendingScenes.has(id)) return;
    taskCount += 1;
    pendingScenes.add(id);
    updateTargetProgress();
  }

  function onSceneFinish(event) {
    const id = event.detail?.id;
    if (!id || !pendingScenes.delete(id)) return;
    completedTasks += 1;
    updateTargetProgress();
    checkReady();
  }

  function cleanup() {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    window.clearTimeout(fallbackTimer);
    resizeObserver?.disconnect();
    window.removeEventListener('resize', resizeCanvas);
    listeners.forEach((removeListener) => removeListener());
  }

  function onWindowLoad() {
    settleTask('document');
  }

  function onReducedMotionChange() {
    if (reducedMotion.matches) {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      progress = targetProgress;
      updateProgressText();
      draw();
    } else if (!finishing && !frame) {
      frame = window.requestAnimationFrame(render);
    }
  }

  const fallbackTimer = window.setTimeout(() => {
    if (finishing) return;
    console.warn('La carga inicial de Yoko tardó más de lo esperado; se cerrará el preloader para habilitar el sitio.');
    window.finishYokoPreloader();
  }, 12000);

  window.finishYokoPreloader = function finishYokoPreloader() {
    if (finishing) return;
    finishing = true;
    progress = 100;
    updateProgressText();
    cleanup();
    preloader.classList.add('is-finishing');
    window.setTimeout(() => preloader.classList.add('is-done'), reducedMotion.matches ? 0 : 700);
  };

  window.addEventListener('yoko:scene-start', onSceneStart);
  window.addEventListener('yoko:scene-finish', onSceneFinish);
  reducedMotion.addEventListener('change', onReducedMotionChange);
  window.addEventListener('load', onWindowLoad, { once: true });
  listeners.push(() => window.removeEventListener('load', onWindowLoad));
  listeners.push(() => window.removeEventListener('yoko:scene-start', onSceneStart));
  listeners.push(() => window.removeEventListener('yoko:scene-finish', onSceneFinish));
  listeners.push(() => reducedMotion.removeEventListener('change', onReducedMotionChange));

  if (document.readyState === 'complete') {
    completedTasks += 1;
  } else {
    pendingAssets.add('document');
  }

  Array.from(document.images)
    .filter((image) => image.loading !== 'lazy')
    .forEach((image, index) => trackAsset(`image-${index}`, image.complete, image, ['load', 'error']));

  const video = document.querySelector('#lhe-film');
  if (video) {
    const onVideoLoadStart = () => trackIntroVideo(video);
    video.addEventListener('loadstart', onVideoLoadStart, { once: true });
    listeners.push(() => video.removeEventListener('loadstart', onVideoLoadStart));
    if (video.currentSrc || video.getAttribute('src')) trackIntroVideo(video);
  }

  if (canvas && 'ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(resizeCanvas);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }
  resizeCanvas();
  updateTargetProgress();
  checkReady();
})();
