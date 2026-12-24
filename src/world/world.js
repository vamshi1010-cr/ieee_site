import gsap from "gsap";
import { STOPS, HOME_STOPS, stopOf } from "./stops";
import { scroller, reducedMotion } from "./scroller";
import { sound } from "./sound";

/* The controller behind the 3D background. Pages say where the world should be:
   the home page follows the scroll, every other page rests on one stop. The world then
   works out the morph, page colour, giant background word and object placement.
   three.js is loaded separately, so text appears first and still works without WebGL. */

const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smooth = (from, to, v) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};
const isPhone = () => window.innerWidth < 861;
const parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const COLOURS = STOPS.map((s) => parse(s.bg));
const MORPH_SECONDS = 1.25;
/* How much of the 3D world fits in one screen height, at the depth the objects stand. */
const SCREEN_HEIGHT = 2 * 7 * Math.tan((19 * Math.PI) / 180);

/* [x, y, scale] of each object, on wide screens and on phones. */
const WIDE = {
  globe: [2.1, -0.05, 1],
  logo: [1.95, -0.05, 1.18],
  field: [0, -0.5, 1],
  trophy: [2.2, 0.55, 0.82],
  plane: [2.1, 1.35, 0.6],
  404: [0, 1.12, 0.72],
  default: [1.72, -0.08, 1.02],
};
const PHONE = {
  globe: [0.2, -1.72, 0.6],
  logo: [0, 1.02, 0.56],
  field: [0, -0.4, 1],
  trophy: [0, -0.68, 0.46],
  plane: [0.72, 1.62, 0.27],
  404: [0, 1.05, 0.4],
  default: [0, 0.98, 0.58],
};
const placeOf = (stop) => {
  /* Some objects have a special spot on the home page. In the menu, and for the trophy on event
     pages, they stand where every other object does. */
  const { key: name } = STOPS[stop];
  const plain =
    (preview !== null && name !== "field") || (name === "trophy" && route.mode === "fixed");
  const key = plain ? "default" : name;
  if (isPhone()) return PHONE[key] ?? PHONE.default;
  const spread = clamp(window.innerWidth / window.innerHeight / 1.6, 0.62, 1.15);
  const [x, y, scale] = WIDE[key] ?? WIDE.default;
  return [x * spread, y, scale * clamp(spread, 0.8, 1)];
};

const mouse = { x: 0, y: 0, active: false, moved: false };
const spin = { x: 0, y: 0, vx: 0, vy: 0 };
const frameListeners = new Set();
let route = { mode: "fixed", stop: 0 };
let preview = null;
let idle = 0;
let position = 0;
let morph = null;
let current = -1;
let velocity = 0;
let place = null;
let renderer = null;
let words = [];
let press = null;
let raf = 0;
let last = 0;
let lastTarget = null;
let lastBg = "";
let background = null;
let nav = null;
let ticks = 0;
let covered = false;
let resting = -3;
let owed = 0;

/* True while an opaque part of the page fills the screen, so the 3D behind it cannot be seen. */
const isCovered = () =>
  [...document.querySelectorAll("[data-cover]")].some((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return top < -60 && bottom > window.innerHeight;
  });

function advance(dt, still) {
  const following = route.mode === "scroll" && preview === null;
  let target = preview ?? (following ? route.getPosition() : route.stop);
  /* When scrolling pauses halfway between two objects, settle on the nearer one. */
  idle = Math.abs(scroller.velocity()) < 0.4 && target === lastTarget ? idle + dt : 0;
  lastTarget = target;
  if (following && idle > 0.18) target = Math.round(target);
  if (morph) {
    /* If the visitor already wants something else, finish this change quickly. */
    const rush = Math.abs(target - morph.to) > 0.6 ? 3 : 1;
    const seconds = preview === null ? MORPH_SECONDS : 0.85;
    morph.t = Math.min(1, morph.t + (dt * rush) / seconds);
    if (morph.t < 1) return;
    position = morph.to;
    morph = null;
  }
  /* Far jumps (a link, a new page) morph directly instead of flicking through every stop. */
  if (Math.abs(target - position) > 1.6 || (!following && position !== target)) {
    const from = Math.round(position);
    const to = Math.round(target);
    position = to;
    if (from !== to && !still) morph = { from, to, t: 0 };
  } else if (still) position = Math.round(target);
  else {
    position += (target - position) * (1 - Math.exp(-dt * (idle > 0.18 ? 4 : 9)));
    if (Math.abs(target - position) < 0.0005) position = target;
  }
}

