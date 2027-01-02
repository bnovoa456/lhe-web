const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.nav-links');
const nav = document.querySelector('.nav');
const footerRow = document.querySelector('.footer-row');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const mobileLayout = window.matchMedia('(max-width: 760px)');

function closeMenu() {
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menú');
  menu?.classList.remove('open');
  document.body.classList.remove('menu-open');
}

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menu?.classList.toggle('open', open);
  document.body.classList.toggle('menu-open', open);
});

menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});
window.matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  document.documentElement.classList.add('js-motion');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
}

const form = document.querySelector('#project-form');
form?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const subject = `Consulta web — ${data.get('negocio') || data.get('nombre')}`;
  const body = [
    `Hola, soy ${data.get('nombre')} y trabajo en ${data.get('negocio')}.`,
    `Necesito ${data.get('tipo')} porque ${data.get('mensaje')}.`,
    `Mi teléfono es ${data.get('whatsapp') || 'No indicado'} y mi email es ${data.get('email')}.`
  ].join('\n');
  const composeUrl = new URL('https://mail.google.com/mail/');
  composeUrl.search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    to: 'yokodesarrolloweb@gmail.com',
    su: subject,
    body
  }).toString();
  const composeWindow = window.open(composeUrl.toString(), '_blank');
  if (composeWindow) composeWindow.opener = null;
  else window.location.assign(composeUrl.toString());
});

const filmTrack = document.querySelector('.film-track');
const filmSection = document.querySelector('#proyectos');
const filmBrowser = document.querySelector('#film-browser');
const filmContent = document.querySelector('.film-content');
const filmLight = document.querySelector('#film-light');
const filmVideo = document.querySelector('#lhe-film');
const filmToggle = document.querySelector('#film-toggle');
const filmToggleLabel = document.querySelector('#film-toggle-label');
const filmProgress = document.querySelector('#film-progress');
const filmProgressFill = document.querySelector('#film-progress-fill');
const filmPercent = document.querySelector('#film-percent');
const filmFinalCta = document.querySelector('#film-final-cta');
const filmWatchNote = document.querySelector('#film-watch-note');
let framePending = false;
let displayedProgress = -1;
let filmFailed = false;
let filmReady = Boolean(filmVideo && filmVideo.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA);
let filmPlaybackStarted = false;
let filmPlaybackCompleted = false;
let filmNeedsGesture = false;
let filmScrollUnlocked = false;
let filmScrollLockTimer = 0;

function setVideoControl(playing) {
  if (!filmToggle || !filmToggleLabel) return;
  filmToggle.disabled = !filmReady;
  filmToggle.setAttribute('aria-label', filmFailed ? 'Video no disponible' : !filmReady ? 'Cargando video' : playing ? 'Pausar video' : filmNeedsGesture ? 'Tocar para reproducir video' : 'Reproducir video');
  filmToggleLabel.textContent = filmFailed ? 'Video no disponible' : !filmReady ? 'Cargando video…' : filmNeedsGesture ? 'Tocar para reproducir' : filmVideo?.ended ? 'Ver de nuevo' : playing ? 'Pausar' : 'Reproducir';
  if (filmWatchNote) filmWatchNote.textContent = filmFailed ? 'No se pudo cargar el video' : !filmReady ? 'Cargando video…' : 'Podés seguir después de 0,5 s';
  const icon = filmToggle.querySelector('[aria-hidden="true"]');
  if (icon) icon.textContent = playing ? 'Ⅱ' : '▶';
}

function loadFilm() {
  if (!filmVideo || filmVideo.src || !filmVideo.dataset.src) return;
  filmVideo.src = filmVideo.dataset.src;
}

function playFilm() {
  if (!filmVideo) return;
  loadFilm();
  filmVideo.muted = true;
  const playback = filmVideo.play();
  if (playback) {
    playback.catch((error) => {
      filmNeedsGesture = error.name === 'NotAllowedError';
      setVideoControl(false);
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        console.error('No se pudo reproducir el video de Yoko.', error);
      }
    });
  }
}

