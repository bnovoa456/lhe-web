export default function DemoCard({ item, onPreview }) {
  return (
    <article className={`lhe-demo-card lhe-demo-card--${item.image}`}>
      <button className="lhe-demo-card__surface" onClick={onPreview} aria-label={`Vista previa de ${item.name}`}>
        <div className="lhe-demo-card__visual" aria-hidden="true">
          <span className={`lhe-demo-card__object lhe-demo-card__object--${item.image}`}><i /></span>
          <span className="lhe-demo-card__index">{item.number} / 04</span>
          <span className="lhe-demo-card__view">PREVIEW ↗</span>
        </div>
        <div className="lhe-demo-card__copy">
          <span className="lhe-kicker">{item.category}</span>
          <h2>{item.title}</h2>
          <p>{item.name}</p>
        </div>
      </button>
      <a className="lhe-text-button" href={item.href}>Abrir experiencia completa <span>↗</span></a>
    </article>
  );
}
