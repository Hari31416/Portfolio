import { useLayoutEffect, useRef, useState } from "react";
import { person, projects, tokens, type Category } from "../data/content";
import { isTouch } from "../lib/motion";

interface Arc {
  key: string;
  d: string;
  w: number;
  x: number;
  y: number;
}

interface Props {
  active: Category | null;
  onPick: (c: Category) => void;
}

// Hero: big words act as query tokens; arcs show which projects each one "attends" to.
export default function AttentionMap({ active, onPick }: Props) {
  const [arcs, setArcs] = useState<Arc[]>([]);
  const boxRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<Partial<Record<Category, HTMLSpanElement | null>>>({});
  const rowRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useLayoutEffect(() => {
    const draw = () => {
      const box = boxRef.current;
      if (!box || !active || innerWidth < 1024) return setArcs([]);
      const b = box.getBoundingClientRect();
      const w = wordRefs.current[active]?.getBoundingClientRect();
      if (!w) return;
      const x1 = w.right - b.left + 16;
      const y1 = w.top + w.height / 2 - b.top;
      const out: Arc[] = [];
      for (const p of projects) {
        if (!p.cats.includes(active)) continue;
        const r = rowRefs.current[p.id]?.getBoundingClientRect();
        if (!r) continue;
        const x2 = r.left - b.left - 12;
        const y2 = r.top + 34 - b.top;
        const mx = x1 + (x2 - x1) * 0.55;
        out.push({
          key: p.id,
          d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`,
          w: p.cats[0] === active ? 3 : 1.25,
          x: x2,
          y: y2,
        });
      }
      setArcs(out);
    };
    draw();
    addEventListener("resize", draw);
    document.fonts?.ready.then(draw);
    return () => removeEventListener("resize", draw);
  }, [active]);

  const verb = isTouch() ? "Tap" : "Hover";

  return (
    <div id="atlas" ref={boxRef} className="paper relative scroll-mt-4">
      <svg
        className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {arcs.map((a, i) => (
          <g key={`${active}-${a.key}`}>
            <path
              d={a.d}
              pathLength={1}
              fill="none"
              stroke="var(--color-signal)"
              strokeWidth={a.w}
              className="arc"
              style={{ animationDelay: `${i * 70}ms` }}
            />
            <circle
              cx={a.x}
              cy={a.y}
              r={a.w + 2}
              fill="var(--color-signal)"
              className="arc-dot"
              style={{ animationDelay: `${i * 70 + 450}ms` }}
            />
          </g>
        ))}
      </svg>

      <div className="grid gap-12 px-4 pt-10 pb-16 md:px-8 md:pt-14 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-24 lg:pb-24">
        <div className="lg:sticky lg:top-10 lg:self-start">
          <p className="max-w-[30ch] font-news text-[clamp(22px,2.4vw,32px)] leading-snug animate-[up_.7s_both]">
            Hi, I'm <span className="italic">{person.name}</span>, an AI engineer in {person.where}.
            I build
          </p>
          <h1 className="mt-4 font-display text-[clamp(58px,9.2vw,150px)] leading-[.88] font-black tracking-[-.045em] uppercase">
            {tokens.map((t, i) => (
              <span
                key={t.cat}
                className="block animate-[up_.8s_both]"
                style={{ animationDelay: `${120 + i * 80}ms` }}
              >
                <span
                  ref={(el) => {
                    wordRefs.current[t.cat] = el;
                  }}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active === t.cat}
                  onMouseEnter={() => onPick(t.cat)}
                  onFocus={() => onPick(t.cat)}
                  onClick={() => onPick(t.cat)}
                  className={`cursor-pointer outline-none transition-colors duration-300 focus-visible:underline ${
                    active === t.cat ? "text-signal" : active ? "text-ink/25" : ""
                  }`}
                >
                  {t.word}
                  {i === tokens.length - 1 && <span className="text-signal">.</span>}
                </span>
              </span>
            ))}
          </h1>
          <p className="label mt-8 text-ink/60">
            {verb} a word to see what it attends to <span className="lg:hidden">↓</span>
            <span className="hidden lg:inline">→</span>
          </p>
        </div>

        <ol className="relative z-0 border-t-2 border-ink">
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
                  className={`group grid grid-cols-[28px_1fr] items-baseline gap-3 border-b border-ink/20 py-4 transition-all duration-300 ${
                    on
                      ? "border-l-2 border-l-signal pl-3 opacity-100 lg:border-l-0 lg:pl-0"
                      : "opacity-40 hover:opacity-75"
                  }`}
                >
                  <span className="font-news text-[15px] text-ink/50 italic tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="flex items-baseline justify-between gap-4">
                      <span className="font-display text-[clamp(18px,1.8vw,25px)] font-bold tracking-[-.02em] transition-colors group-hover:text-signal">
                        {p.name}
                      </span>
                      <span className="shrink-0 font-news text-[17px] whitespace-nowrap text-signal italic">
                        {p.stat ?? (
                          <span className="inline-block not-italic transition-transform group-hover:translate-x-1 group-hover:-translate-y-1">
                            ↗
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="mt-1 block max-w-[44ch] font-news text-[16.5px] leading-snug text-ink/70">
                      {p.line}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
