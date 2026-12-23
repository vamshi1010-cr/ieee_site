import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { useEvents } from "../features/events/useEvents";
import { useDeleteEvent } from "../features/events/useDeleteEvent";
import { useUser } from "../features/authentication/useUser";
import { formatDate, isHostedBy, photosOf, shorten } from "../features/events/eventUtils";
import Status from "./Status";

const FIRST = 4;

function EventRow({ event, index, onPeek, onDelete }) {
  const [open, setOpen] = useState(false);
  const title = event.title.trim();
  const copies = Math.max(1, Math.ceil(36 / title.length));
  const half = Array.from({ length: copies }, (_, i) => <span key={i}>{title}</span>);
  const isLong = shorten(event.description) !== event.description;
  const photo = photosOf(event)[0];

  return (
    <li className="ev">
      <Link
        to={`/events/${event.id}`}
        className="ev__title"
        aria-label={title}
        onPointerEnter={(e) => e.pointerType === "mouse" && onPeek(photo)}
        onPointerLeave={() => onPeek(null)}
      >
        <div
          className="ev__track"
          aria-hidden="true"
          style={{
            animationDuration: `${Math.max(16, title.length * copies * 0.55)}s`,
            animationDirection: index % 2 ? "reverse" : "normal",
          }}
        >
          <div>{half}</div>
          <div>{half}</div>
        </div>
      </Link>
      <div className="ev__info">
        <div className="ev__facts">
          <time dateTime={event.date}>{formatDate(event.date)}</time>
          <span>{event.conductedBy}</span>
        </div>
        <p>
          {open ? event.description : shorten(event.description)}{" "}
          {isLong && (
            <button className="ev__more" onClick={() => setOpen(!open)} aria-expanded={open}>
              {open ? "show less" : "read more"}
            </button>
          )}
        </p>
        <div className="ev__actions">
          <Link to={`/events/${event.id}`} aria-label={`Learn more about ${title}`}>
            Learn more
          </Link>
          {onDelete && <button onClick={() => onDelete(event)}>Delete</button>}
        </div>
      </div>
    </li>
  );
}

/* All events, or only those hosted by `society`. */
export default function EventList({ society }) {
  const { isLoading, error, events, refetch } = useEvents();
  const { isAuthenticated } = useUser();
  const { isDeleting, deleteEvent } = useDeleteEvent();
  const [showAll, setShowAll] = useState(false);
  const [peek, setPeek] = useState(null);
  const peekRef = useRef(null);

  /* The photo that follows the cursor over a title. */
  useEffect(() => {
    if (!peek) return undefined;
    const x = gsap.quickTo(peekRef.current, "x", { duration: 0.6, ease: "power3.out" });
    const y = gsap.quickTo(peekRef.current, "y", { duration: 0.6, ease: "power3.out" });
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, [peek]);

  if (isLoading) return <Status>Loading events…</Status>;
  if (error) return <Status onRetry={refetch}>We couldn't load the events.</Status>;

  const list = society ? events.filter((event) => isHostedBy(event, society)) : events;
  if (list.length === 0) return <Status>No events here yet.</Status>;

  const confirmDelete = (event) => {
    if (!isDeleting && window.confirm(`Delete "${event.title.trim()}"? This can't be undone.`))
      deleteEvent(event.id);
  };

  return (
    <>
      <ul className="events">
        {(showAll ? list : list.slice(0, FIRST)).map((event, i) => (
          <EventRow
            key={event.id}
            event={event}
            index={i}
            onPeek={setPeek}
            onDelete={isAuthenticated ? confirmDelete : undefined}
          />
        ))}
      </ul>
      {list.length > FIRST && (
        <div className="events__more">
          <button className="btn" onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show less" : `View all ${list.length} events`}
          </button>
        </div>
      )}
      <div ref={peekRef} className={`peek${peek ? " is-on" : ""}`} aria-hidden="true">
        {peek && <img src={peek} alt="" />}
      </div>
    </>
  );
}
