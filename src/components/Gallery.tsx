import { useEffect, useRef, useState } from "react";
import { copy, projects } from "../data/content";
import Viz from "./Viz";

function Card({ i, p }: { i: number; p: (typeof projects)[number] }) {
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener"
      className="group relative flex h-full w-full shrink-0 flex-col border border-paper/15 bg-ink p-5 transition-colors duration-500 hover:border-signal lg:w-[min(440px,34vw)] lg:p-7"
    >
      <div className="flex items-baseline justify-between">
        <span className="font-news text-[15px] text-paper/50 italic">
          {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
        </span>
        <span className="font-news text-[17px] text-signal italic">{p.stat ?? ""}</span>
      </div>
      <div className="my-5 aspect-[3/2] text-paper/85 transition-colors duration-500 group-hover:text-paper lg:my-auto">
        <Viz id={p.id} />
      </div>
      <h3 className="font-display text-[clamp(22px,2vw,30px)] leading-tight font-black tracking-[-.03em] uppercase">
        {p.name}
        <span className="ml-2 inline-block text-signal transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
          ↗
        </span>
      </h3>
      <p className="mt-2 font-news text-[18px] leading-snug text-paper/70">{p.line}</p>
      <p className="label mt-5 text-paper/45">{p.tags.join("  ·  ")}</p>
    </a>
  );
}

// Desktop: the section pins and the cards travel sideways as you scroll down.
export default function Gallery() {
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [h, setH] = useState<number | undefined>();
  const [x, setX] = useState(0);
  const [prog, setProg] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (innerWidth < 1024 || !track.current) return setH(undefined);
      const extra = track.current.scrollWidth - innerWidth;
      setH(innerHeight + Math.max(0, extra));
    };
    const on = () => {
      if (innerWidth < 1024 || !outer.current || !track.current) return setX(0);
      const r = outer.current.getBoundingClientRect();
      const span = r.height - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / span));
      setProg(p);
      setX(-p * (track.current.scrollWidth - innerWidth));
    };
    measure();
    on();
    addEventListener("resize", measure);
    addEventListener("scroll", on, { passive: true });
    document.fonts?.ready.then(measure);
    return () => {
      removeEventListener("resize", measure);
      removeEventListener("scroll", on);
    };
  }, []);

  return (
    <section id="work" ref={outer} style={{ height: h }} className="relative">
      <div className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-hidden">
        <div className="flex items-end justify-between gap-6 px-5 pt-10 pb-8 md:px-10 lg:pt-20 lg:pb-6">
          <div>
            <p className="label mb-4 text-signal">{copy.projectsLabel}</p>
            <h2 className="font-display text-[clamp(40px,5.2vw,84px)] leading-[.9] font-black tracking-[-.045em] uppercase">
              {copy.projectsTitleTop}
              <br />
              <span className="font-news font-normal tracking-[-.02em] normal-case italic">
                {copy.projectsTitleAccent}
              </span>
            </h2>
          </div>
          <div className="hidden w-48 lg:block">
            <p className="label mb-2 text-paper/50">Scroll to browse</p>
            <div className="h-[2px] bg-paper/15">
              <div className="h-full bg-signal" style={{ width: `${prog * 100}%` }} />
            </div>
          </div>
        </div>
        <div
          ref={track}
          style={{ transform: `translate3d(${x}px,0,0)` }}
          className="grid gap-4 px-5 pb-16 will-change-transform sm:grid-cols-2 md:px-10 lg:flex lg:min-h-0 lg:flex-1 lg:gap-5 lg:pb-10"
        >
          {projects.map((p, i) => (
            <Card key={p.id} i={i} p={p} />
          ))}
          <div className="hidden w-[30vw] shrink-0 flex-col justify-center lg:flex">
            <p className="font-news text-[28px] leading-snug text-paper/70 italic">
              {copy.projectsEnd}
            </p>
            <a
              href="https://github.com/hari31416"
              target="_blank"
              rel="noopener"
              className="label mt-4 text-signal"
            >
              github.com/hari31416 ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
