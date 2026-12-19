const photos = import.meta.glob<string>("./Images/collage/*.webp", { eager: true, import: "default" });

// heart layout on a 625 x 556 board: [file, x, y, width, height]
const SLOTS: [string, number, number, number, number][] = [
  ["t1", 70, 0, 97, 81],
  ["t2", 175, 40, 96, 71],
  ["t3", 354, 40, 97, 71],
  ["t4", 459, 0, 97, 81],
  ["t5", 0, 90, 165, 130],
  ["t6", 459, 90, 166, 130],
  ["t7", 48, 229, 118, 148],
  ["t8", 459, 229, 118, 148],
  ["centre", 175, 120, 276, 336],
  ["t9", 259, 465, 107, 91],
];

export default function CoupleCollage({ date }: { date: string }) {
  return (
    <figure className="collage relative mx-auto w-full max-w-xl">
      <div className="relative aspect-[625/556]">
        {SLOTS.map(([name, x, y, w, h]) => (
          <img
            key={name}
            src={photos[`./Images/collage/${name}.webp`]}
            alt={name === "centre" ? "Khushbu and Jitesh" : ""}
            loading="lazy"
            decoding="async"
            className="absolute object-cover shadow-[0_4px_10px_rgba(62,23,32,0.18)]"
            style={{ left: `${x / 6.25}%`, top: `${y / 5.56}%`, width: `${w / 6.25}%`, height: `${h / 5.56}%` }}
          />
        ))}
      </div>
      <figcaption className="relative mt-7 text-center text-[#7C1F32]">
        <p className="font-script text-[2.6rem] leading-none sm:text-6xl">
          Khushbu <span className="align-middle text-[0.55em] text-[#C32148]">&#10084;&#65038;</span> Jitesh
        </p>
        <p className="mt-3 font-serif text-xs font-semibold uppercase tracking-[0.2em] text-[#92774F] sm:text-sm">{date}</p>
      </figcaption>
    </figure>
  );
}
