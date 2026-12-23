import { useState } from "react";
import { Link } from "react-router-dom";
import { world } from "../world/world";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";

/* A 3 x 2 circuit board. Wires repeat every half turn, corners every full turn. */
const WIRE = "M0 50H100";
const CORNER = "M0 50H50V100";
const TILES = [
  { path: WIRE, start: 90, solved: (turn) => turn % 180 === 0 },
  { path: CORNER, start: 180, solved: (turn) => turn % 360 === 0 },
  null,
  null,
  { path: CORNER, start: 90, solved: (turn) => turn % 360 === 180 },
  { path: WIRE, start: 90, solved: (turn) => turn % 180 === 0 },
];

export default function NotFoundPage() {
  useTitle("Page not found");
  useRestAt("404");
  const [turns, setTurns] = useState(TILES.map((tile) => tile?.start ?? 0));
  const works = TILES.every((tile, i) => !tile || tile.solved(turns[i]));

  const rotate = (i) => {
    const next = turns.map((turn, j) => (i === j ? turn + 90 : turn));
    setTurns(next);
    if (TILES.every((tile, j) => !tile || tile.solved(next[j]))) world.celebrate();
  };

  return (
    <div className="lost">
      <h1>Looks like this page doesn't exist.</h1>
      <p>
        The page you're looking for may have been moved, renamed, or doesn't exist. Head back to the
        homepage and explore from there.
      </p>
      <div className={`board${works ? " is-live" : ""}`}>
        <div className="board__tiles">
          {TILES.map((tile, i) =>
            tile ? (
              <button
                key={i}
                onClick={() => rotate(i)}
                disabled={works}
                aria-label={`Turn piece ${i + 1}`}
              >
                <svg
                  viewBox="0 0 100 100"
                  style={{ transform: `rotate(${turns[i]}deg)` }}
                  aria-hidden="true"
                >
                  <path d={tile.path} />
                </svg>
              </button>
            ) : (
              <span key={i} />
            )
          )}
        </div>
        <p role="status">
          {works
            ? "Connection restored. Nicely wired!"
            : "The circuit is broken. Turn the pieces to fix it."}
        </p>
      </div>
      <div className="actions">
        <Link to="/" className="btn">
          Back to Home
        </Link>
        <Link to="/#societies" className="btn btn--line">
          Explore Societies
        </Link>
      </div>
    </div>
  );
}
