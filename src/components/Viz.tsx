import { useEffect, useMemo, useRef, useState } from "react";

// One small live drawing per project. All SVG at 300x200, coloured with currentColor.

const S = "currentColor";

function useTick(ms: number, n: number) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [ms, n]);
  return i;
}

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

// An agent walks a plan across a grid, ticking off steps.
function Agent() {
  const path = "M30,170 H90 V110 H150 V50 H210 V110 H270";
  const stops: [number, number][] = [
    [90, 110],
    [150, 50],
    [210, 110],
    [270, 110],
  ];
  return (
    <svg viewBox="0 0 300 200">
      {Array.from({ length: 11 }, (_, x) =>
        Array.from({ length: 7 }, (_, y) => (
          <circle
            key={`${x}-${y}`}
            cx={30 + x * 24}
            cy={26 + y * 24}
            r={1.1}
            fill={S}
            opacity={0.3}
          />
        )),
      )}
      <path d={path} fill="none" stroke={S} strokeWidth={2} strokeDasharray="4 6" opacity={0.5} />
      {stops.map(([x, y], i) => (
        <rect
          key={i}
          x={x - 7}
          y={y - 7}
          width={14}
          height={14}
          fill="none"
          stroke={S}
          strokeWidth={2}
        >
          <animate
            attributeName="fill"
            values="transparent;transparent;var(--color-signal);var(--color-signal)"
            keyTimes={`0;${(i + 1) / 5};${(i + 1) / 5 + 0.01};1`}
            dur="5s"
            repeatCount="indefinite"
          />
        </rect>
      ))}
      <circle r={8} fill="var(--color-signal)">
        <animateMotion
          dur="5s"
          repeatCount="indefinite"
          path={path}
          keyPoints="0;1;1"
          keyTimes="0;.85;1"
          calcMode="linear"
        />
      </circle>
    </svg>
  );
}

// Speech in, speech out: a live equaliser.
function Voice() {
  return (
    <svg viewBox="0 0 300 200">
      {Array.from({ length: 36 }, (_, i) => {
        const h = 20 + 70 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21));
        return (
          <rect key={i} x={14 + i * 7.8} y={100 - h / 2} width={3.6} height={h} rx={1.8} fill={S}>
            <animate
              attributeName="height"
              values={`${h};${h * 0.25};${h * 1.2};${h}`}
              dur={`${1.1 + (i % 5) * 0.17}s`}
              repeatCount="indefinite"
            />
            <animate
              attributeName="y"
              values={`${100 - h / 2};${100 - h * 0.125};${100 - h * 0.6};${100 - h / 2}`}
              dur={`${1.1 + (i % 5) * 0.17}s`}
              repeatCount="indefinite"
            />
          </rect>
        );
      })}
    </svg>
  );
}

// A model shrinking: 1.9 GB of blocks compacts to 1.05 GB.
function Shrink() {
  const cols = 19;
  return (
    <svg viewBox="0 0 300 200">
      {Array.from({ length: cols * 6 }, (_, k) => {
        const c = k % cols,
          r = Math.floor(k / cols);
        const keep = c < 10.5;
        return (
          <rect
            key={k}
            x={18 + c * 14}
            y={42 + r * 14}
            width={11}
            height={11}
            fill={keep ? S : "none"}
            stroke={S}
            strokeWidth={1}
          >
            {!keep && (
              <animate
                attributeName="opacity"
                values="1;1;0;0;1"
                keyTimes="0;.3;.45;.9;1"
                dur="4s"
                repeatCount="indefinite"
                begin={`${(c - 10) * 0.05}s`}
              />
            )}
          </rect>
        );
      })}
      <text x={18} y={150} fill={S} fontSize={14} fontFamily="Unbounded" fontWeight={700}>
        1.9 GB → 1.05 GB
      </text>
    </svg>
  );
}

