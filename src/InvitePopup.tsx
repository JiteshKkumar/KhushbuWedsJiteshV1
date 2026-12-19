import { useEffect, useRef } from "react";
import { CalendarPlus, Clock, MapPin, X } from "lucide-react";
import Countdown from "./Countdown";
import Ganesha from "./Images/art/ganesha.webp";

const VENUE = "The Mathura Palace, Tatanagar, Jharkhand";
const MAP_LINK = "https://share.google/CIedYAS3L6EJvAA1A";
// 4:00 to 6:00 PM India time, written in UTC
const CALENDAR_LINK = `https://calendar.google.com/calendar/render?${new URLSearchParams({
  action: "TEMPLATE",
  text: "Khushbu & Jitesh Wedding",
  dates: "20270125T103000Z/20270125T123000Z",
  location: VENUE,
})}`;

const CONFETTI = Array.from({ length: 28 }, (_, i) => ({
  left: `${(i * 37 + 3) % 100}%`,
  background: ["#f29a1f", "#c1213c", "#e98aa0", "#d9a521"][i % 4],
  animationDelay: `${(i % 9) * 0.16}s`,
  animationDuration: `${2.6 + (i % 5) * 0.35}s`,
}));

export default function InvitePopup({ date, onClose }: { date: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement | null>(null);

  // the native dialog brings the backdrop, Escape key and focus trap with it
  useEffect(() => {
    ref.current!.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="invite"
      aria-labelledby="invite-title"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current!.close()}
    >
      <div aria-hidden="true" className="invite-confetti">
        {CONFETTI.map((style, i) => (
          <span key={i} style={style} />
        ))}
      </div>
      <div className="invite-card">
        <button type="button" aria-label="Close" className="invite-close" onClick={() => ref.current!.close()}>
          <X className="h-4 w-4" />
        </button>
        <img src={Ganesha} alt="" className="mx-auto w-16" />
        <p className="mt-2 font-serif text-xs font-semibold uppercase tracking-[0.24em] text-[#92774F]">You're invited</p>
        <h3 id="invite-title" className="font-script mt-1 text-4xl leading-snug text-[#7C1F32]">
          Khushbu <span className="text-[#A4824F]">&#10084;&#65038;</span> Jitesh
        </h3>
        <p className="mt-2 font-serif text-xl text-[#7C1F32]">{date}</p>
        <p className="mt-2 flex items-center justify-center gap-2 text-sm text-[#653C35]">
          <Clock className="h-4 w-4 shrink-0 text-[#A4824F]" />
          4:00 PM - 6:00 PM
        </p>
        <p className="mt-1 text-sm text-[#653C35]">{VENUE}</p>
        <div className="my-5">
          <Countdown />
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <a href={CALENDAR_LINK} target="_blank" rel="noreferrer" className="invite-button invite-button-solid">
            <CalendarPlus className="h-4 w-4" />
            Add to Calendar
          </a>
          <a href={MAP_LINK} target="_blank" rel="noreferrer" className="invite-button">
            <MapPin className="h-4 w-4" />
            View Location
          </a>
        </div>
      </div>
    </dialog>
  );
}
