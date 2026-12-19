import { useState, useRef, type CSSProperties, type ReactNode } from "react";
import { Calendar, Clock, Heart, MapPin, Volume2, VolumeX } from "lucide-react";

import weddingMusic from "./music/wedding-reel.mp3";

// ✅ Import Local Images
import WSP04740 from "./Images/optimized/WSP04740.webp";
import WSP04824 from "./Images/optimized/WSP04824.webp";
import WSP04836 from "./Images/optimized/WSP04836.webp";
import WSP04846 from "./Images/optimized/WSP04846.webp";
import WSP04856 from "./Images/optimized/WSP04856.webp";
import WSP04872 from "./Images/optimized/WSP04872.webp";
import WSP04873 from "./Images/optimized/WSP04873.webp";
import WSP04859 from "./Images/optimized/WSP04859.webp";
import WSP04948 from "./Images/optimized/WSP04948.webp";
import WSP04091 from "./Images/optimized/WSP04091.webp";
import FamilyCelebration1 from "./Images/optimized/family_celebration_1.webp";
import FamilyCelebration2 from "./Images/optimized/family_celebration_2.webp";
import ReceptionFamily1 from "./Images/optimized/reception_family_1.webp";
import ReceptionFamily2 from "./Images/optimized/reception_family_2.webp";
import HeroGround from "./Images/art/hero-ground.webp";
import Tilt from "./Tilt";
import BaraatCard from "./BaraatCard";
import DepthPetals from "./DepthPetals";
import RoyalEvent from "./RoyalEvent";
import ScratchHeart from "./ScratchHeart";
import HeroScene from "./HeroScene";
import Couple from "./Images/art/hero-couple.webp";
import CurtainCorner from "./Images/art/curtain-corner.webp";
import Bells from "./Images/art/bells.webp";
import Ganesha from "./Images/art/ganesha.webp";
import Flower from "./Images/art/flower.webp";
import FooterBorder from "./Images/art/footer-border.webp";
import StoryPhoto from "./Images/art/story-canvas.webp";
import CakeCutting from "./Images/optimized/cake-cutting.webp";
import CakeFeeding from "./Images/optimized/cake-feeding.webp";
import CelebrationCard from "./CelebrationCard";
import CoupleCollage from "./CoupleCollage";
import OpeningCard from "./OpeningCard";
import PhotoStack from "./PhotoStack";
import FoliageA from "./Images/art/foliage-a.webp";
import FoliageB from "./Images/art/foliage-b.webp";

const WEDDING_DATE = new Date("2027-01-25T16:00:00+05:30");
const WEDDING_DATE_LABEL = WEDDING_DATE.toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const EVENTS: {
  title: string;
  date: string;
  time?: string;
  venue: ReactNode;
}[] = [
  {
    title: "Khata Matkor",
    date: "Saturday, Jan 23, 2027",
    venue: (
      <>
        Malahi Mishrawilliya <br />
        Near High School <br />
        East Champaran, Bihar
      </>
    ),
  },
  {
    title: "Hanuman Aradhana",
    date: "Saturday, Jan 23, 2027",
    venue: (
      <>
        Malahi Mishrawilliya <br />
        Near High School <br />
        East Champaran, Bihar
      </>
    ),
  },
  {
    title: "Wedding Ceremony",
    date: WEDDING_DATE_LABEL,
    time: "4:00 PM - 6:00 PM",
    venue: (
      <a
        href="https://share.google/CIedYAS3L6EJvAA1A"
        target="_blank"
        rel="noreferrer"
        className="underline decoration-[#C9962E] underline-offset-4 hover:text-[#7C1F32]"
      >
        The Mathura Palace, Tatanagar, Jharkhand
      </a>
    ),
  },
  {
    title: "Reception",
    date: "Friday, Jan 29, 2027",
    time: "5:00 PM - 11:00 PM",
    venue: (
      <>
        Malahi Mishrwalliya <br />
        Near High School <br />
        East Champaran, Bihar
      </>
    ),
  },
];

