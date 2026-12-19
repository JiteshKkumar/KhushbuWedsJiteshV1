import { useEffect, useRef, useState } from "react";
import { Car, MapPin } from "lucide-react";
import WeddingCar from "./Images/art/wedding-car.webp";
import Mandap from "./Images/art/walk-mandap.webp";

const ROUTE =
  "https://www.google.com/maps/dir/?api=1&origin=Malahi+Mishrawilliya%2C+East+Champaran%2C+Bihar&destination=The+Mathura+Palace%2C+Tatanagar%2C+Jharkhand";

const eyebrow = "font-serif text-xs font-semibold uppercase tracking-[0.18em] text-[#92774F]";
const place = "mt-1 font-serif text-xl leading-snug text-[#7C1F32]";

// The baraat's journey: the car sets off when the card scrolls into view and drives to the mandap.
export default function BaraatCard() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isDriving, setIsDriving] = useState(false);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setIsDriving(entry.isIntersecting), { threshold: 0.4 });
    watcher.observe(ref.current!);
    return () => watcher.disconnect();
  }, []);

  return (
    <div ref={ref} className={`baraat ${isDriving ? "is-driving" : ""}`}>
      <img src={WeddingCar} alt="" className="baraat-car" />
      <p className={`mt-4 ${eyebrow}`}>Baraat Journey</p>
      <h3 className="mt-2 font-serif text-3xl leading-tight text-[#7C1F32]">East Champaran to The Mathura Palace</h3>

      <p className={`mt-7 ${eyebrow}`}>Baraat starts from</p>
      <p className={place}>Malahi Mishrawilliya, East Champaran</p>

      <div aria-hidden="true" className="my-5 flex items-center justify-center gap-3 text-[#A4824F]">
        <span className="h-px w-14 bg-current" />
        <Car className="h-5 w-5" />
        <span className="h-px w-14 bg-current" />
      </div>

      <img src={Mandap} alt="" loading="lazy" className="mx-auto w-40" />
      <p className={`mt-1 ${eyebrow}`}>Destination</p>
      <p className={place}>The Mathura Palace, Tatanagar, Jharkhand</p>

      <a
        href={ROUTE}
        target="_blank"
        rel="noreferrer"
        className="mt-7 inline-flex items-center gap-2 rounded-full border border-[#A65F65] bg-[#7C1F32] px-7 py-3 text-sm font-medium text-[#F8F6F0] shadow-[0_8px_16px_rgba(62,23,32,0.18)] transition hover:bg-[#9A2638]"
      >
        <MapPin className="h-4 w-4 text-[#D6B56E]" />
        View Route
      </a>
    </div>
  );
}
