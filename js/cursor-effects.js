const finePointer = window.matchMedia('(pointer: fine) and (hover: hover)');
const cursor = document.createElement('div');
cursor.className = 'yoko-cursor';
cursor.setAttribute('aria-hidden', 'true');

if (finePointer.matches) {
  document.documentElement.classList.add('yoko-custom-cursor');
  document.body.append(cursor);

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    cursor.style.setProperty('--cursor-x', `${event.clientX}px`);
    cursor.style.setProperty('--cursor-y', `${event.clientY}px`);
    cursor.classList.add('is-visible');
  }, { passive: true });

  document.addEventListener('pointerover', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    cursor.classList.toggle('is-link', Boolean(target?.closest('a,button,input,select,textarea,[role="button"],[tabindex]:not([tabindex="-1"])')));
  });

  document.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerout', (event) => {
    if (!event.relatedTarget) cursor.classList.remove('is-visible');
  });
  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));
}

document.addEventListener('pointerdown', (event) => {
  if (event.button !== 0) return;
  const ripple = document.createElement('span');
  ripple.className = 'yoko-water-ripple';
  ripple.setAttribute('aria-hidden', 'true');
  ripple.style.left = `${event.clientX}px`;
  ripple.style.top = `${event.clientY}px`;
  document.body.append(ripple);
  ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  window.setTimeout(() => ripple.remove(), 1000);
});
