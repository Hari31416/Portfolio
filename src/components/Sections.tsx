import { links, person, ticker, work } from "../data/content";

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

export function DayJob() {
  return (
    <section id="day-job" className="scroll-mt-4 bg-ink px-4 py-16 text-paper md:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="font-display text-[clamp(40px,6.5vw,96px)] leading-[.9] font-black tracking-[-.045em] uppercase">
          Day job:
          <br />
          AI for <span className="text-signal">government.</span>
        </h2>
        <p className="max-w-[34ch] font-news text-xl italic opacity-75">
          {person.now}. Before that, {person.before}. Studied at {person.studied}.
        </p>
      </div>
      <ol className="mt-12 grid border-t border-paper/15 sm:grid-cols-2 md:mt-16 lg:grid-cols-5">
        {work.map((w, i) => (
          <li
            key={w.name}
            className="group relative border-b border-paper/15 py-7 transition-colors sm:pr-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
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
