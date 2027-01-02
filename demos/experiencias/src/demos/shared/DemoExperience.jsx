import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "../../hooks/useReducedMotion.js";
import StorySection from "../../components/storytelling/StorySection.jsx";
import ModelScene from "../../components/three/ModelScene.jsx";
import { useScrollScene } from "../../hooks/useScrollScene.js";

gsap.registerPlugin(ScrollTrigger);

export default function DemoExperience({ config, onBack }) {
  const rootRef = useRef(null);
  const progressRef = useRef(0);
  const progressBarRef = useRef(null);
  const reduced = useReducedMotion();

  useScrollScene(rootRef, progressRef, reduced);

  useEffect(() => {
    if (reduced) return undefined;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, autoRaf: false });
    const tick = (time) => lenis.raf(time * 1000);
    const updateScrollTrigger = () => ScrollTrigger.update();
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", updateScrollTrigger);

    const context = gsap.context(() => {
      gsap.fromTo(".lhe-story-panel__inner", { autoAlpha: 0.45, y: 28 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.12,
        ease: "power2.out",
        scrollTrigger: { trigger: ".lhe-story", start: "top 78%", end: "bottom 30%", toggleActions: "play none none reverse" }
      });
      if (progressBarRef.current) {
        gsap.fromTo(progressBarRef.current, { scaleX: 0 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: rootRef.current, start: "top top", end: "bottom bottom", scrub: true }
        });
      }
    }, rootRef);

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("resize", refresh, { passive: true });
    requestAnimationFrame(refresh);
    return () => {
      window.removeEventListener("resize", refresh);
      context.revert();
      lenis.off("scroll", updateScrollTrigger);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);

  return (
    <div className={`lhe-experience lhe-experience--${config.id}`} ref={rootRef}>
      <div className="lhe-experience__progress" aria-hidden="true"><span ref={progressBarRef} /></div>
      <div className="lhe-experience__topbar">
        <button className="lhe-text-button" onClick={onBack}>← Volver al catálogo</button>
        <span className="lhe-kicker">{config.brand} / EXPERIENCIA INTERACTIVA</span>
      </div>
      <div className="lhe-experience__stage" aria-hidden="true">
        <ModelScene model={config.model} coin={config.coin} progressRef={progressRef} reducedMotion={reduced} />
      </div>
      <section className="lhe-experience__hero">
        <span className="lhe-kicker">{config.category} / YOKO</span>
        <h1>{config.hero}</h1>
        <p>{config.subhead}</p>
        <span className="lhe-scroll-cue">DESLIZÁ PARA EXPLORAR ↓</span>
      </section>
      <div className="lhe-story">
        {config.sections.map((section, index) => (
          <StorySection key={section.title} index={String(index + 1).padStart(2, "0")} {...section} />
        ))}
      </div>
      <section className="lhe-experience__outro">
        <span className="lhe-kicker">UNA EXPERIENCIA YOKO / {config.brand}</span>
        <h2>{config.outro}</h2>
        <p>{config.cta}</p>
        {config.id === "winery" && <small className="lhe-adult-note">Contenido informativo para mayores de 18 años. Esta demo no vende bebidas.</small>}
        <button className="lhe-primary-button" onClick={onBack}>Volver a explorar ↗</button>
      </section>
    </div>
  );
}
