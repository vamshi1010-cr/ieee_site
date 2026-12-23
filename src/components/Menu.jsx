import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { SOCIETIES } from "../data/societies";
import { JOIN_URL } from "../data/site";
import { scroller } from "../world/scroller";

const BLUE = "#00629b";

/* Searchable menu with every destination on the site. Also opens with Ctrl/Cmd + K. */
export default function Menu({ open, onClose, isAuthenticated, onLogout }) {
  const dialog = useRef(null);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const items = useMemo(() => {
    const page = (label, to) => ({ label, color: BLUE, run: () => navigate(to) });
    return [
      page("Home", "/"),
      page("Events", "/#events"),
      page("Gallery", "/gallery"),
      page("Senior Executive Board", "/#coreteam"),
      page("About", "/#about"),
      page("Contact Us", "/#contact1"),
      ...SOCIETIES.map((s) => ({
        label: s.name,
        search: s.abbr,
        color: s.color,
        run: () => navigate(`/${s.slug}`),
      })),
      {
        label: "Join IEEE",
        color: "#ffa300",
        run: () => window.open(JOIN_URL, "_blank", "noopener"),
      },
      ...(isAuthenticated
        ? [page("Add Event", "/add-event"), { label: "Logout", color: BLUE, run: () => onLogout() }]
        : [page("Login", "/login")]),
    ];
  }, [navigate, isAuthenticated, onLogout]);

  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) {
      setQuery("");
      el.showModal();
      scroller.lock();
    } else if (!open && el.open) el.close();
  }, [open]);

  const text = query.trim().toLowerCase();
  const matches = items.filter((i) => `${i.label} ${i.search ?? ""}`.toLowerCase().includes(text));
  const choose = (item) => {
    dialog.current.close();
    item.run();
  };

  return (
    <dialog
      ref={dialog}
      className="menu"
      aria-label="Menu"
      data-lenis-prevent
      onClose={() => {
        scroller.unlock();
        onClose();
      }}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (matches[0]) choose(matches[0]);
        }}
      >
        <input
          id="menu-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search societies and pages"
          aria-label="Search societies and pages"
          autoComplete="off"
        />
        <button type="button" className="menu__close" onClick={() => dialog.current.close()}>
          Close
        </button>
      </form>
      <ul>
        {matches.map((item) => (
          <li key={item.label}>
            <button onClick={() => choose(item)}>
              <i style={{ background: item.color }} />
              {item.label}
            </button>
          </li>
        ))}
        {matches.length === 0 && <li className="menu__none">Nothing matches “{query}”.</li>}
      </ul>
    </dialog>
  );
}
