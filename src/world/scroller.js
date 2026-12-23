import Lenis from "lenis";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Smooth scrolling, or the browser's own when the visitor prefers less motion. */
let lenis = null;

export const scroller = {
  start() {
    if (!lenis && !reducedMotion()) lenis = new Lenis({ lerp: 0.09, autoResize: true });
  },
  destroy() {
    lenis?.destroy();
    lenis = null;
  },
  raf: (now) => lenis?.raf(now),
  velocity: () => lenis?.velocity ?? 0,
  /* Opening a dialog must not leave the page scrolling behind it. */
  lock: () => lenis?.stop(),
  unlock: () => lenis?.start(),
  to(target, immediate = false) {
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(target, { immediate, force: true, duration: 1.8 });
    } else if (typeof target === "number") window.scrollTo(0, target);
    else target.scrollIntoView();
  },
};
