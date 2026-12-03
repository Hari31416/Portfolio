import { useEffect, useRef, useState } from "react";
import { copy } from "../data/content";
import { prefersReducedMotion } from "../lib/motion";

// Words light up progressively as the section scrolls into view.
export default function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(() => (prefersReducedMotion() ? 1 : 0));
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const on = () => {
      const r = ref.current!.getBoundingClientRect();
      setP(
        Math.min(
          1,
          Math.max(0, (innerHeight * 0.88 - r.top) / (r.height * 0.85 + innerHeight * 0.15)),
        ),
      );
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const paragraphs = copy.manifesto.map((para) => para.split(" "));
  const total = paragraphs.reduce((sum, words) => sum + words.length, 0);
  let offset = 0;
  return (
    <section id="manifesto" className="scroll-mt-10 px-5 py-28 md:px-10 md:py-44">
      <p className="label mb-10 text-signal">{copy.manifestoLabel}</p>
      <div
        ref={ref}
        className="max-w-[30ch] space-y-6 font-news text-[clamp(26px,3.6vw,52px)] leading-[1.24] font-normal tracking-[-.015em]"
      >
        {paragraphs.map((words, pi) => {
          const start = offset;
          offset += words.length;
          return (
            <p key={pi}>
              {words.map((w, wi) => {
                const hot = copy.manifestoHot.has(w);
                const lit = (start + wi) / total < p;
                return (
                  <span
                    key={wi}
                    className={`transition-[opacity,color] duration-300 ${hot ? "italic" : ""} ${
                      lit ? (hot ? "text-signal" : "opacity-100") : "opacity-35"
                    }`}
                  >
                    {w}{" "}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    </section>
  );
}
