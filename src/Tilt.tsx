import type { PointerEvent, ReactNode } from "react";

// 3D lean towards the mouse. Touch screens get the scroll-in swing from CSS instead,
// so a finger that is scrolling or swiping never fights with it.
export default function Tilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    event.currentTarget.style.transform = `perspective(900px) rotateX(${-y * 9}deg) rotateY(${x * 11}deg) scale(1.02)`;
  };

  return (
    <div className={`tilt ${className}`} onPointerMove={lean} onPointerLeave={(e) => (e.currentTarget.style.transform = "")}>
      <div className="tilt-in">{children}</div>
    </div>
  );
}
