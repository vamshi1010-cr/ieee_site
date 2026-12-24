import { Link } from "react-router-dom";
import { SOCIETIES } from "../data/societies";
import { BOARD_YEAR } from "../data/team";
import { societyStop } from "../world/stops";
import { useReveal } from "../hooks/useReveal";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";
import EventList from "../components/EventList";
import Footer from "../components/Footer";
import Portrait from "../components/Portrait";

export default function SocietyPage({ society }) {
  useTitle(society.name);
  useRestAt(societyStop(society));
  const heading = useReveal();
  const index = SOCIETIES.indexOf(society);
  const next = SOCIETIES[(index + 1) % SOCIETIES.length];
  const previous = SOCIETIES[(index + SOCIETIES.length - 1) % SOCIETIES.length];

  return (
    <article style={{ "--c": society.color, "--t": society.ink }}>
      <header className="cover">
        <h1 ref={heading}>{society.name}</h1>
        <p>IEEE CBIT Student Branch</p>
        <Link to={`/#${society.slug}`} className="btn btn--line">
          All societies
        </Link>
      </header>
      <div className="sheet" data-cover>
        <section className="intro">
          <p>{society.description}</p>
          <img src={society.poster} alt={`${society.name} logo`} loading="lazy" />
        </section>
        <section>
          <h2>Society Heads {BOARD_YEAR}</h2>
          <p className="sub">Meet the dedicated leadership of the {society.name}.</p>
          <div className="people people--heads">
            {society.leadership.map((person) => (
              <Portrait key={person.name} person={person} />
            ))}
          </div>
        </section>
        <section>
          <h2>Junior Executive Board</h2>
          <ul className="names">
            {society.juniorEB.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </section>
        <section className="sheet__events">
          <h2>Events</h2>
          <p className="sub">Past and upcoming events by {society.name}.</p>
          <EventList society={society} />
        </section>
        <nav className="turn" aria-label="More societies">
          <Link
            to={`/${previous.slug}`}
            style={{ background: previous.color, color: previous.ink }}
          >
            <small>Previous</small>
            {previous.name}
          </Link>
          <Link to={`/${next.slug}`} style={{ background: next.color, color: next.ink }}>
            <small>Next</small>
            {next.name}
          </Link>
        </nav>
      </div>
      <Footer solid />
    </article>
  );
}
