import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Elephant from "./Images/art/elephant-royal.webp";

// petals: [left %, delay s, duration s, colour]
const PETALS = Array.from({ length: 18 }, (_, i) => [
  (i * 37 + 7) % 100,
  (i * 0.53) % 4,
  3.6 + ((i * 7) % 5) * 0.4,
  ["#f29a1f", "#c1213c", "#e98aa0", "#f6b930"][i % 4],
]);

// The main event: two elephants walk in from the sides and raise their garlands to the card.
export default function RoyalEvent({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isIn, setIsIn] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setIsIn(true), { threshold: 0.35 });
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={ref} className={`royal sm:col-span-2 ${isIn ? "is-in" : ""}`}>
      <div aria-hidden="true" className="royal-glow" />
      <div className="royal-card">{children}</div>
      <div aria-hidden="true" className="royal-pair">
        <span className="royal-elephant royal-left">
          <img src={Elephant} alt="" loading="lazy" />
        </span>
        <span className="royal-elephant royal-right">
          <img src={Elephant} alt="" loading="lazy" />
        </span>
      </div>
      <div aria-hidden="true" className="royal-petals">
        {PETALS.map(([left, delay, duration, colour], i) => (
          <span key={i} style={{ left: `${left}%`, animationDelay: `${delay}s`, animationDuration: `${duration}s`, "--petal": colour } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