// Semantic search: the query follows your cursor and finds its five nearest neighbours.
function Search() {
  const pts = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 70 }, () => [16 + r() * 268, 16 + r() * 168] as const);
  }, []);
  const [q, setQ] = useState<[number, number]>([150, 100]);
  const ref = useRef<SVGSVGElement>(null);
  const t = useTick(1600, 1000);
  useEffect(() => {
    // Drift on its own until touched.
    if (ref.current?.dataset.touched) return;
    setQ([150 + Math.cos(t * 1.3) * 90, 100 + Math.sin(t * 0.9) * 55]);
  }, [t]);
  const near = [...pts]
    .map((p) => [p, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2] as const)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 5)
    .map((x) => x[0]);
  return (
    <svg
      ref={ref}
      viewBox="0 0 300 200"
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        e.currentTarget.dataset.touched = "1";
        setQ([((e.clientX - b.left) / b.width) * 300, ((e.clientY - b.top) / b.height) * 200]);
      }}
    >
      {pts.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={2.2}
          fill={S}
          opacity={near.some((n) => n[0] === x) ? 1 : 0.35}
        />
      ))}
      {near.map(([x, y], i) => (
        <line
          key={i}
          x1={q[0]}
          y1={q[1]}
          x2={x}
          y2={y}
          stroke="var(--color-signal)"
          strokeWidth={1.4}
          className="transition-all duration-700"
        />
      ))}
      <circle
        cx={q[0]}
        cy={q[1]}
        r={7}
        fill="var(--color-signal)"
        className="transition-all duration-700"
      />
    </svg>
  );
}

// One letter, many scripts.
const scripts = [
  ["अ", "Devanagari"],
  ["অ", "Bengali"],
  ["ਅ", "Gurmukhi"],
  ["અ", "Gujarati"],
  ["ଅ", "Odia"],
  ["அ", "Tamil"],
  ["అ", "Telugu"],
  ["ಅ", "Kannada"],
  ["അ", "Malayalam"],
];
function Scripts() {
  const i = useTick(1100, scripts.length);
  return (
    <div className="relative flex h-full items-center justify-center">
      <span
        key={i}
        className="font-indic text-[clamp(110px,11vw,150px)] leading-none animate-[pop_.5s_both]"
      >
        {scripts[i][0]}
      </span>
      <span className="label absolute bottom-2 left-0 opacity-60">{scripts[i][1]}</span>
      <span className="label absolute right-0 bottom-2 opacity-60">
        {i + 1}/{scripts.length}
      </span>
    </div>
  );
}

// The reasoning trace gets compressed from verbose to telegraphic.
const long =
  "To find the total amount of money they have, first I need to calculate how much Sarah has. Sarah has $10. Then Mark...";
function Grug() {
  const t = useTick(60, 160);
  const shown = t < 70 ? long.slice(0, Math.min(long.length, t * 2)) : "";
  const short = t >= 80 ? "Sarah 10. Mark 30. Total 40.".slice(0, (t - 80) * 0.6) : "";
  return (
    <div className="flex h-full flex-col justify-center font-news text-[19px] leading-snug">
      <p
        className={`transition-opacity duration-300 ${t >= 62 && t < 70 ? "line-through opacity-40" : "opacity-60"}`}
      >
        {shown}
        {t < 62 && <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-current" />}
      </p>
      <p className="font-display text-[26px] font-black tracking-[-.03em] text-signal uppercase">
        {short}
      </p>
    </div>
  );
}

// Documents become vectors without leaving the tab.
function Rag() {
  return (
    <svg viewBox="0 0 300 200">
      <rect x={14} y={14} width={272} height={172} rx={10} fill="none" stroke={S} strokeWidth={2} />
      <line x1={14} y1={36} x2={286} y2={36} stroke={S} strokeWidth={1.5} />
      {[28, 40, 52].map((x) => (
        <circle key={x} cx={x} cy={25} r={3} fill={S} opacity={0.5} />
      ))}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={40}
            y={60 + i * 34}
            width={44}
            height={24}
            fill="none"
            stroke={S}
            strokeWidth={1.5}
          />
          {[0, 1, 2].map((j) => (
            <line
              key={j}
              x1={46}
              x2={78 - j * 8}
              y1={67 + i * 34 + j * 5}
              y2={67 + i * 34 + j * 5}
              stroke={S}
            />
          ))}
          <circle r={3.5} fill="var(--color-signal)">
            <animateMotion
              dur="2.4s"
              begin={`${i * 0.8}s`}
              repeatCount="indefinite"
              path={`M86,${72 + i * 34} C150,${72 + i * 34} 160,110 214,110`}
            />
          </circle>
        </g>
      ))}
      <ellipse cx={240} cy={86} rx={26} ry={8} fill="none" stroke={S} strokeWidth={1.5} />
      <path d="M214,86 V134 A26,8 0 0 0 266,134 V86" fill="none" stroke={S} strokeWidth={1.5} />
      <text x={240} y={116} textAnchor="middle" fontSize={7.5} fill={S} fontFamily="Unbounded">
        pgvector
      </text>
    </svg>
  );
}

