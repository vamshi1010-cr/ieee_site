import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { useEvents } from "../features/events/useEvents";
import { photosOf } from "../features/events/eventUtils";
import { reducedMotion } from "../world/scroller";
import { useReveal } from "../hooks/useReveal";
import { useRestAt } from "../hooks/useRestAt";
import { useTitle } from "../hooks/useTitle";
import Footer from "../components/Footer";
import Lightbox from "../components/Lightbox";
import Status from "../components/Status";

gsap.registerPlugin(Draggable, InertiaPlugin);

const STEP = 24;
const TILTS = [-3, 2, -1.5, 3.5, -2.5, 1, 2.8, -4];

/* Event photos as loose prints. With a mouse you can pick them up and throw them. */
export default function GalleryPage() {
  useTitle("Gallery");
  useRestAt("camera");
  const heading = useReveal();
  const [canThrow] = useState(
    () => window.matchMedia("(hover: hover)").matches && !reducedMotion()
  );
  const table = useRef(null);
  const { isLoading, error, events, refetch } = useEvents();
  const [count, setCount] = useState(STEP);
  const [open, setOpen] = useState(null);

  const photos = useMemo(
    () => (events || []).flatMap((event) => photosOf(event).map((src) => ({ src, event }))),
    [events]
  );
  const shown = photos.slice(0, count);

  useEffect(() => {
    if (!table.current || !canThrow) return undefined;
    const prints = Draggable.create([...table.current.children], {
      type: "x,y",
      inertia: true,
      bounds: table.current,
      edgeResistance: 0.6,
      dragClickables: true,
      onPress() {
        gsap.to(this.target, { scale: 1.06, duration: 0.2 });
      },
      onRelease() {
        gsap.to(this.target, { scale: 1, duration: 0.4 });
      },
    });
    return () => prints.forEach((print) => print.kill());
  }, [shown.length, canThrow]);

  const current = open === null ? null : photos[open];

  return (
    <>
      <header className="cover cover--gallery">
        <h1 ref={heading}>Gallery</h1>
        <p>
          Photos from IEEE CBIT events.{" "}
          {canThrow
            ? "Pick one up and throw it, or click to look closer."
            : "Tap one to look closer."}
        </p>
      </header>
      <div className="sheet sheet--gallery" data-cover>
        {isLoading && <Status>Loading photos...</Status>}
        {error && <Status onRetry={refetch}>We couldn't load the photos.</Status>}
        {!isLoading && !error && photos.length === 0 && <Status>No photos here yet.</Status>}
        <div className="prints" ref={table}>
          {shown.map(({ src, event }, i) => (
            <button
              key={src}
              style={{ rotate: `${TILTS[i % TILTS.length]}deg` }}
              onClick={() => setOpen(i)}
            >
              <img
                src={src}
                alt=""
                loading="lazy"
                draggable="false"
                onError={(e) => (e.currentTarget.parentElement.hidden = true)}
              />
              <span>{event.title.trim()}</span>
            </button>
          ))}
        </div>
        {photos.length > count && (
          <div className="events__more">
            <button className="btn" onClick={() => setCount(count + STEP)}>
              Show more photos
            </button>
          </div>
        )}
      </div>
      <Lightbox
        photo={current && { src: current.src, alt: current.event.title }}
        onClose={() => setOpen(null)}
        onStep={(by) => setOpen((i) => (i + by + photos.length) % photos.length)}
      >
        {current && (
          <Link to={`/events/${current.event.id}`} className="btn btn--line">
            See the event
          </Link>
        )}
      </Lightbox>
      <Footer solid />
    </>
  );
}