function EventCard({ event }: { event: (typeof EVENTS)[number] }) {
  return (
    // wrapper sets the width, so the card's % padding is measured against the card itself
    <Tilt className="mx-auto w-full max-w-[22rem]">
    <article className="ganesha-card flex flex-col items-center justify-center px-[12%] pb-[24%] pt-[52%] text-center">
      <h3 className="font-serif text-[1.7rem] leading-tight text-[#7C1F32] sm:text-3xl">{event.title}</h3>
      <div aria-hidden="true" className="my-3 flex items-center gap-2 text-[#C9962E]">
        <span className="h-px w-8 bg-current" />
        <span className="h-1.5 w-1.5 rotate-45 bg-current" />
        <span className="h-px w-8 bg-current" />
      </div>
      <div className="space-y-2.5 text-[0.95rem] leading-snug text-[#653C35]">
        <p className="flex items-center justify-center gap-2">
          <Calendar className="h-4 w-4 shrink-0 text-[#A4824F]" />
          {event.date}
        </p>
        {event.time && (
          <p className="flex items-center justify-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-[#A4824F]" />
            {event.time}
          </p>
        )}
        <div className="flex flex-col items-center gap-1">
          <MapPin className="h-4 w-4 text-[#A4824F]" />
          <span>{event.venue}</span>
        </div>
      </div>
    </article>
    </Tilt>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="relative text-center">
      <p className="mb-3 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#92774F]">{eyebrow}</p>
      <h2 className="font-serif text-4xl text-[#7C1F32] sm:text-5xl md:text-6xl">{title}</h2>
    </div>
  );
}

