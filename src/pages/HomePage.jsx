import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { SOCIETIES } from "../data/societies";
import { JOIN_URL } from "../data/site";
import { world } from "../world/world";
import { useReveal } from "../hooks/useReveal";
import { useTitle } from "../hooks/useTitle";
import EventList from "../components/EventList";
import Footer from "../components/Footer";
import Rail from "../components/Rail";
import Team from "../components/Team";

const TEAM = SOCIETIES.length + 2;

function Hero() {
  const heading = useReveal();
  return (
    <section className="hero" data-stop="0">
      <h1 ref={heading}>
        Advancing
        <br />
        Technology
        <br />
        for Humanity.
      </h1>
      <p>
        The IEEE CBIT Student Branch connects engineers, innovators, and leaders at Chaitanya
        Bharathi Institute of Technology — through technical events, workshops, and eleven active
        technical societies.
      </p>
      <div className="actions">
        <Link to="/#societies" className="btn">
          Explore Societies
        </Link>
        <a href={JOIN_URL} target="_blank" rel="noreferrer" className="btn btn--line">
          Join IEEE
        </a>
      </div>
      <p className="hero__official">
        <b>IEEE Student Branch · CBIT Hyderabad</b>
        <br />
        Official student branch of the Institute of Electrical and Electronics Engineers (IEEE) —
        the world's largest technical professional organisation.
      </p>
      <p className="hero__tip">Scroll to travel. Click to burst. Drag to spin.</p>
    </section>
  );
}

function About() {
  const heading = useReveal();
  const first = useReveal("words");
  const second = useReveal("words");
  return (
    <section className="about" id="about" data-stop="1">
      <h2 ref={heading}>What is IEEE CBIT?</h2>
      <p ref={first}>
        The IEEE CBIT Student Branch at Chaitanya Bharathi Institute of Technology is a pioneering
        student branch affiliated with IEEE — the world's largest technical professional
        organisation. We provide a platform for students to engage with cutting-edge technology,
        conduct events, seminars, and webinars, and network with industry professionals.
      </p>
      <p ref={second}>
        The branch hosts flagship events like Robovanza, Masterclasses, and Membership Drives every
        year. IEEE CBIT comprises eleven specialised societies, each focused on specific areas of
        engineering and technology — giving every student a community that matches their interests.
      </p>
    </section>
  );
}

function SocietyScene({ society, stop }) {
  const heading = useReveal();
  return (
    <section
      className="scene"
      id={society.slug}
      data-stop={stop}
      style={{ "--c": society.color, "--t": society.ink }}
    >
      <div className="scene__stick">
        <h3 ref={heading}>{society.name}</h3>
        <p>{society.tagline}</p>
        <Link
          to={`/${society.slug}`}
          className="btn"
          aria-label={`Learn more about ${society.name}`}
        >
          Learn more
        </Link>
      </div>
    </section>
  );
}

export default function HomePage() {
  useTitle();
  const page = useRef(null);
  const [current, setCurrent] = useState(null);
  const eventsHeading = useReveal();

  /* Each section adds one step to the journey as it enters the screen. */
  useEffect(() => {
    let tops = [];
    const measure = () => {
      tops = [...page.current.querySelectorAll("[data-stop]")].map(
        (el) => el.getBoundingClientRect().top + window.scrollY
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(page.current);
    window.addEventListener("resize", measure);

    const position = () => {
      const height = window.innerHeight;
      return tops.reduce((sum, top, i) => {
        if (i === 0) return 0;
        return sum + Math.min(1, Math.max(0, (window.scrollY + height - top) / height));
      }, 0);
    };
    world.followScroll(position);
    const stop = world.onFrame(() => {
      const i = Math.round(position()) - 2;
      setCurrent(SOCIETIES[i]?.abbr ?? null);
    });
    return () => {
      stop();
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div ref={page} className="home">
      <Hero />
      <About />
      <div id="societies">
        <h2 className="sr-only">Societies</h2>
        <p className="sr-only">
          Eleven technical societies covering every domain of engineering — find your community.
        </p>
        {SOCIETIES.map((society, i) => (
          <SocietyScene key={society.slug} society={society} stop={i + 2} />
        ))}
      </div>
      <Team stop={TEAM} />
      <section className="happenings" id="events" data-stop={TEAM + 1}>
        <div className="happenings__intro">
          <h2 ref={eventsHeading}>Events</h2>
          <p>
            Workshops, competitions, and seminars — there's always something happening at IEEE CBIT.
          </p>
        </div>
        <EventList />
      </section>
      <Footer stop={TEAM + 2} />
      <Rail current={current} />
    </div>
  );
}
