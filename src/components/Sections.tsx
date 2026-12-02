import { useEffect, useRef, useState } from "react";
import { dayJob, links, person, ticker } from "../data/content";
import { prefersReducedMotion } from "../lib/motion";

const deva = ["अ", "क", "ह", "र", "म", "ज"];

export function Ticker() {
  const items = ticker.map((t, i) => (
    <span key={t} className="inline-flex items-center">
      <span className="px-6">{t}</span>
      <span className="font-deva text-signal [-webkit-text-stroke:0]">{deva[i % deva.length]}</span>
    </span>
  ));
  return (
    <div
      className="overflow-hidden border-y-2 border-ink bg-paper py-5 whitespace-nowrap"
      aria-hidden="true"
    >
      <div className="inline-block animate-[slide_45s_linear_infinite] font-display text-[clamp(28px,4vw,52px)] leading-none font-black text-transparent uppercase [-webkit-text-stroke:1.5px_var(--color-ink)]">
        {items}
        {items}
      </div>
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setV(to);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = Math.min(1, (t - t0) / 1400);
          setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return (
    <span ref={ref} className="tabular-nums">
      {v}
    </span>
  );
}

export function DayJob() {
  return (
    <section id="day-job" className="scroll-mt-4 bg-ink px-4 py-14 text-paper md:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(40px,6.5vw,96px)] leading-[.9] font-black tracking-[-.045em] uppercase">
          Day job:
          <br />
          <span className="text-signal">national</span> scale.
        </h2>
        <p className="max-w-[34ch] font-news text-xl italic opacity-75">
          {person.now}. Before that, {person.before}. Studied at {person.studied}.
        </p>
      </div>
      <div className="mt-10 grid gap-8 border-t md:mt-16 md:gap-12 border-paper/15 pt-10 md:grid-cols-3">
        {dayJob.map((d) => (
          <div key={d.unit}>
            <div className="font-display text-[clamp(110px,15vw,230px)] leading-[.78] font-black tracking-[-.07em] text-signal">
              <CountUp to={Number(d.n)} />
            </div>
            <div className="mt-5 font-display text-lg font-bold tracking-tight uppercase">
              {d.unit}
            </div>
            <div className="font-news text-lg italic opacity-65">{d.text}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-4 overflow-hidden px-4 pt-24 pb-10 md:px-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 bottom-16 font-deva text-[clamp(160px,30vw,460px)] leading-none text-ink/[0.05] select-none"
      >
        नमस्ते
      </span>
      <p className="label opacity-60">Building something with agents or models?</p>
      <a
        href={links[1].url}
        target="_blank"
        rel="noopener"
        className="group relative mt-4 block w-fit font-display text-[clamp(72px,16vw,250px)] leading-[.8] font-black tracking-[-.055em] uppercase transition-colors hover:text-signal"
      >
        Say hi
        <span className="ml-[0.12em] inline-block transition-transform duration-300 group-hover:translate-x-4">
          →
        </span>
      </a>
      <div className="relative mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t-2 border-ink pt-5 label">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.url}
            target="_blank"
            rel="noopener"
            className="hover:text-signal"
          >
            {l.label} ↗
          </a>
        ))}
        <span className="opacity-50 sm:ml-auto">© 2026 · Served by a Worker I wrote</span>
      </div>
    </section>
  );
}