function leaveRequiredPlayback() {
  if (!filmBrowser) return;
  window.clearTimeout(filmScrollLockTimer);
  filmScrollUnlocked = true;
  filmBrowser.classList.remove('is-fullscreen');
  filmContent?.removeAttribute('role');
  filmContent?.removeAttribute('aria-modal');
  filmContent?.removeAttribute('aria-label');
  filmContent?.removeAttribute('tabindex');
  document.body.classList.remove('video-lock');
}

function isFilmSectionVisible() {
  if (!filmSection || !filmBrowser) return false;
  const sectionBounds = filmSection.getBoundingClientRect();
  const videoBounds = filmBrowser.getBoundingClientRect();
  return sectionBounds.top < window.innerHeight
    && sectionBounds.bottom > 0
    && videoBounds.top < window.innerHeight
    && videoBounds.bottom > 0;
}

function startRequiredPlayback() {
  if (filmPlaybackStarted || filmPlaybackCompleted || filmFailed || !isFilmSectionVisible() || !filmBrowser || !filmContent || !filmVideo) return;
  filmPlaybackStarted = true;
  filmScrollUnlocked = false;
  filmBrowser.classList.add('is-fullscreen');
  filmContent.setAttribute('role', 'dialog');
  filmContent.setAttribute('aria-modal', 'true');
  filmContent.setAttribute('aria-label', 'Video de presentación de Yoko');
  filmContent.setAttribute('tabindex', '-1');
  document.body.classList.add('video-lock');
  filmScrollLockTimer = window.setTimeout(() => {
    filmScrollUnlocked = true;
    document.body.classList.remove('video-lock');
  }, 500);
  if (filmToggle && !filmToggle.disabled) filmToggle.focus({ preventScroll: true });
  else filmContent.focus({ preventScroll: true });
  loadFilm();
  if (filmReady) playFilm();
}

function exitFullscreenOnScrollIntent() {
  if (!filmScrollUnlocked || !filmBrowser?.classList.contains('is-fullscreen')) return;
  leaveRequiredPlayback();
}

window.addEventListener('wheel', exitFullscreenOnScrollIntent, { passive: true });
window.addEventListener('touchmove', exitFullscreenOnScrollIntent, { passive: true });
window.addEventListener('keydown', (event) => {
  if (['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
    exitFullscreenOnScrollIntent();
  }
});

filmVideo?.addEventListener('canplay', () => {
  filmReady = true;
  setVideoControl(!filmVideo.paused);
  if (filmPlaybackStarted && filmVideo.paused && !filmNeedsGesture) playFilm();
  if (!filmScrollUnlocked && document.body.classList.contains('video-lock') && filmToggle) filmToggle.focus({ preventScroll: true });
});
filmVideo?.addEventListener('play', () => {
  filmNeedsGesture = false;
  setVideoControl(true);
});
filmVideo?.addEventListener('pause', () => setVideoControl(false));
filmVideo?.addEventListener('ended', () => {
  setVideoControl(false);
  filmPlaybackCompleted = true;
  leaveRequiredPlayback();
  requestScrollUpdate();
});
filmVideo?.addEventListener('error', () => {
  filmReady = false;
  filmFailed = true;
  setVideoControl(false);
  leaveRequiredPlayback();
  requestScrollUpdate();
  console.error('No se pudo cargar public/videos/videoparaanimacion.mp4.', filmVideo.error);
});

filmToggle?.addEventListener('click', () => {
  if (!filmVideo) return;
  if (!filmReady) return;
  if (filmVideo.paused) {
    playFilm();
  } else {
    filmVideo.pause();
  }
});

filmContent?.addEventListener('keydown', (event) => {
  if (!filmBrowser?.classList.contains('is-fullscreen') || event.key !== 'Tab') return;
  const focusable = [...filmContent.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])')]
    .filter((element) => element.getClientRects().length > 0 && !element.inert);
  if (!focusable.length) {
    event.preventDefault();
    filmContent.focus();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && (document.activeElement === first || document.activeElement === filmContent)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === filmContent)) {
    event.preventDefault();
    first.focus();
  }
});

