import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    const x = gsap.quickTo(ref.current, "x", { duration: 0.35, ease: "power3.out" });
    const y = gsap.quickTo(ref.current, "y", { duration: 0.35, ease: "power3.out" });
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      x(e.clientX);
      y(e.clientY);
      ref.current?.classList.add("is-on");
      ref.current?.classList.toggle("is-link", Boolean(e.target.closest?.("a,button")));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div className="cursor" ref={ref} aria-hidden="true" />;
}
