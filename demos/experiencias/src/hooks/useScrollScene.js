import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Keep scroll progress in a ref so R3F can update the scene without React renders. */
export function useScrollScene(rootRef, progressRef, reducedMotion) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    progressRef.current = 0;
    if (reducedMotion) {
      ScrollTrigger.refresh();
      return undefined;
    }

    const context = gsap.context(() => {
      const playhead = { value: 0 };
      gsap.to(playhead, {
        value: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 1.1,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => { progressRef.current = trigger.progress; }
        }
      });
    }, root);

    requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      context.revert();
      progressRef.current = 0;
    };
  }, [rootRef, progressRef, reducedMotion]);
}
