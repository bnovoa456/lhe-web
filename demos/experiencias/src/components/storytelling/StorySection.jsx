export default function StorySection({ index, kicker, title, copy, align = "left" }) {
  return (
    <section className={`lhe-story-panel lhe-story-panel--${align}`}>
      <div className="lhe-story-panel__inner">
        <span className="lhe-kicker">{index} / {kicker}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
    </section>
  );
}
