import { useEffect, useState } from "react";

// Wedding Ceremony start, India time, so it counts the same in every guest's timezone
const WEDDING_AT = Date.parse("2027-01-25T16:00:00+05:30");

export default function Countdown() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const left = Math.max(0, Math.floor((WEDDING_AT - now) / 1000));
  if (!left) return <p className="font-script text-4xl text-[#7C1F32]">Today is the day!</p>;

  const parts = [
    ["Days", Math.floor(left / 86400)],
    ["Hours", Math.floor(left / 3600) % 24],
    ["Minutes", Math.floor(left / 60) % 60],
    ["Seconds", left % 60],
  ] as const;

  return (
    <div className="countdown" role="timer" aria-label={`${parts[0][1]} days ${parts[1][1]} hours to the wedding`}>
      {parts.map(([label, value]) => (
        <div key={label} className="countdown-box" aria-hidden="true">
          <span className="countdown-value">{String(value).padStart(2, "0")}</span>
          <span className="countdown-label">{label}</span>
        </div>
      ))}
    </div>
  );
}
