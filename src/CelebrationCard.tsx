import { useEffect, useRef, useState } from "react";

// The cake moments, cross-fading in a gold frame, as on the family's first version of the invite.
export default function CelebrationCard({ photos }: { photos: string[] }) {
  const [shown, setShown] = useState(0);
  const startX = useRef<number | null>(null);
  const step = (by: number) => setShown((i) => (i + by + photos.length) % photos.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setShown((i) => (i + 1) % photos.length), 2800);
    return () => clearTimeout(timer);
  }, [shown, photos.length]);

  return (
    <figure className="celebration">
      {/* swipe sideways to change the photo; up and down still scrolls the page */}
      <div
        className="celebration-frame"
        onPointerDown={(event) => (startX.current = event.clientX)}
        onPointerUp={(event) => {
          if (startX.current === null) return;
          const moved = event.clientX - startX.current;
          startX.current = null;
          if (Math.abs(moved) > 40) step(moved < 0 ? 1 : -1);
        }}
        onPointerCancel={() => (startX.current = null)}
      >
        {photos.map((src, i) => (
          <img key={src} src={src} alt={i === shown ? "Khushbu and Jitesh cutting their cake" : ""} loading="lazy" className={i === shown ? "is-shown" : ""} />
        ))}
        <figcaption className="celebration-caption">A celebration of love, laughter and forever</figcaption>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {photos.map((src, i) => (
          <button key={src} type="button" aria-label={`Photo ${i + 1}`} onClick={() => setShown(i)} className={`celebration-dot ${i === shown ? "is-shown" : ""}`} />
        ))}
      </div>
    </figure>
  );
}