function paint(a, b, f, ease) {
  const rgb = COLOURS[a].map((c, i) => Math.round(c + (COLOURS[b][i] - c) * ease));
  const bg = `rgb(${rgb.join(",")})`;
  if (bg !== lastBg) {
    lastBg = bg;
    const light = (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255 > 0.52;
    /* Set only where it is needed. On the root element it would restyle the whole page. */
    background.style.backgroundColor = bg;
    background.style.color = light ? "#00000012" : "#ffffff17";
    nav ??= document.querySelector(".nav");
    nav?.style.setProperty("--bg", bg);
  }
  words.forEach((word, i) => {
    /* Words only sweep past during a change, so nothing sits behind the text at rest. */
    const offset = f === 0 ? null : i === a ? -f : i === b ? 1 - f : null;
    word.style.visibility = offset === null ? "hidden" : "visible";
    if (offset === null) return;
    word.style.opacity = Math.min(1, 6 * f * (1 - f));
    word.style.transform = `translate(-50%,-50%) translate(${offset * 30}vw,${offset * 112}vh) rotate(${offset * 14}deg)`;
  });
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const still = reducedMotion();
  scroller.raf(now, dt);
  velocity += (scroller.velocity() - velocity) * 0.12;
  advance(dt, still);

  const a = morph ? morph.from : Math.floor(position);
  const b = morph ? morph.to : Math.min(STOPS.length - 1, a + 1);
  const raw = morph ? morph.t : position - a;
  const ease = smooth(0.3, 0.7, raw);
  const nearest = morph ? morph.to : Math.round(position);
  if (nearest !== current) {
    current = nearest;
    sound.note(current);
    document.documentElement.dataset.tone = STOPS[current].tone;
    document.documentElement.dataset.stop = STOPS[current].key;
    document.body.style.backgroundColor = STOPS[current].bg;
  }
  paint(a, b, raw, ease);

  frameListeners.forEach((listener) => listener({ velocity, dt }));

  if (!renderer) return;
  if (ticks++ % 10 === 0) covered = preview === null && isCovered();
  if (covered) return;
  renderer.pace(dt);
  /* When nothing is going on, every second frame is plenty for the slow sway. */
  const busy = morph || press || mouse.moved || raw > 0 || Math.abs(velocity) > 0.05;
  mouse.moved = false;
  resting = busy ? 0 : resting + dt;
  owed += dt;
  if (resting > 1.5 && ticks % 2) return;
  const step = Math.min(0.05, owed);
  owed = 0;
  const [pa, pb] = [placeOf(a), placeOf(b)];
  const goal = pa.map((v, i) => v + (pb[i] - v) * ease);
  /* Past the last stop the object leaves with the page, so it never covers the links there. */
  if (route.mode === "scroll" && preview === null) goal[1] += route.getOverrun() * SCREEN_HEIGHT;
  const glide = still ? 1 : 1 - Math.exp(-step * 12);
  place = place ? place.map((v, i) => v + (goal[i] - v) * glide) : goal;
  spin.x += spin.vx;
  spin.y += spin.vy;
  spin.vx *= 0.93;
  spin.vy *= 0.95;
  if (!press) {
    spin.x *= 0.97;
    if (current !== 0) spin.y *= 0.985;
  }
  renderer.render({
    a,
    b,
    f: smooth(0.12, 0.88, raw),
    ease,
    place,
    spin,
    mouse,
    velocity: clamp(velocity * 0.012, -1.2, 1.2),
    dt: still ? 0 : step,
  });
}

function onPointerMove(e) {
  mouse.active = e.pointerType === "mouse";
  if (!mouse.active) return;
  mouse.moved = true;
  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = 1 - (e.clientY / window.innerHeight) * 2;
  if (press) {
    spin.vy += e.movementX * 0.0011;
    spin.vx += e.movementY * 0.0007;
  }
}
const onPointerDown = (e) => {
  const busy = e.target.closest?.(
    "a,button,input,textarea,select,label,figure,[role=option],.lightbox,.sheet,.ev"
  );
  press = busy ? null : { x: e.clientX, y: e.clientY };
};
const onPointerUp = (e) => {
  if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 6) world.burst();
  press = null;
};
const onPointerCancel = () => (press = null);
const onPointerLeave = () => (mouse.active = false);
const onResize = () => renderer?.resize();