// Three sources feed a sealed sandbox.
function Analyst() {
  const src = ["DOCS", "SQL", "SHEETS"];
  return (
    <svg viewBox="0 0 300 200">
      {src.map((s, i) => {
        const y = 40 + i * 60;
        const p = `M84,${y} C140,${y} 150,100 196,100`;
        return (
          <g key={s}>
            <text x={20} y={y + 4} fontSize={12} fontWeight={700} fill={S} fontFamily="Unbounded">
              {s}
            </text>
            <path d={p} fill="none" stroke={S} strokeWidth={1.2} opacity={0.5} />
            <circle r={4} fill="var(--color-signal)">
              <animateMotion dur="1.8s" begin={`${i * 0.6}s`} repeatCount="indefinite" path={p} />
            </circle>
          </g>
        );
      })}
      <rect x={198} y={62} width={84} height={76} fill="none" stroke={S} strokeWidth={2.5} />
      <rect
        x={206}
        y={70}
        width={68}
        height={60}
        fill="none"
        stroke={S}
        strokeWidth={1}
        strokeDasharray="3 3"
      />
      <text
        x={240}
        y={104}
        textAnchor="middle"
        fontSize={11}
        fill={S}
        fontFamily="Unbounded"
        fontWeight={700}
      >
        microVM
      </text>
    </svg>
  );
}

// 67.6% of the model goes away.
function Squeeze() {
  const cells = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 100 }, (_, i) => ({ i, gone: 0 }))
      .map((c) => ({ ...c, k: r() }))
      .sort((a, b) => a.k - b.k)
      .map((c, rank) => ({ i: c.i, gone: rank < 68 }));
  }, []);
  return (
    <svg viewBox="0 0 300 200">
      {cells
        .sort((a, b) => a.i - b.i)
        .map(({ i, gone }) => (
          <rect
            key={i}
            x={75 + (i % 10) * 15.5}
            y={22 + Math.floor(i / 10) * 15.5}
            width={12}
            height={12}
            fill={S}
          >
            {gone && (
              <animate
                attributeName="opacity"
                values="1;1;.08;.08;1"
                keyTimes="0;.25;.4;.9;1"
                dur="4.5s"
                begin={`${(i % 10) * 0.04}s`}
                repeatCount="indefinite"
              />
            )}
          </rect>
        ))}
    </svg>
  );
}

// A local folder ships to a remote GPU.
function Ship() {
  return (
    <svg viewBox="0 0 300 200">
      <rect x={20} y={70} width={70} height={46} rx={4} fill="none" stroke={S} strokeWidth={2} />
      <path d="M10,124 H100" stroke={S} strokeWidth={2} />
      <text x={55} y={98} textAnchor="middle" fontSize={10} fill={S} fontFamily="Unbounded">
        local
      </text>
      <path
        id="ship"
        d="M100,93 C150,30 170,30 212,93"
        fill="none"
        stroke={S}
        strokeDasharray="3 5"
        opacity={0.6}
      />
      <rect x={-7} y={-7} width={14} height={14} fill="var(--color-signal)">
        <animateMotion
          dur="2.2s"
          repeatCount="indefinite"
          rotate="auto"
          path="M100,93 C150,30 170,30 212,93"
        />
      </rect>
      <rect x={214} y={62} width={64} height={62} fill="none" stroke={S} strokeWidth={2} />
      <rect x={228} y={76} width={36} height={34} fill={S} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} stroke={S} strokeWidth={2}>
          <line x1={226 + i * 13} x2={226 + i * 13} y1={54} y2={62} />
          <line x1={226 + i * 13} x2={226 + i * 13} y1={124} y2={132} />
        </g>
      ))}
      <text x={246} y={152} textAnchor="middle" fontSize={10} fill={S} fontFamily="Unbounded">
        Kaggle GPU
      </text>
    </svg>
  );
}

const map: Record<string, () => React.ReactElement> = {
  "browser-agents": Agent,
  webvoice: Voice,
  indictrans2: Shrink,
  "search-anything": Search,
  "indic-utils": Scripts,
  grug: Grug,
  "browser-rag": Rag,
  "agentic-analyst": Analyst,
  bodhan: Squeeze,
  kagglex: Ship,
};

export default function Viz({ id }: { id: string }) {
  const C = map[id];
  return C ? <C /> : null;
}
