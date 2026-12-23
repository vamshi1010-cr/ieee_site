import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { reducedMotion } from "../world/scroller";

gsap.registerPlugin(SplitText);

/* Animates a heading letter by letter (or a paragraph word by word) when it first appears. */
export function useReveal(by = "chars") {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let split;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        split = SplitText.create(el, {
          type: by === "chars" ? "words,chars" : "words",
          wordsClass: "word",
        });
        const chars = by === "chars";
        gsap.from(split[by], {
          y: chars ? 60 : 14,
          rotation: chars ? 10 : 0,
          opacity: 0.1,
          duration: chars ? 1 : 0.8,
          stagger: chars ? 0.016 : 0.012,
          ease: "expo.out",
          onComplete: () => split.revert(),
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      if (split) {
        gsap.killTweensOf(split[by]);
        split.revert();
      }
    };
  }, [by]);
  return ref;
}
