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
    return world.onFrame(({ velocity }) => {
      const box = section.current.getBoundingClientRect();
      if (box.top > window.innerHeight || box.bottom < 0) return;
      const room = box.height - window.innerHeight;
      const at = clamp(-box.top / room, 0, 1) * (cards.length - 1);
      const width = cards[0].offsetWidth;
      const step = window.innerWidth < 861 ? 0.86 : 0.8;
      cards.forEach((card, i) => {
        const offset = i - at;
        const far = Math.abs(offset);
        const x = offset * width * step + Math.sign(offset) * Math.min(1, far) * width * 0.2;
        const z = Math.max(0, far - 1) * 70 - Math.min(far, 1) * 160;
        card.style.transform = `translateX(${x}px) translateZ(${z}px) rotateY(${clamp(-offset * 24, -68, 68)}deg) rotateZ(${clamp(velocity * 0.05, -4, 4)}deg)`;
        card.style.zIndex = 20 - Math.round(far);
      });
      setActive(Math.round(at));
    });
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
        <h2>Senior Executive Board {BOARD_YEAR}</h2>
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
        <h2>Senior Executive Board {BOARD_YEAR}</h2>
        <p className="team__note">
          Meet the student leaders driving IEEE CBIT forward this year.
          <b>
            {active >= EXECUTIVE.length ? "Senior Advisors" : `Executive Board · ${BOARD_YEAR}`}
          </b>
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
