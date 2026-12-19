import { useEffect, useRef, type CSSProperties } from "react";
import Temple from "./Images/art/hero-temple.webp";
import TempleWide from "./Images/art/hero-temple-wide.webp";
import Terrace from "./Images/art/hero-terrace.webp";
import TerraceWide from "./Images/art/hero-terrace-wide.webp";

const WIDE = "(min-aspect-ratio: 3/4)";
const enter = (from: string, delay: string, size: number) => ({ "--from": from, "--delay": delay, "--size": size }) as CSSProperties;

// Two depths behind the hero text: the temple on its hill far away, the terrace railing close by.
// They move by different amounts on scroll (and with the mouse), which is what reads as depth.
export default function HeroScene() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scene = ref.current!;
    let frame = 0;
    let pointerX: number | null = null;
    const update = () => {
      frame = 0;
      scene.style.setProperty("--scrolled", `${Math.min(window.scrollY, window.innerHeight)}px`);
      if (pointerX !== null) scene.style.setProperty("--pointer", `${pointerX}`);
    };
    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const onScroll = scheduleUpdate;
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = e.clientX / window.innerWidth - 0.5;
      scheduleUpdate();
    };
    scheduleUpdate();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="hero-scene">
      <div className="hero-far">
        <picture className="enter" style={enter("0 0", "1.1s", 1.14)}>
          <source media={WIDE} srcSet={TempleWide} />
          <img src={Temple} alt="" {...{ fetchpriority: "high" }} />
        </picture>
      </div>
      <div className="hero-near">
        <picture className="enter" style={enter("0 45%", "1.55s", 1.08)}>
          <source media={WIDE} srcSet={TerraceWide} />
          <img src={Terrace} alt="" {...{ fetchpriority: "high" }} />
        </picture>
      </div>
    </div>
  );
}