/* Typing "ieee" anywhere plays a small celebration. */
let typed = "";
const onKeyDown = (e) => {
  if (e.target.matches?.("input,textarea,select") || e.key.length !== 1) return;
  typed = (typed + e.key).slice(-4).toLowerCase();
  if (typed === "ieee") world.celebrate();
};

const LISTENERS = [
  [window, "pointermove", onPointerMove],
  [window, "pointerdown", onPointerDown],
  [window, "pointerup", onPointerUp],
  [window, "pointercancel", onPointerCancel],
  [document.documentElement, "pointerleave", onPointerLeave],
  [window, "resize", onResize],
  [window, "keydown", onKeyDown],
];

export const world = {
  mount(canvas, wordElements) {
    let cancelled = false;
    words = wordElements;
    background = canvas.parentElement;
    scroller.start();
    LISTENERS.forEach(([target, type, fn]) => target.addEventListener(type, fn));
    last = performance.now();
    raf = requestAnimationFrame(frame);
    import("./renderer")
      .then(({ createRenderer }) => {
        if (cancelled) return;
        renderer = createRenderer(canvas);
        renderer.resize();
        if (!reducedMotion())
          gsap.to(renderer.uniforms.intro, { value: 0, duration: 2.6, ease: "expo.out" });
        /* Build the remaining shapes between frames so the first scroll never stutters. */
        const warm = (i) => {
          if (cancelled || i >= HOME_STOPS) return;
          renderer.prepare(i);
          setTimeout(() => warm(i + 1), 40);
        };
        setTimeout(() => warm(0), 1200);
      })
      .catch((error) => console.warn("3D background unavailable:", error.message));

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      LISTENERS.forEach(([target, type, fn]) => target.removeEventListener(type, fn));
      renderer?.dispose();
      renderer = null;
      scroller.destroy();
    };
  },
  followScroll(getPosition, getOverrun) {
    route = { mode: "scroll", getPosition, getOverrun };
    preview = null;
  },
  restAt(stop) {
    route = { mode: "fixed", stop: typeof stop === "string" ? stopOf(stop) : stop };
    preview = null;
  },
  /* The menu shows a destination's object before you go there. null returns to the page's own. */
  preview(stop) {
    preview = stop;
  },
  currentStop: () => current,
  onFrame(listener) {
    frameListeners.add(listener);
    return () => frameListeners.delete(listener);
  },
  burst() {
    if (!renderer || reducedMotion()) return;
    const { b } = renderer.uniforms;
    gsap
      .timeline({ overwrite: true })
      .to(b, { value: 1, duration: 0.22, ease: "power3.out" })
      .to(b, { value: 0, duration: 1.5, ease: "elastic.out(1,.55)" });
    sound.note(current, true);
  },
  celebrate() {
    [0, 420, 840, 1260].forEach((delay) => setTimeout(() => world.burst(), delay));
  },
};