if (filmSection && 'IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        loadFilm();
      } else {
        filmVideo?.pause();
        if (filmBrowser?.classList.contains('is-fullscreen')) leaveRequiredPlayback();
        filmPlaybackStarted = false;
        filmScrollUnlocked = false;
      }
    });
  }, { threshold: 0 });
  sectionObserver.observe(filmSection);
} else if (filmVideo) {
  loadFilm();
}

function updateScrollExperience() {
  framePending = false;
  if (nav) {
    const isScrolled = window.scrollY > 20;
    nav.classList.toggle('is-scrolled', isScrolled);
    if (isScrolled) {
      const mobile = mobileLayout.matches;
      const navHeight = nav.offsetHeight;
      const normalTop = window.innerHeight - navHeight - (mobile ? 9 : 16);
      const footerTop = footerRow?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
      const footerLimit = footerTop - navHeight - 16;
      nav.style.setProperty('--nav-top', `${Math.max(0, Math.min(normalTop, footerLimit))}px`);
    }
  }
  if (!filmTrack || !filmBrowser) return;

  const trackBounds = filmTrack.getBoundingClientRect();
  const travel = filmTrack.offsetHeight - window.innerHeight;
  const progress = travel > 0
    ? Math.min(1, Math.max(0, -trackBounds.top / travel))
    : Math.min(1, Math.max(0, (window.innerHeight - trackBounds.top) / (window.innerHeight + trackBounds.height)));
  const percentage = Math.round(progress * 100);

  if (percentage !== displayedProgress) {
    displayedProgress = percentage;
    if (filmProgressFill) filmProgressFill.style.transform = `scaleX(${progress})`;
    if (filmProgress) filmProgress.setAttribute('aria-valuenow', String(percentage));
    if (filmPercent) filmPercent.textContent = `${String(percentage).padStart(2, '0')}%`;
  }

  if (percentage === 100) startRequiredPlayback();

  const showFinalCta = filmPlaybackCompleted || filmFailed;
  filmFinalCta?.classList.toggle('is-visible', showFinalCta);
  filmFinalCta?.setAttribute('aria-hidden', String(!showFinalCta));
  if (filmFinalCta) filmFinalCta.inert = !showFinalCta;

  if (reduceMotion.matches) {
    filmBrowser.style.removeProperty('transform');
    if (filmLight) filmLight.style.removeProperty('opacity');
    return;
  }

  const scale = mobileLayout.matches ? 0.94 + progress * 0.06 : 0.8 + progress * 0.2;
  const rotateX = (mobileLayout.matches ? 3 : 8) * (1 - progress);
  const rotateY = (mobileLayout.matches ? -4 : -14) * (1 - progress);
  const rotateZ = (mobileLayout.matches ? -0.5 : -2) * (1 - progress);
  const translateY = (1 - progress) * (mobileLayout.matches ? 6 : 20) - progress * 7;
  filmBrowser.style.transform = `perspective(1500px) translateY(${translateY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
  if (filmLight) filmLight.style.opacity = String(0.15 + progress * 0.38);
}

function requestScrollUpdate() {
  if (framePending) return;
  framePending = true;
  window.requestAnimationFrame(updateScrollExperience);
}

function resetFilmForNavigation() {
  filmVideo?.pause();
  leaveRequiredPlayback();
  filmPlaybackStarted = false;
  filmScrollUnlocked = false;
  filmNeedsGesture = false;
}

window.addEventListener('pagehide', resetFilmForNavigation);
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  resetFilmForNavigation();
  requestScrollUpdate();
});

window.addEventListener('scroll', requestScrollUpdate, { passive: true });
window.addEventListener('resize', requestScrollUpdate);
mobileLayout.addEventListener('change', requestScrollUpdate);
reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches && filmVideo && !filmVideo.paused) filmVideo.pause();
  requestScrollUpdate();
});
requestScrollUpdate();