function App() {
    // 🎵 Music
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasEntered, setHasEntered] = useState(false); // the hero assembles as the card opens

  const startMusic = () => {
    audioRef.current
      ?.play()
      .then(() => setIsPlaying(true))
      .catch(() => {});
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }

    setIsPlaying(!isPlaying);
  };

  // ✅ Local Engagement Photos
  const engagementPhotos = [
    {
      id: 1,
      url: WSP04740,
      alt: "#KhusiKiJit",
    },
    {
      id: 2,
      url: WSP04836,
      alt: "#KhusiKiJit",
    },
    {
      id: 3,
      url: WSP04846,
      alt: "#KhusiKiJit",
    },
    {
      id: 4,
      url: WSP04872,
      alt: "#KhusiKiJit",
    },
    {
      id: 5,
      url: WSP04859,
      position: "center 25%",
      alt: "#KhusiKiJit",
    },
    {
      id: 6,
      url: FamilyCelebration1,
      alt: "#KhusiKiJit",
    },
    {
      id: 7,
      url: FamilyCelebration2,
      alt: "#KhusiKiJit",
    },
    {
      id: 8,
      url: WSP04948,
      alt: "#KhusiKiJit",
    },
    {
      id: 9,
      url: WSP04873,
      alt: "#KhusiKiJit",
    },
    {
      id: 10,
      url: WSP04856,
      alt: "#KhusiKiJit",
    },
    {
      id: 11,
      url: WSP04091,
      alt: "#KhusiKiJit",
    },
    {
      id: 12,
      url: ReceptionFamily1,
      alt: "#KhusiKiJit",
    },
    {
      id: 13,
      url: ReceptionFamily2,
      alt: "#KhusiKiJit",
    },
    {
      id: 14,
      url: WSP04824,
      alt: "#KhusiKiJit",
    },
  ];

  return (
    <div className="min-h-screen overflow-x-hidden text-[#3E1720]">
      {/* Music */}
      <audio ref={audioRef} loop preload="none">
        <source src={weddingMusic} type="audio/mp3" />
      </audio>

      <OpeningCard
        onOpen={() => {
          startMusic();
          setHasEntered(true);
        }}
      />
      <DepthPetals />

      <button
        onClick={toggleMusic}
        type="button"
        aria-label={isPlaying ? "Pause music" : "Play music"}
        className="fixed bottom-4 right-4 z-50 inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full sm:bottom-auto sm:right-5 sm:top-5 border border-[#D6B56E] bg-[#F8F6F0]/95 text-sm sm:px-4 font-medium text-[#7C1F32] shadow-lg backdrop-blur transition hover:bg-white"
      >
        {isPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span className="hidden sm:inline">{isPlaying ? "Music On" : "Play Music"}</span>
      </button>

      <div className="relative">
        <section className={`hero relative isolate flex min-h-[100svh] flex-col overflow-hidden px-6 pt-[34vw] text-[#3E1720] sm:pt-[clamp(8.5rem,19vh,9rem)] ${hasEntered ? "is-in" : ""}`}>
          <HeroScene />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <img src={Bells} alt="" style={{ "--from": "0 -100%", "--delay": "1.55s" } as CSSProperties} className="enter bell-swing absolute left-[2vw] top-0 w-[22vw] max-w-[16rem] lg:left-[7vw]" />
            <img src={Bells} alt="" style={{ "--from": "0 -100%", "--delay": "1.65s" } as CSSProperties} className="enter bell-swing absolute right-[2vw] top-0 w-[22vw] max-w-[16rem] -scale-x-100 lg:right-[7vw] [animation-delay:-2s]" />
            <img src={CurtainCorner} alt="" style={{ "--from": "-90% -20%", "--delay": "1.1s" } as CSSProperties} className="enter absolute left-0 top-0 w-[40vw] max-w-[34rem] curtain-depth" />
            <img src={CurtainCorner} alt="" style={{ "--from": "90% -20%", "--delay": "1.1s" } as CSSProperties} className="enter absolute right-0 top-0 w-[40vw] max-w-[34rem] -scale-x-100 curtain-depth" />
            <img src={Flower} alt="" style={{ "--from": "-100% 0", "--delay": "1.85s" } as CSSProperties} className="enter absolute left-0 top-[38%] hidden w-56 lg:block" />
          </div>
          <img
            src={Ganesha}
            alt="Lord Ganesha"
            style={{ "--from": "0 -60%", "--delay": "1.35s", "--size": 0.6 } as CSSProperties}
            className="enter absolute left-1/2 top-[3vw] z-10 w-[15vw] max-w-[7rem] -translate-x-1/2 sm:top-4 sm:max-w-[5.5rem]"
          />
          <div className="relative z-10 mx-auto w-full max-w-xl text-center">
            <p style={{ "--from": "0 1.5rem", "--delay": "1.45s" } as CSSProperties} className="enter font-serif text-lg text-[#806C50] md:text-xl">ॐ श्री गणेशाय नमः || ॐ हं हनुमते नमः</p>
            <div style={{ "--from": "0 0", "--delay": "1.65s", "--size": 0.2 } as CSSProperties} className="enter mt-4 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[#B99A63]" />
              <Heart className="h-5 w-5 text-[#A4824F]" fill="currentColor" />
              <span className="h-px w-12 bg-[#B99A63]" />
            </div>
            <p style={{ "--from": "0 1.5rem", "--delay": "1.7s" } as CSSProperties} className="enter mb-3 mt-8 font-serif text-xs font-semibold uppercase tracking-[0.22em] text-[#A65F65]">Together with their families</p>
            <h1 className="font-serif text-5xl leading-[0.9] text-[#7C1F32] sm:text-7xl md:text-[min(6rem,11vh)]">
              <span style={{ "--from": "-45vw 0", "--delay": "1.8s" } as CSSProperties} className="enter block">Khushbu</span>
              <span style={{ "--from": "0 0", "--delay": "2.35s", "--size": 0 } as CSSProperties} className="enter block py-3 text-4xl text-[#A4824F] sm:text-5xl">&</span>
              <span style={{ "--from": "45vw 0", "--delay": "1.8s" } as CSSProperties} className="enter block">Jitesh</span>
            </h1>
            <p style={{ "--from": "0 1.5rem", "--delay": "2.25s" } as CSSProperties} className="enter mx-auto mt-5 max-w-md text-base leading-relaxed text-[#6E3A2D] md:text-lg">
              Request the honour of your presence as they begin their forever together.
            </p>
          </div>
          {/* room for the scene below the words */}
          <div aria-hidden="true" className="min-h-60 flex-1 sm:min-h-72" />
        </section>

        {/* the nearest layer: stands in front of the terrace and spills over into the next section */}
        <div aria-hidden="true" className={`puja-front ${hasEntered ? "is-in" : ""}`}>
          {/* the couple stands on this floor, just behind the rangoli */}
          <div className="puja-stage">
            <img src={HeroGround} alt="" className="puja-floor" />
            <div className="hero-couple">
              <img src={Couple} alt="" className="enter" style={{ "--from": "0 25%", "--delay": "1.9s", "--size": 0.94 } as CSSProperties} />
            </div>
          </div>
        </div>

        {/* Our Story, as written on the family's first version of the invite */}
        <section className="relative px-6 pb-10 pt-14 sm:pb-16 sm:pt-20">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-14">
            <Tilt className="mx-auto w-full max-w-[17rem] md:max-w-xs">
              <div className="story-arch">
                <img src={StoryPhoto} alt="Khushbu and Jitesh" loading="lazy" />
              </div>
            </Tilt>
            <div className="text-center md:text-left">
              <p className="mb-3 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#92774F]">Our story</p>
              <h2 className="font-serif text-4xl text-[#7C1F32] sm:text-5xl md:text-6xl">A story written in love</h2>
              <div aria-hidden="true" className="my-6 flex items-center justify-center gap-3 text-[#A4824F] md:justify-start">
                <span className="h-px w-12 bg-current" />
                <Heart className="h-4 w-4" fill="currentColor" />
                <span className="h-px w-12 bg-current" />
              </div>
              <div className="space-y-5 text-base leading-relaxed text-[#653C35] sm:text-lg">
                <p>
                  Two hearts, two souls, united by love and destiny. What began as a beautiful friendship blossomed into an
                  eternal bond that we now celebrate with you, our cherished family and friends.
                </p>
                <p>
                  Every love story is special, but ours is our favorite. From the first glance to this moment, every step has
                  led us to this beautiful day where we begin our forever together.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="relative px-6 pb-12 pt-4 sm:pb-16">
          <Tilt>
            <CelebrationCard photos={[WSP04740, CakeCutting, CakeFeeding]} />
          </Tilt>
        </section>

        <section className="relative px-4 pb-4 pt-6 sm:pb-8 sm:pt-10">
          <SectionHeading eyebrow="Scratch to reveal" title="Our Big Day" />
          <div className="mt-8">
            <ScratchHeart date={WEDDING_DATE_LABEL} />
          </div>
        </section>

        {/* Wedding Events, on a gold damask that fades in at the heading and out after the Baraat card */}
        <section className="relative isolate px-4 pb-28 pt-12 sm:px-6 sm:pb-36 sm:pt-14">
            <div aria-hidden="true" className="damask-bg" />
            <SectionHeading eyebrow="Save the dates" title="Wedding Events" />

            <div className="relative mx-auto mt-8 grid max-w-4xl gap-8 sm:grid-cols-2">
              {EVENTS.map((event, index) =>
                event.title === "Wedding Ceremony" ? (
                  <RoyalEvent key={event.title}>
                    <EventCard event={event} />
                  </RoyalEvent>
                ) : (
                  // whatever follows the main event gets its own centred row
                  <div key={event.title} className={index > 2 ? "sm:col-span-2" : undefined}>
                    <EventCard event={event} />
                  </div>
                ),
              )}

              <Tilt className="mx-auto w-full max-w-[26rem] sm:col-span-2">
                <BaraatCard />
              </Tilt>
            </div>
        </section>

        {/* Couple collage */}
        <section className="relative overflow-hidden px-3 py-10 sm:py-14">
          <img src={FoliageA} alt="" aria-hidden="true" className="foliage left-0 top-0" />
          <Tilt>
            <CoupleCollage date={WEDDING_DATE_LABEL} />
          </Tilt>
        </section>

        {/* Photo Gallery */}
        <section className="relative overflow-hidden px-6 pb-16 pt-10 sm:pt-14 lg:pb-20">
          <img src={FoliageB} alt="" aria-hidden="true" className="foliage right-0 top-0 -scale-x-100" />
          <div className="relative mx-auto max-w-6xl">
            <SectionHeading eyebrow="Captured in love" title="Engagement Glimpses" />
            <div className="mb-8" />

            <Tilt>
            <PhotoStack photos={engagementPhotos} />
          </Tilt>
          </div>
        </section>

        {/* Footer */}
        {/* the ending: the seal from the opening card, a last word, and two elephants bowing out */}
        <footer className="footer-scene relative text-center">
          <div className="px-6 lg:mx-auto lg:max-w-[44vw]">
            <p className="font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#92774F]">With love</p>
            <p className="mx-auto mt-3 max-w-xl font-serif text-3xl leading-tight text-[#7C1F32] sm:text-5xl lg:text-[min(3rem,3.3vw)]">We can&apos;t wait to celebrate with you</p>
            <p className="font-script mt-5 text-5xl leading-tight text-[#7C1F32] sm:text-6xl">Khushbu &amp; Jitesh</p>
            <p className="mt-2 font-serif text-base font-semibold tracking-[0.12em] text-[#7C1F32] sm:text-lg">{WEDDING_DATE_LABEL}</p>
          </div>
          <img src={FooterBorder} alt="" aria-hidden="true" loading="lazy" className="footer-border" />
          <div className="footer-credit">
            <p>
              Designed with <span aria-label="love" className="text-[#E58A9B]">♥</span> by{" "}
              <span className="font-semibold text-[#D6B56E]">Khushbu &amp; Jitesh</span>
            </p>
            <a href="tel:+919145962966" className="text-[#D6B56E] hover:underline">
              Call +91 91459 62966
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
