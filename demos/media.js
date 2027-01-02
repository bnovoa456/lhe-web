// Agrega una galería con las fotos del manifest. Sin fotos, no cambia la página.
(async () => {
  const category = document.currentScript.dataset.category;
  try {
    const response = await fetch('../../public/demo-media/manifest.json');
    const images = (await response.json()).images.filter((i) => i.category === category);
    if (!images.length) return;
    const section = document.createElement('section');
    section.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;padding:32px 5%';
    for (const image of images) {
      const figure = document.createElement('figure');
      figure.style.margin = '0';
      const img = Object.assign(new Image(), { src: '../../' + image.path, alt: image.alt, loading: 'lazy' });
      img.style.cssText = 'width:100%;aspect-ratio:4/3;object-fit:cover';
      const credit = Object.assign(document.createElement('a'), { href: image.source, textContent: `Foto: ${image.author}`, target: '_blank', rel: 'noopener' });
      credit.style.cssText = 'font-size:12px;color:inherit';
      figure.append(img, credit);
      section.append(figure);
    }
    const footer = document.querySelector('footer');
    footer ? footer.before(section) : document.body.append(section);
  } catch (error) {
    console.warn('No se pudo cargar la galería', error);
  }
})();
