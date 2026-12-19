import { useEffect, useRef, useState } from "react";
import { Heart } from "lucide-react";
import Valance from "./Images/art/valance.webp";
import PanelPhone from "./Images/art/open-curtain.webp";
import PanelWide from "./Images/art/open-curtain-wide.webp";
import { drawCurtains, OPEN_SECONDS } from "./curtainGl";

const KNOB_MS = 350; // the toggle slides before the cloth moves

export default function OpeningCurtain({ onOpen }: { onOpen: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isGone, setIsGone] = useState(false);
  const [hasCloth, setHasCloth] = useState(false);
  const [panel] = useState(() => (window.innerWidth >= window.innerHeight * 0.75 ? PanelWide : PanelPhone));
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const openRef = useRef<() => void>(() => {});

  useEffect(() => {
    // reduced motion, or no WebGL: the two plain images underneath just slide apart
    if (!canvasRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cloth = drawCurtains(canvasRef.current, panel, panel === PanelPhone ? 0.7 : 1, () => setHasCloth(true));
    if (!cloth) return;
    openRef.current = () => cloth.open(KNOB_MS);
    return cloth.stop;
  }, [panel]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "" : "hidden";
    if (!isOpen) return;
    const timer = setTimeout(() => setIsGone(true), KNOB_MS + OPEN_SECONDS * 1000 + 100);
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (isGone) return null;

  return (
    <div className={`curtain-cover ${isOpen ? "is-open" : ""} ${hasCloth ? "has-cloth" : ""}`}>
      <img src={panel} alt="" aria-hidden="true" className="curtain-half curtain-left" />
      <img src={panel} alt="" aria-hidden="true" className="curtain-half curtain-right" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <img src={Valance} alt="" aria-hidden="true" className="curtain-valance" />
      <button
        type="button"
        onClick={() => {
          if (isOpen) return;
          setIsOpen(true);
          onOpen();
          openRef.current();
        }}
        className="curtain-tap group focus:outline-none"
      >
        <span className="open-toggle group-focus-visible:ring-4 group-focus-visible:ring-[#F2D58A]">
          <span aria-hidden="true" className="open-knob">
            <Heart className="h-4 w-4" fill="currentColor" />
          </span>
          <span className="open-label">Open Invitation</span>
        </span>
      </button>
    </div>
  );
}
