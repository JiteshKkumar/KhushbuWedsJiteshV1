import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import Countdown from "./Countdown";
import InvitePopup from "./InvitePopup";

// heart in a 100 x 90 box
const HEART = "M50 88C20 66 2 48 2 27C2 12 14 2 27 2C37 2 46 8 50 17C54 8 63 2 73 2C86 2 98 12 98 27C98 48 80 66 50 88Z";
const REVEAL_AT = 0.45; // share of the foil to rub off before the rest falls away
const TWINKLES = [[4, 8, 0], [92, 4, 0.7], [-2, 52, 1.3], [100, 46, 0.3], [20, 88, 1.8], [82, 86, 1], [50, -6, 1.5]];

type Spark = { id: number; x: number; y: number; dx: number; dy: number };

export default function ScratchHeart({ date }: { date: string }) {
  const [weekday, monthDay, year] = date.split(", ");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const popupTimer = useRef<ReturnType<typeof setTimeout>>();
  const [sparks, setSparks] = useState<Spark[]>([]);
  const stroke = useRef<{ x: number; y: number } | null>(null);
  const game = useRef({ started: false, foil: 1, moves: 0, id: 0 });

  useEffect(() => () => clearTimeout(popupTimer.current), []);

  // paint the red foil
  useEffect(() => {
    const canvas = canvasRef.current!;
    let width = 0;
    const paint = () => {
      if (game.current.started || canvas.clientWidth === 0) return;
      width = canvas.clientWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = width * 0.9 * ratio;
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.scale(canvas.width / 100, canvas.width / 100);
      const heart = new Path2D(HEART);
      const red = ctx.createRadialGradient(34, 24, 4, 50, 45, 62);
      red.addColorStop(0, "#d8354f");
      red.addColorStop(0.55, "#a5122c");
      red.addColorStop(1, "#63071a");
      ctx.fillStyle = red;
      ctx.fill(heart);
      ctx.save();
      ctx.clip(heart);
      for (let i = 0; i < 420; i++) {
        ctx.fillStyle = `rgba(255, ${190 + Math.random() * 60}, 150, ${Math.random() * 0.55})`;
        ctx.fillRect(Math.random() * 100, Math.random() * 90, 0.45, 0.45); // glitter
      }
      ctx.restore();
      ctx.strokeStyle = "#e9c46a";
      ctx.lineWidth = 1.4;
      ctx.stroke(heart);
      ctx.fillStyle = "#fbe7b5";
      ctx.textAlign = "center";
      ctx.font = '12px "Pinyon Script", cursive';
      ctx.fillText("Scratch me", 50, 42);
      ctx.font = "600 3.4px Montserrat, sans-serif";
      ctx.fillText("RUB WITH YOUR FINGER", 50, 52);
      game.current.foil = countFoil(ctx);
    };
    paint();
    document.fonts.ready.then(paint);
    const watcher = new ResizeObserver(() => canvas.clientWidth !== width && paint());
    watcher.observe(canvas);
    return () => watcher.disconnect();
  }, []);

  const burst = (x: number, y: number, count: number, reach: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fresh = Array.from({ length: count }, () => {
      const angle = Math.random() * Math.PI * 2;
      const far = reach * (0.4 + Math.random() * 0.6);
      return { id: game.current.id++, x, y, dx: Math.cos(angle) * far, dy: Math.sin(angle) * far };
    });
    setSparks((old) => [...old.slice(-60), ...fresh]);
  };

  const reveal = () => {
    setIsRevealed(true);
    const size = canvasRef.current!.clientWidth;
    burst(size / 2, size * 0.45, 44, size * 0.75);
    popupTimer.current = setTimeout(() => setIsPopupOpen(true), 1300); // let the date be seen first
  };

  const rub = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!stroke.current || isRevealed) return;
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    const scale = canvas.width / box.width;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = box.width * 0.15;
    ctx.beginPath();
    ctx.moveTo(stroke.current.x, stroke.current.y);
    ctx.lineTo(x + 0.01, y);
    ctx.stroke();
    stroke.current = { x, y };
    game.current.started = true;
    const move = ++game.current.moves;
    if (move % 3 === 0) burst(x, y, 2, 34);
    if (move % 8 === 0 && countFoil(ctx) < game.current.foil * (1 - REVEAL_AT)) reveal();
  };

  return (
    <div className={`scratch ${isRevealed ? "is-revealed" : ""}`}>
      <div className="scratch-heart">
        <svg viewBox="0 0 100 90" className="scratch-card">
          <path d={HEART} fill="#fff9ec" stroke="#c9962e" strokeWidth="1.4" />
          <path d={HEART} fill="none" stroke="#c9962e" strokeWidth="0.4" transform="translate(50 45) scale(0.92) translate(-50 -45)" />
        </svg>
        <p className="scratch-date">
          <span className="scratch-weekday">{weekday}</span>
          <span className="scratch-day">{monthDay}</span>
          <span className="scratch-year">{year}</span>
        </p>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="scratch-foil"
          onPointerDown={(event) => {
            const box = event.currentTarget.getBoundingClientRect();
            event.currentTarget.setPointerCapture(event.pointerId);
            stroke.current = { x: event.clientX - box.left, y: event.clientY - box.top };
            rub(event);
          }}
          onPointerMove={rub}
          onPointerUp={() => (stroke.current = null)}
          onPointerCancel={() => (stroke.current = null)}
        />
        {TWINKLES.map(([left, top, delay]) => (
          <span key={delay} aria-hidden="true" className="twinkle" style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${delay}s` }} />
        ))}
        {sparks.map((spark) => (
          <span
            key={spark.id}
            aria-hidden="true"
            className="spark"
            style={{ left: spark.x, top: spark.y, "--dx": `${spark.dx}px`, "--dy": `${spark.dy}px` } as CSSProperties}
            onAnimationEnd={() => setSparks((old) => old.filter((s) => s.id !== spark.id))}
          />
        ))}
      </div>
      {/* keyboard and screen reader users cannot scratch */}
      <button type="button" className="scratch-skip" onClick={isRevealed ? () => setIsPopupOpen(true) : reveal}>
        {isRevealed ? "Open invitation" : "Reveal the date"}
      </button>
      <div className="mt-6">
        <Countdown />
      </div>
      {isPopupOpen && <InvitePopup date={date} onClose={() => setIsPopupOpen(false)} />}
    </div>
  );
}

/** How many sampled pixels still have foil on them. */
function countFoil(ctx: CanvasRenderingContext2D) {
  const { data } = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  let left = 0;
  for (let i = 3; i < data.length; i += 4 * 23) if (data[i] > 128) left++;
  return left;
}
