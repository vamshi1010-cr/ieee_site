import { useEffect, useRef } from "react";
import { STOPS } from "../world/stops";
import { world } from "../world/world";

/* Fixed background: page colour, giant word, then the 3D canvas. Mounted once for the whole site. */
export default function World() {
  const canvas = useRef(null);
  const words = useRef([]);
  useEffect(() => world.mount(canvas.current, words.current), []);
  return (
    <div className="world" aria-hidden="true">
      {STOPS.map((stop, i) => (
        <b
          key={stop.key}
          ref={(el) => (words.current[i] = el)}
          style={{ fontSize: `${Math.min(46, 132 / stop.word.length)}vw` }}
        >
          {stop.word}
        </b>
      ))}
      <canvas ref={canvas} />
    </div>
  );
}
