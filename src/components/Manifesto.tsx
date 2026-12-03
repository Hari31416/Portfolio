import { useEffect, useRef, useState } from "react";

const text =
  "I like AI that leaves the slide deck. Agents that call tools and recover from their own mistakes. Search that finds the exact second in a video. Models squeezed until they fit in a browser tab. And voices that answer in your language, not just mine.";
const hot = new Set(["tools", "second", "browser", "language,"]);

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
  const words = text.split(" ");
  return (
    <section id="manifesto" className="scroll-mt-10 px-5 py-28 md:px-10 md:py-44">
      <p className="label mb-10 text-signal">( 01 ) What I make</p>
      <p
        ref={ref}
        className="max-w-[22ch] font-display text-[clamp(30px,5vw,76px)] leading-[1.05] font-bold tracking-[-.035em]"
      >
        {words.map((w, i) => (
          <span
            key={i}
            className={`transition-[opacity,color] duration-300 ${hot.has(w) ? "font-news font-normal italic" : ""} ${
              i / words.length < p ? (hot.has(w) ? "text-signal" : "opacity-100") : "opacity-15"
            }`}
          >
            {w}{" "}
          </span>
        ))}
      </p>
    </section>
  );
}
