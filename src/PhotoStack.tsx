import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Photo = { url: string; alt: string; position?: string };

// resting tilt of the top card and the two peeking out behind it
const PILE = ["rotate(-1.5deg)", "rotate(4deg) translate(2%, 2%)", "rotate(-5deg) translate(-2%, 3%)"];

export default function PhotoStack({ photos }: { photos: Photo[] }) {
  const [index, setIndex] = useState(0);
  const [side, setSide] = useState(-1); // which way the top card leaves
  const [drag, setDrag] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const total = photos.length;

  const go = (step: 1 | -1, towards: number = -step) => {
    setSide(towards);
    setIndex((current) => (current + step + total) % total);
  };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      setSide(-1);
      setIndex((current) => (current + 1) % total);
    }, 3500);
    return () => clearTimeout(timer);
  }, [index, paused, total]);

  const release = (x: number) => {
    if (startX.current === null) return;
    const moved = x - startX.current;
    startX.current = null;
    setDrag(0);
    setPaused(false);
    if (Math.abs(moved) < 6) go(1); // tap
    else if (Math.abs(moved) > 50) go(1, Math.sign(moved));
  };

  const button =
    "grid h-11 w-11 place-items-center rounded-full border border-[#C9962E]/50 bg-[#FFFAEE] text-[#7C1F32] transition-colors hover:bg-[#F6E7C9]";

  return (
    <div
      role="region"
      aria-label="Engagement photo gallery"
      className="mx-auto max-w-2xl"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="grid cursor-grab touch-pan-y select-none px-[5%] py-5 active:cursor-grabbing"
        onPointerDown={(e) => {
          startX.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
          setPaused(true);
        }}
        onPointerMove={(e) => startX.current !== null && setDrag(e.clientX - startX.current)}
        onPointerUp={(e) => release(e.clientX)}
        onPointerCancel={() => {
          startX.current = null;
          setDrag(0);
          setPaused(false);
        }}
      >
        {photos.map((photo, i) => {
          const depth = (i - index + total) % total;
          const gone = depth === total - 1; // the card just swiped away waits off to one side
          return (
            <figure
              key={photo.url}
              aria-hidden={depth !== 0}
              className={`bg-white p-2.5 pb-9 shadow-[0_14px_30px_rgba(62,23,32,0.2)] [grid-area:1/1] motion-reduce:transition-none sm:p-4 sm:pb-14 ${
                depth === 0 && drag ? "" : "transition-[transform,opacity] duration-500"
              }`}
              style={{
                zIndex: gone ? total + 1 : total - depth,
                opacity: gone || depth > 2 ? 0 : 1,
                transform: gone
                  ? `translateX(${side * 115}%) rotate(${side * 14}deg)`
                  : depth === 0 && drag
                    ? `translateX(${drag}px) rotate(${drag / 25}deg)`
                    : PILE[Math.min(depth, 2)],
              }}
            >
              <img
                // only the pile and the card on its way out need their file; 14 at once is too heavy
                src={depth <= 3 || gone ? photo.url : undefined}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="aspect-[3/2] w-full object-cover"
                style={{ objectPosition: photo.position ?? "center" }}
              />
            </figure>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-center gap-5">
        <button type="button" aria-label="Previous photo" className={button} onClick={() => go(-1)}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="min-w-[4.5rem] text-center text-sm font-medium tabular-nums tracking-widest text-[#92774F]">
          {index + 1} / {total}
        </p>
        <button type="button" aria-label="Next photo" className={button} onClick={() => go(1)}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
