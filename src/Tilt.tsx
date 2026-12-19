import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

// 3D lean towards the mouse. Touch screens get the scroll-in swing from CSS instead,
// so a finger that is scrolling or swiping never fights with it.
export default function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const frame = useRef(0);
  const latest = useRef<{ element: HTMLDivElement; x: number; y: number } | null>(null);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    latest.current = { element: event.currentTarget, x: event.clientX, y: event.clientY };
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const pointer = latest.current;
      if (!pointer) return;
      const box = pointer.element.getBoundingClientRect();
      const x = (pointer.x - box.left) / box.width - 0.5;
      const y = (pointer.y - box.top) / box.height - 0.5;
      pointer.element.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) scale(1.02)`;
    });
  };

  return (
    <div
      className={`tilt ${className}`}
      onPointerMove={lean}
      onPointerLeave={(e) => {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
        latest.current = null;
        e.currentTarget.style.transform = "";
      }}
    >
      <div className="tilt-in">{children}</div>
    </div>
  );
}
