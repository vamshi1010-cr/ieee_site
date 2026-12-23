import { Link } from "react-router-dom";
import { SOCIETIES } from "../data/societies";

/* Side ruler for jumping between societies. */
export default function Rail({ current }) {
  return (
    <div className={`rail${current ? " is-on" : ""}`} role="navigation" aria-label="Societies">
      {SOCIETIES.map((s) => (
        <Link
          key={s.slug}
          to={`/#${s.slug}`}
          aria-label={s.name}
          aria-current={current === s.abbr ? "true" : undefined}
        >
          <span>{s.abbr}</span>
        </Link>
      ))}
    </div>
  );
}
