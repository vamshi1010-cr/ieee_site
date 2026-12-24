import { useState } from "react";
import { Link } from "react-router-dom";
import { useEvent } from "../features/events/useEvent";
import { formatDate, hostSociety, photosOf } from "../features/events/eventUtils";
import { societyStop } from "../world/stops";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";
import Footer from "../components/Footer";
import Lightbox from "../components/Lightbox";
import Status from "../components/Status";

export default function EventPage() {
  const { event, isLoading } = useEvent();
  const society = event && hostSociety(event);
  const title = event?.title.trim();
  useTitle(title);
  useRestAt(society ? societyStop(society) : "trophy");
  const [open, setOpen] = useState(null);

  if (isLoading) return <Status>Loading event...</Status>;
  if (!event)
    return (
      <div className="blank">
        <h1>Event not found</h1>
        <p>The requested event could not be found.</p>
        <Link to="/#events" className="btn">
          See all events
        </Link>
      </div>
    );

  const photos = photosOf(event);
  const facts = [
    ["Date", formatDate(event.date, true)],
    ["Location", event.location],
    ["Conducted By", event.conductedBy],
  ].filter(([, value]) => value);

  return (
    <article style={{ "--c": society?.color ?? "#ffa300", "--t": society?.ink ?? "#0a1c28" }}>
      <header className={`cover cover--event${title.length > 45 ? " cover--long" : ""}`}>
        <h1>{title}</h1>
        <Link to="/#events" className="btn btn--line">
          All events
        </Link>
      </header>
      <div className="sheet" data-cover>
        <dl className="facts">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="story">{event.description}</p>
        <div className={`photos${photos.length === 1 ? " photos--one" : ""}`}>
          {photos.map((src, i) => (
            <button key={src} onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}>
              <img src={src} alt={`${title}, ${i + 1} of ${photos.length}`} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      <Lightbox
        photo={open === null ? null : { src: photos[open], alt: title }}
        onClose={() => setOpen(null)}
        onStep={
          photos.length > 1
            ? (by) => setOpen((i) => (i + by + photos.length) % photos.length)
            : undefined
        }
      />
      <Footer solid />
    </article>
  );
}
