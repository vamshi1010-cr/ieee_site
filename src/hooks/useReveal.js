import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { reducedMotion } from "../world/scroller";

gsap.registerPlugin(SplitText);

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/* Brings in a heading letter by letter, or a paragraph as a whole, when it first appears.
   The browser runs the animation itself, so it stays smooth while the page is busy. */
export function useReveal(by = "chars") {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return undefined;
    let split;
    let running = [];
    const finish = () => {
      running.forEach((animation) => animation.cancel());
      running = [];
      split?.revert();
      split = null;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const letters = by === "chars";
        if (letters) split = SplitText.create(el, { type: "words,chars", wordsClass: "word" });
        const from = {
          transform: letters ? "translateY(60px) rotate(10deg)" : "translateY(18px)",
          opacity: 0.1,
        };
        running = (letters ? split.chars : [el]).map((part, i) =>
          part.animate([from, {}], {
            duration: letters ? 1000 : 900,
            delay: i * 16,
            easing: EASE,
            fill: "backwards",
          })
        );
        running[running.length - 1]?.finished.then(finish, () => {});
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      finish();
    };
  }, [by]);
  return ref;
}
