import { useEffect, useRef, type CSSProperties } from "react";

// Petals drifting at three depths over the whole page: far ones are small, faint and slow,
// near ones big, soft-focused and fast, and they slide at different rates when you scroll.
const COLOURS = ["#f29a1f", "#c1213c", "#e98aa0", "#f6b930"];
const LAYERS = [
  { name: "far", count: 8, size: 7, fall: 22 },
  { name: "mid", count: 6, size: 11, fall: 16 },
  { name: "near", count: 3, size: 24, fall: 11 },
];

export default function DepthPetals() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        ref.current?.style.setProperty("--scrolled", String(window.scrollY));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="depth-petals">
      {LAYERS.map((layer, l) => (
        <div key={layer.name} className={`petal-layer petal-${layer.name}`}>
          {Array.from({ length: layer.count }, (_, i) => {
            const spread = (i * (100 / layer.count) + l * 7 + 3) % 100;
            // the big near petals stay at the sides, clear of the words
            const left = layer.name === "near" ? [2, 90, 6][i] : spread;
            const duration = layer.fall + ((i * 5) % 7);
            return (
              <span
                key={i}
                style={
                  {
                    left: `${left}%`,
                    width: layer.size,
                    height: layer.size * 1.25,
                    animationDuration: `${duration}s`,
                    animationDelay: `${-((i * 6.3 + l * 3) % duration)}s`, // already mid-air on load
                    "--petal": COLOURS[(i + l) % COLOURS.length],
                  } as CSSProperties
                }
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
