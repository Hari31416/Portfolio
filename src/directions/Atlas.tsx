import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { dayJob, links, person, projects, type Category } from "../data/content";

// Direction C: a light poster. Hovering a word draws "attention" arcs to the projects it relates to.

const tokens: { word: string; cat: Category }[] = [
  { word: "agents", cat: "agents" },
  { word: "search", cat: "retrieval" },
  { word: "voices", cat: "indic" },
  { word: "tiny models", cat: "inference" },
];

interface Arc {
  d: string;
  w: number;
  key: string;
}

export default function Atlas() {
  const [active, setActive] = useState<Category | null>(null);
  const [auto, setAuto] = useState(true);
  const [arcs, setArcs] = useState<Arc[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Record<string, HTMLSpanElement | null>>({});
  const rowRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  // Cycle through tokens until the visitor takes over.
  useEffect(() => {
    if (!auto) return;
    let i = 0;
    setActive(tokens[0].cat);
    const t = setInterval(() => setActive(tokens[++i % tokens.length].cat), 2400);
    return () => clearInterval(t);
  }, [auto]);

  useLayoutEffect(() => {
    const draw = () => {
      const box = boxRef.current;
      if (!box || !active || innerWidth < 900) return setArcs([]);
      const b = box.getBoundingClientRect();
      const tok = tokens.find((t) => t.cat === active)!;
      const w = wordRefs.current[tok.cat]?.getBoundingClientRect();
      if (!w) return;
      const x1 = w.right - b.left + 14;
      const y1 = w.top + w.height / 2 - b.top;
      const out: Arc[] = [];
      projects.forEach((p) => {
        if (!p.cats.includes(active)) return;
        const r = rowRefs.current[p.id]?.getBoundingClientRect();
        if (!r) return;
        const x2 = r.left - b.left - 10;
        const y2 = r.top + r.height / 2 - b.top;
        const mx = (x1 + x2) / 2;
        out.push({
          key: p.id,
          d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`,
          w: p.cats[0] === active ? 3 : 1.5,
        });
      });
      setArcs(out);
    };
    draw();
    addEventListener("resize", draw);
    return () => removeEventListener("resize", draw);
  }, [active]);

  return (
    <div className="min-h-screen bg-[#efebe1] text-[#121110] selection:bg-[#ff4a1c] selection:text-white">
      <style>{`
        @keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
        @keyframes up{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
        .arc{stroke-dasharray:1;stroke-dashoffset:1;animation:draw .7s cubic-bezier(.2,.8,.2,1) forwards}
        .paper{background-image:radial-gradient(rgba(0,0,0,.05) 1px,transparent 1px);background-size:4px 4px}
      `}</style>

      <header className="flex items-center justify-between border-b-2 border-[#121110] px-4 py-3 font-mono text-[11.5px] tracking-[.15em] uppercase md:px-8">
        <span>{person.name}</span>
        <span className="hidden sm:inline">{person.role} — {person.where}</span>
        <a href="#hi" className="underline decoration-2 underline-offset-4 hover:text-[#ff4a1c]">Contact</a>
      </header>

      <div ref={boxRef} className="paper relative">
        <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible" aria-hidden="true">
          {arcs.map((a, i) => (
            <path
              key={`${active}-${a.key}`}
              d={a.d}
              pathLength={1}
              fill="none"
              stroke="#ff4a1c"
              strokeWidth={a.w}
              className="arc"
              style={{ animationDelay: `${i * 70}ms` }}
            />
          ))}
        </svg>

        <div className="grid gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24">
          {/* words */}
          <div className="lg:sticky lg:top-8 lg:self-start">
            <p className="font-mono text-[11.5px] tracking-[.2em] uppercase animate-[up_.7s_both]">I build</p>
            <h1 className="mt-2 font-display text-[clamp(52px,9.5vw,150px)] leading-[.88] font-black tracking-[-.04em] uppercase">
              {tokens.map((t, i) => (
                <span key={t.cat} className="block animate-[up_.8s_both]" style={{ animationDelay: `${80 + i * 80}ms` }}>
                  <span
                    ref={(el) => {
                      wordRefs.current[t.cat] = el;
                    }}
                    onMouseEnter={() => {
                      setAuto(false);
                      setActive(t.cat);
                    }}
                    onClick={() => {
                      setAuto(false);
                      setActive(t.cat);
                    }}
                    className={`cursor-pointer transition-colors duration-300 ${active === t.cat ? "text-[#ff4a1c]" : active ? "text-[#121110]/20" : ""}`}
                  >
                    {t.word}
                  </span>
                </span>
              ))}
            </h1>
            <p className="mt-8 max-w-[38ch] font-news text-[clamp(19px,1.8vw,24px)] leading-snug italic">
              Hover a word to see what it attends to. The same idea sits inside every transformer.
            </p>
          </div>

          {/* index */}
          <ol className="relative z-0 border-t-2 border-[#121110]">
            {projects.map((p, i) => {
              const on = active ? p.cats.includes(active) : true;
              return (
                <li key={p.id}>
                  <a
                    ref={(el) => {
                      rowRefs.current[p.id] = el;
                    }}
                    href={p.url}
                    target="_blank"
                    rel="noopener"
                    className={`group grid grid-cols-[34px_1fr_auto] items-baseline gap-3 border-b border-[#121110]/25 py-4 transition-opacity duration-300 ${on ? "opacity-100" : "opacity-25"}`}
                  >
                    <span className="font-mono text-[11px] text-[#121110]/50">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="font-display text-[clamp(18px,1.9vw,26px)] font-bold tracking-[-.02em] group-hover:text-[#ff4a1c]">
                        {p.name}
                      </span>
                      <span className="mt-1 block max-w-[44ch] font-news text-[16px] leading-snug text-[#121110]/70">{p.line}</span>
                    </span>
                    <span className="text-right font-mono text-[11.5px] whitespace-nowrap text-[#ff4a1c]">{p.stat ?? "↗"}</span>
                  </a>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* day job */}
      <section className="bg-[#121110] px-4 py-20 text-[#efebe1] md:px-8 md:py-28">
        <p className="font-mono text-[11.5px] tracking-[.2em] uppercase opacity-60">Day job — {person.now}</p>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {dayJob.map((d) => (
            <div key={d.unit}>
              <div className="font-display text-[clamp(96px,14vw,220px)] leading-[.8] font-black tracking-[-.06em] text-[#ff4a1c]">{d.n}</div>
              <div className="mt-4 font-display text-xl font-bold uppercase">{d.unit}</div>
              <div className="font-news text-lg italic opacity-70">{d.text}</div>
            </div>
          ))}
        </div>
      </section>

      {/* contact */}
      <section id="hi" className="px-4 py-24 md:px-8">
        <a
          href={links[1].url}
          target="_blank"
          rel="noopener"
          className="block font-display text-[clamp(64px,15vw,240px)] leading-[.8] font-black tracking-[-.05em] uppercase hover:text-[#ff4a1c]"
        >
          Say hi →
        </a>
        <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t-2 border-[#121110] pt-5 font-mono text-[12px] tracking-[.15em] uppercase">
          {links.map((l) => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener" className="hover:text-[#ff4a1c]">
              {l.label} ↗
            </a>
          ))}
          <span className="ml-auto opacity-50">© 2026</span>
        </div>
      </section>
    </div>
  );
}
