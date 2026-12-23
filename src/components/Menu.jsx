import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SOCIETIES } from "../data/societies";
import { JOIN_URL } from "../data/site";
import { societyStop, stopOf } from "../world/stops";
import { scroller } from "../world/scroller";
import { sound } from "../world/sound";
import { world } from "../world/world";

const canHover = () => window.matchMedia("(hover: hover)").matches;

/* Short names open up to the widest letters; long ones stop earlier so they stay on one line. */
const stretchFor = (label) => Math.round(Math.min(125, Math.max(84, 2500 / label.length)));

/* Full-screen menu. The page steps aside and the 3D world shows whatever you point at. */
export default function Menu({ open, onClose, isAuthenticated, onLogout }) {
  const dialog = useRef(null);
  const list = useRef(null);
  const chosen = useRef(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(null);
  const navigate = useNavigate();

  const items = useMemo(() => {
    const go = (to) => () => navigate(to, { state: { instant: true } });
    const page = (label, to, key) => ({ label, stop: stopOf(key), run: go(to) });
    return [
      ...SOCIETIES.map((s) => ({
        label: s.name,
        search: s.abbr,
        stop: societyStop(s),
        society: true,
        run: go(`/${s.slug}`),
      })),
      page("Home", "/", "globe"),
      page("About", "/#about", "logo"),
      page("Senior Executive Board", "/#coreteam", "field"),
      page("Events", "/#events", "trophy"),
      page("Gallery", "/gallery", "camera"),
      page("Contact Us", "/#contact1", "plane"),
      ...(isAuthenticated
        ? [
            page("Add Event", "/add-event", "calendar"),
            { label: "Logout", stop: stopOf("lock"), stay: true, run: () => onLogout() },
          ]
        : [page("Login", "/login", "lock")]),
      {
        label: "Join IEEE",
        stop: stopOf("globe"),
        stay: true,
        run: () => window.open(JOIN_URL, "_blank", "noopener"),
      },
    ];
  }, [navigate, isAuthenticated, onLogout]);

  const text = query.trim().toLowerCase();
  const matches = items.filter((i) => `${i.label} ${i.search ?? ""}`.toLowerCase().includes(text));
  const current = matches.find((item) => item.label === active) ?? matches[0];

  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) {
      chosen.current = false;
      setQuery("");
      setActive(items.find((item) => item.stop === world.currentStop())?.label ?? null);
      el.showModal();
      /* Don't pop up the on-screen keyboard over the list. */
      if (!canHover()) el.querySelector(".menu__close").focus();
      list.current.scrollTop = 0;
      document.documentElement.classList.add("menu-open");
      scroller.lock();
      sound.muffle(true);
    } else if (!open && el.open) el.close();
  }, [open, items]);

  const stop = current?.stop;
  useEffect(() => {
    if (open && stop !== undefined) world.preview(stop);
  }, [open, stop]);

  const choose = (item) => {
    chosen.current = !item.stay;
    item.run();
    dialog.current.close();
  };

  const onClosed = () => {
    document.documentElement.classList.remove("menu-open");
    scroller.unlock();
    sound.muffle(false);
    /* After a choice, hold the object until the new page takes over, so it never flickers back. */
    if (chosen.current) setTimeout(() => world.preview(null), 500);
    else world.preview(null);
    onClose();
  };

  const onKeyDown = (e) => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by || matches.length === 0) return;
    e.preventDefault();
    const next = matches[(matches.indexOf(current) + by + matches.length) % matches.length];
    setActive(next.label);
    document.getElementById(optionId(next))?.scrollIntoView({ block: "nearest" });
  };

  /* Touch screens have no pointer to follow, so the highlight travels with the scroll instead. */
  const onScroll = (e) => {
    if (canHover() || text) return;
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const room = scrollHeight - clientHeight;
    if (room < 8) return;
    const i = Math.round(Math.min(1, Math.max(0, scrollTop / room)) * (matches.length - 1));
    setActive(matches[i].label);
  };

  const optionId = (item) => `menu-${item.label.replace(/\W+/g, "-").toLowerCase()}`;
  const option = (item, i) => (
    <div
      key={item.label}
      id={optionId(item)}
      role="option"
      aria-selected={item === current}
      className="menu__item"
      style={{ "--i": i, "--wide": `${stretchFor(item.label)}%` }}
      onPointerMove={(e) => e.pointerType === "mouse" && setActive(item.label)}
      onClick={() => choose(item)}
    >
      <span>{item.label}</span>
    </div>
  );
  const societies = matches.filter((item) => item.society);
  const pages = matches.filter((item) => !item.society);

  return (
    <dialog
      ref={dialog}
      className="menu"
      aria-label="Menu"
      data-lenis-prevent
      onClose={onClosed}
      onKeyDown={onKeyDown}
    >
      <form
        className="menu__top"
        onSubmit={(e) => {
          e.preventDefault();
          if (current) choose(current);
        }}
      >
        <input
          id="menu-search"
          role="combobox"
          aria-expanded="true"
          aria-controls="menu-list"
          aria-activedescendant={current ? optionId(current) : undefined}
          aria-label="Search societies and pages"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(null);
          }}
          placeholder="Where to?"
          autoComplete="off"
          spellCheck="false"
        />
        <button
          type="button"
          className="btn btn--line menu__close"
          onClick={() => dialog.current.close()}
        >
          Close
        </button>
      </form>
      <div className="menu__list" id="menu-list" role="listbox" ref={list} onScroll={onScroll}>
        <div role="group" aria-label="Societies" className="menu__societies">
          {societies.map(option)}
        </div>
        <div role="group" aria-label="Pages" className="menu__pages">
          {pages.map((item, i) => option(item, i + societies.length))}
        </div>
        {matches.length === 0 && <p className="menu__none">Nothing matches “{query}”.</p>}
      </div>
    </dialog>
  );
}
