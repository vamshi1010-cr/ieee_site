import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { scroller } from "../world/scroller";

/* New page: start at the top. A #link: travel to that section. Back button: leave it to the browser. */
export default function ScrollManager() {
  const { pathname, hash, key, state } = useLocation();
  const instant = Boolean(state?.instant);
  const action = useNavigationType();
  const previous = useRef(null);

  useEffect(() => {
    const samePage = previous.current === pathname;
    const firstLoad = previous.current === null;
    previous.current = pathname;
    if (hash) {
      /* Wait a moment so the destination page has been laid out. */
      const timer = setTimeout(
        () => {
          const el = document.getElementById(decodeURIComponent(hash.slice(1)));
          if (el) scroller.to(el, !samePage || instant);
        },
        samePage ? 0 : 60
      );
      return () => clearTimeout(timer);
    }
    if (samePage) scroller.to(0, instant);
    else if (!firstLoad && action !== "POP") scroller.to(0, true);
    return undefined;
  }, [pathname, hash, key, action, instant]);

  return null;
}
