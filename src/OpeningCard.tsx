import { useEffect, useRef, useState } from "react";
import CardLeft from "./Images/art/card-left.webp";
import CardRight from "./Images/art/card-right.webp";
import WideLeft from "./Images/art/card-wide-left.webp";
import WideRight from "./Images/art/card-wide-right.webp";
import Seal from "./Images/art/wax-seal.webp";

const GONE_MS = 1500; // seal lifts, the two halves slide off either side

export default function OpeningCard({ onOpen }: { onOpen: () => void }) {
  const [stage, setStage] = useState<"closed" | "open" | "gone">("closed");
  // both halves appear together, never one at a time
  const [isReady, setIsReady] = useState(false);
  const loaded = useRef(0);
  const onLoad = () => ++loaded.current === 2 && setIsReady(true);

  useEffect(() => {
    document.body.style.overflow = stage === "closed" ? "hidden" : "";
  }, [stage]);

  const open = () => {
    if (stage !== "closed") return;
    setStage("open");
    onOpen(); // music has to start inside the tap itself
    setTimeout(() => setStage("gone"), GONE_MS);
  };

  if (stage === "gone") return null;

  return (
    <button type="button" aria-label="Open invitation" onClick={open} className={`card-cover is-${stage} ${isReady ? "is-ready" : ""}`}>
      <span className="card-door card-door-left">
        {/* same split as the preload in index.html */}
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet={WideLeft} />
          <img src={CardLeft} alt="" onLoad={onLoad} onError={onLoad} />
        </picture>
      </span>
      <span className="card-door card-door-right">
        <picture>
          <source media="(min-aspect-ratio: 1/1)" srcSet={WideRight} />
          <img src={CardRight} alt="" onLoad={onLoad} onError={onLoad} />
        </picture>
      </span>
      <span className="card-seal">
        <img src={Seal} alt="" />
        <span className="card-monogram">
          K<span className="mx-[0.12em] text-[0.55em]">&#10084;&#65038;</span>J
        </span>
      </span>
      <span className="card-hint">Tap to open</span>
    </button>
  );
}
