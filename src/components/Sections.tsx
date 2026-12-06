import { copy, education, experience, links, ticker, work } from "../data/content";

const deva = ["अ", "क", "ह", "र", "म", "ज"];

export function Ticker() {
  const items = ticker.map((t, i) => (
    <span key={t} className="inline-flex items-center">
      <span className="px-6">{t}</span>
      <span className="font-deva text-ink [-webkit-text-stroke:0]">{deva[i % deva.length]}</span>
    </span>
  ));
  return (
    <div className="overflow-hidden bg-signal py-5 whitespace-nowrap text-ink" aria-hidden="true">
      <div className="inline-block animate-[slide_45s_linear_infinite] font-display text-[clamp(28px,4vw,52px)] leading-none font-black text-transparent uppercase [-webkit-text-stroke:1.5px_var(--color-ink)]">
        {items}
        {items}
      </div>
    </div>
  );
}

export function DayJob() {
  return (
    <section
      id="day-job"
      className="paper scroll-mt-4 bg-paper px-5 py-20 text-ink md:px-10 md:py-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="label mb-4 text-signal">{copy.dayJobLabel}</p>
          <h2 className="font-display text-[clamp(40px,6.5vw,96px)] leading-[.9] font-black tracking-[-.045em] uppercase">
            {copy.dayJobTitleTop}
            <br />
            <span className="font-news font-normal tracking-[-.02em] normal-case italic">
              {copy.dayJobTitleAccent}
            </span>
            <span className="text-signal">.</span>
          </h2>
        </div>
        <p className="max-w-[34ch] font-news text-xl italic opacity-70">{copy.dayJobNote}</p>
      </div>
      <ol className="mt-12 grid border-t border-ink/20 sm:grid-cols-2 md:mt-16 lg:grid-cols-5">
        {work.map((w, i) => (
          <li
            key={w.name}
            className="group relative border-b border-ink/20 py-7 transition-colors sm:pr-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
          >
            <span className="absolute top-0 left-0 h-[3px] w-0 bg-signal transition-all duration-500 group-hover:w-full lg:group-first:left-0" />
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-news text-[15px] italic opacity-50">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="label text-signal">{w.status}</span>
            </div>
            <h3 className="mt-6 font-display text-[22px] leading-tight font-bold tracking-[-.02em]">
              {w.name}
            </h3>
            <p className="mt-2 font-news text-[17px] leading-snug italic opacity-70">{w.line}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Background() {
  return (
    <section id="background" className="scroll-mt-4 px-5 py-16 md:px-10 md:py-24">
      <p className="label mb-3 text-signal">{copy.backgroundLabel}</p>
      <h2 className="font-display text-[clamp(34px,4.8vw,72px)] leading-[.92] font-black tracking-[-.045em] uppercase">
        {copy.backgroundTitleTop}{" "}
        <span className="font-news font-normal tracking-[-.02em] normal-case italic">
          {copy.backgroundTitleAccent}
        </span>
        <span className="text-signal">.</span>
      </h2>

      <div className="mt-10 md:mt-12">
        <p className="label mb-4 text-paper/45">{copy.experienceLabel}</p>
        <ol className="grid border-t border-paper/15 md:grid-cols-3">
          {experience.map((e) => (
            <li
              key={e.org}
              className="group relative flex flex-col justify-between border-b border-paper/15 py-6 md:border-b-0 md:border-l md:px-6 md:first:border-l-0 md:first:pl-0"
            >
              <span className="absolute top-0 left-0 h-[2px] w-0 bg-signal transition-all duration-500 group-hover:w-full" />
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="label text-signal">{e.span}</span>
                  <span className="font-news text-[15px] text-paper/60 italic">{e.role}</span>
                </div>
                <h3 className="mt-3 font-display text-[22px] leading-tight font-black tracking-[-.03em] uppercase">
                  {e.org}
                </h3>
                <p className="mt-2 font-news text-[17px] leading-snug text-paper/75">{e.line}</p>
              </div>
              <p className="label mt-4 text-paper/45">{e.tags.join("  ·  ")}</p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-10 md:mt-12">
        <p className="label mb-4 text-paper/45">{copy.educationLabel}</p>
        <ol className="grid border-t border-paper/15 sm:grid-cols-3">
          {education.map((ed) => (
            <li
              key={ed.school}
              className="group relative border-b border-paper/15 py-5 sm:border-b-0 sm:border-l sm:px-6 sm:first:border-l-0 sm:first:pl-0"
            >
              <span className="absolute top-0 left-0 h-[2px] w-0 bg-signal transition-all duration-500 group-hover:w-full" />
              <div className="flex items-baseline justify-between gap-3">
                <span className="label text-paper/50">{ed.span}</span>
                <span className="font-news text-[15px] text-signal italic">{ed.grade}</span>
              </div>
              <h3 className="mt-3 font-display text-[18px] leading-tight font-bold tracking-[-.02em]">
                {ed.degree}
              </h3>
              <p className="mt-1 font-news text-[17px] text-paper/70 italic">{ed.school}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      className="relative scroll-mt-4 overflow-hidden border-t border-paper/15 px-5 pt-24 pb-10 md:px-10 md:pt-28"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 bottom-16 font-deva text-[clamp(160px,30vw,460px)] leading-none text-paper/[0.05] select-none"
      >
        नमस्ते
      </span>
      <p className="label text-signal">{copy.contactLabel}</p>
      <a
        href={links[1].url}
        target="_blank"
        rel="noopener"
        className="group relative mt-4 block w-fit font-display text-[clamp(72px,16vw,250px)] leading-[.8] font-black tracking-[-.055em] uppercase transition-colors hover:text-signal"
      >
        {copy.contactAction}
        <span className="ml-[0.12em] inline-block transition-transform duration-300 group-hover:translate-x-4">
          →
        </span>
      </a>
      <div className="relative mt-16 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-paper/25 pt-5 label">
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
        <span className="opacity-50 sm:ml-auto">{copy.footerNote}</span>
      </div>
    </section>
  );
}
