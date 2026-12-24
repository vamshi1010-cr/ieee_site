import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiVolume2, FiVolumeX } from "react-icons/fi";
import { sound } from "../world/sound";
import { useUser } from "../features/authentication/useUser";
import { useLogout } from "../features/authentication/useLogout";
import Menu from "./Menu";

export default function Nav() {
  const { pathname } = useLocation();
  const { isAuthenticated } = useUser();
  const { logout } = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [onSheet, setOnSheet] = useState(false);

  /* Over a white page body the bar needs dark text on white. */
  useEffect(() => {
    const check = () => {
      const box = document.querySelector(".sheet")?.getBoundingClientRect();
      setOnSheet(Boolean(box && box.top < 60 && box.bottom > 60));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenuOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <nav className={`nav${onSheet ? " nav--sheet" : ""}`} aria-label="Main">
        <Link to="/" className="nav__brand">
          IEEE CBIT
        </Link>
        <Link to="/#events" className="nav__wide">
          Events
        </Link>
        <Link to="/#societies" className="nav__wide">
          Societies
        </Link>
        <Link to="/gallery" className="nav__wide">
          Gallery
        </Link>
        {isAuthenticated && (
          <Link to="/add-event" className="nav__wide">
            Add Event
          </Link>
        )}
        <button
          className="nav__sound"
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          title={soundOn ? "Turn sound off" : "Turn sound on"}
          onClick={() => setSoundOn(sound.toggle())}
        >
          {soundOn ? <FiVolume2 aria-hidden="true" /> : <FiVolumeX aria-hidden="true" />}
        </button>
        <button className="btn nav__menu" aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
          Menu
        </button>
      </nav>
      <Menu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        isAuthenticated={isAuthenticated}
        onLogout={logout}
      />
    </>
  );
}
