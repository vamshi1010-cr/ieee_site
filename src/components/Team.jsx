import { useEffect, useRef, useState } from "react";
import { ADVISORS, BOARD_YEAR, EXECUTIVE } from "../data/team";
import { world } from "../world/world";
import { reducedMotion, scroller } from "../world/scroller";
import Portrait from "./Portrait";

const EVERYONE = [...EXECUTIVE, ...ADVISORS];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/* The board as a curved wall of portraits that turns while you scroll through the section. */
export default function Team({ stop }) {
  const section = useRef(null);
  const ring = useRef(null);
  const [active, setActive] = useState(0);
  const [flat] = useState(reducedMotion);

  useEffect(() => {
    if (flat) return undefined;
    const cards = [...ring.current.children];
    const wall = section.current;
    const last = cards.length - 1;
    let top = 0;
    let room = 1;
    let gap = 1;
    let shown = null;
    const measure = () => {
      const box = wall.getBoundingClientRect();
      top = box.top + window.scrollY;
      room = box.height - window.innerHeight;
      gap = cards[0].offsetWidth * (window.innerWidth < 861 ? 0.98 : 1.06);
      shown = null;
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("resize", measure);

    const stopTurning = world.onFrame(({ velocity }) => {
      const y = window.scrollY - top;
      if (y < -window.innerHeight || y > room + window.innerHeight) return;
      const at = clamp(y / room, 0, 1) * last;
      const lean = clamp(velocity * 0.03, -2, 2).toFixed(1);
      if (shown === `${at} ${lean}`) return;
      shown = `${at} ${lean}`;
      cards.forEach((card, i) => {
        const offset = i - at;
        const far = Math.abs(offset);
        const z = Math.max(0, far - 1) * 70 - Math.min(far, 1) * 160;
        card.style.transform = `translateX(${offset * gap}px) translateZ(${z}px) rotateY(${clamp(-offset * 14, -50, 50)}deg) rotateZ(${lean}deg)`;
        card.style.zIndex = 20 - Math.round(far);
      });
      setActive(Math.round(at));
    });

    /* A sideways swipe turns the wall too, by moving the page the matching distance. */
    let swipe = null;
    const perCard = () => room / last;
    const down = (e) => {
      if (e.pointerType === "mouse" || !e.isPrimary) return;
      swipe = { x: e.clientX, y: window.scrollY, lastX: e.clientX, time: e.timeStamp, speed: 0 };
    };
    const move = (e) => {
      if (!swipe || !e.isPrimary) return;
      const moved = e.clientX - swipe.x;
      if (!swipe.on && Math.abs(moved) < 8) return;
      swipe.on = true;
      const elapsed = Math.max(1, e.timeStamp - swipe.time);
      swipe.speed = swipe.speed * 0.6 + ((e.clientX - swipe.lastX) / elapsed) * 0.4;
      swipe.lastX = e.clientX;
      swipe.time = e.timeStamp;
      window.scrollTo(0, clamp(swipe.y - (moved / gap) * perCard(), top, top + room));
    };
    const up = () => {
      if (swipe?.on) {
        /* Carry on a little in the direction of the flick, then stop on a person. */
        const at = (window.scrollY - top) / perCard() - clamp((swipe.speed * 180) / gap, -2, 2);
        scroller.to(top + clamp(Math.round(at), 0, last) * perCard(), false, 0.6);
      }
      swipe = null;
    };
    const cancel = () => (swipe = null);
    const touches = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel };
    Object.entries(touches).forEach(([type, fn]) => wall.addEventListener(type, fn));

    return () => {
      stopTurning();
      observer.disconnect();
      window.removeEventListener("resize", measure);
      Object.entries(touches).forEach(([type, fn]) => wall.removeEventListener(type, fn));
    };
  }, [flat]);

  /* Keyboard users: bring a focused card (for example its LinkedIn link) to the front. */
  const onFocus = (i) => {
    if (flat || !section.current.querySelector(":focus-visible")) return;
    const box = section.current.getBoundingClientRect();
    const room = box.height - window.innerHeight;
    scroller.to(window.scrollY + box.top + (room * i) / (EVERYONE.length - 1), true);
  };

  if (flat)
    return (
      <section className="team team--flat" id="coreteam" data-stop={stop}>
        <h2>Core Committee {BOARD_YEAR}</h2>
        <p>Meet the student leaders driving IEEE CBIT forward this year.</p>
        <div className="people">
          {EXECUTIVE.map((person) => (
            <Portrait key={person.name} person={person} />
          ))}
        </div>
        <h3>Senior Advisors</h3>
        <div className="people">
          {ADVISORS.map((person) => (
            <Portrait key={person.name} person={person} />
          ))}
        </div>
      </section>
    );

  return (
    <section className="team" id="coreteam" data-stop={stop} ref={section}>
      <div className="team__stage">
        <h2>Core Committee {BOARD_YEAR}</h2>
        <p className="team__note">
          Meet the student leaders driving IEEE CBIT forward this year.
          <b>{active >= EXECUTIVE.length ? "Senior Advisors" : "Core Committee"}</b>
        </p>
        <div className="team__ring" ref={ring}>
          {EVERYONE.map((person, i) => (
            <Portrait
              key={person.name}
              person={person}
              className={i === active ? "is-active" : ""}
              onFocus={() => onFocus(i)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
