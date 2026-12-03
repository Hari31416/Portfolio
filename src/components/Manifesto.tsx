import { useEffect, useRef, useState } from "react";
import { copy } from "../data/content";

// Words light up one by one as the paragraph scrolls past.
export default function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const r = ref.current!.getBoundingClientRect();
      setP(
        Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35))),
      );
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const words = copy.manifesto.split(" ");
  return (
    <section id="manifesto" className="scroll-mt-10 px-5 py-28 md:px-10 md:py-44">
      <p className="label mb-10 text-signal">{copy.manifestoLabel}</p>
      <p
        ref={ref}
        className="max-w-[24ch] font-display text-[clamp(28px,4.5vw,68px)] leading-[1.08] font-bold tracking-[-.035em]"
      >
        {words.map((w, i) => (
          <span
            key={i}
            className={`transition-[opacity,color] duration-300 ${copy.manifestoHot.has(w) ? "font-news font-normal italic" : ""} ${
              i / words.length < p
                ? copy.manifestoHot.has(w)
                  ? "text-signal"
                  : "opacity-100"
                : "opacity-15"
            }`}
          >
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
