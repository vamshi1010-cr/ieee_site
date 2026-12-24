import Lenis from "lenis";

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Smooth scrolling, or the browser's own when the visitor prefers less motion. */
let lenis = null;
let lastY = 0;
let speed = 0;

export const scroller = {
  start() {
    if (!lenis && !reducedMotion()) lenis = new Lenis({ lerp: 0.09, autoResize: true });
  },
  destroy() {
    lenis?.destroy();
    lenis = null;
  },
  raf(now, dt) {
    lenis?.raf(now);
    /* Measured from the page itself, so it is right for wheels, keys, scrollbars and jumps alike,
       and is always zero once the page stands still. In pixels per 60th of a second. */
    const moved = window.scrollY - lastY;
    lastY = window.scrollY;
    speed = Math.abs(moved) > window.innerHeight ? 0 : moved / Math.max(1, dt * 60);
  },
  velocity: () => speed,
  /* Opening a dialog must not leave the page scrolling behind it. */
  lock: () => lenis?.stop(),
  unlock: () => lenis?.start(),
  to(target, immediate = false, duration = 1.8) {
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(target, { immediate, force: true, duration });
    } else if (typeof target === "number") window.scrollTo(0, target);
    else target.scrollIntoView();
  },
};
