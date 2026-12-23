import { useEffect, useRef } from "react";
import { scroller } from "../world/scroller";

export default function Lightbox({ photo, onClose, onStep, children }) {
  const dialog = useRef(null);
  const open = Boolean(photo);

  useEffect(() => {
    const el = dialog.current;
    if (open && !el.open) {
      el.showModal();
      scroller.lock();
    } else if (!open && el.open) el.close();
  }, [open]);
  useEffect(() => () => scroller.unlock(), []);

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-label={photo?.alt}
      data-lenis-prevent
      onClose={() => {
        scroller.unlock();
        onClose();
      }}
      onClick={(e) => e.target === dialog.current && dialog.current.close()}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") onStep?.(1);
        if (e.key === "ArrowLeft") onStep?.(-1);
      }}
    >
      {photo && <img src={photo.src} alt={photo.alt} />}
      <div className="lightbox__bar">
        {onStep && (
          <>
            <button className="btn btn--line" onClick={() => onStep(-1)}>
              Previous
            </button>
            <button className="btn btn--line" onClick={() => onStep(1)}>
              Next
            </button>
          </>
        )}
        {children}
        <button className="btn" onClick={() => dialog.current.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
