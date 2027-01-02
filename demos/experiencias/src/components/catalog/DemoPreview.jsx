import { useEffect } from "react";

export default function DemoPreview({ item, onClose, onOpen }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="lhe-preview-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section className="lhe-preview" role="dialog" aria-modal="true" aria-labelledby="lhe-preview-title">
        <button className="lhe-preview__close" onClick={onClose} aria-label="Cerrar vista previa">×</button>
        <div className={`lhe-preview__art lhe-preview__art--${item.image}`} aria-hidden="true"><span className={`lhe-preview__object lhe-preview__object--${item.image}`}><i /></span></div>
        <div className="lhe-preview__body">
          <span className="lhe-kicker">{item.category} / PROYECTO CONCEPTUAL</span>
          <h2 id="lhe-preview-title">{item.title}</h2>
          <p>{item.description}</p>
          <button className="lhe-primary-button" onClick={onOpen}>Abrir demo completa ↗</button>
        </div>
      </section>
    </div>
  );
}
