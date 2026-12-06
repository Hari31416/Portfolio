import { useEffect, useMemo, useRef, useState } from "react";
import { prefersReducedMotion } from "../lib/motion";

// One interactive live drawing per project. All SVG at 300x200, coloured with currentColor.

const S = "currentColor";
type Pt = [number, number];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

function svgPt(e: React.PointerEvent<SVGSVGElement>): Pt {
  const b = e.currentTarget.getBoundingClientRect();
  return [((e.clientX - b.left) / b.width) * 300, ((e.clientY - b.top) / b.height) * 200];
}

function boxPct(e: React.PointerEvent<HTMLElement>): Pt {
  const b = e.currentTarget.getBoundingClientRect();
  return [clamp((e.clientX - b.left) / b.width, 0, 1), clamp((e.clientY - b.top) / b.height, 0, 1)];
}

function cubicPt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): { x: number; y: number; deg: number } {
  const u = 1 - t;
  const x = u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0];
  const y = u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1];
  const dx =
    3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy =
    3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  return { x, y, deg: (Math.atan2(dy, dx) * 180) / Math.PI };
}

function useTick(ms: number, n: number, active = true) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    const t = setInterval(() => setI((v) => (v + 1) % n), ms);
    return () => clearInterval(t);
  }, [ms, n, active]);
  return i;
}

function useClock(periodMs: number, active = true) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!active || prefersReducedMotion()) return;
    let raf = 0;
    let t0: number | null = null;
    const step = (now: number) => {
      if (t0 === null) t0 = now;
      const elapsed = Math.max(0, now - t0);
      setPhase((elapsed % periodMs) / periodMs);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [periodMs, active]);
  return phase;
}

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

// An agent walks a plan across a grid, or steers to the node under your cursor.
const agentRoute: Pt[] = [
  [30, 170],
  [90, 170],
  [90, 110],
  [150, 110],
  [150, 50],
  [210, 50],
  [210, 110],
  [270, 110],
];
const agentStops: Pt[] = [
  [90, 110],
  [150, 50],
  [210, 110],
  [270, 110],
];
const agentPath = "M30,170 H90 V110 H150 V50 H210 V110 H270";

function Agent() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(5000, ptr === null);

  let orb: Pt = [150, 50];
  let reached = 2;
  let customPath = "";

  if (ptr) {
    const gx = clamp(Math.round((ptr[0] - 30) / 24), 0, 10);
    const gy = clamp(Math.round((ptr[1] - 26) / 24), 0, 6);
    orb = [30 + gx * 24, 26 + gy * 24];
    customPath = `M150,110 H${orb[0]} V${orb[1]}`;
  } else if (!prefersReducedMotion()) {
    const u = clamp(phase / 0.85, 0, 1);
    const segs = agentRoute.length - 1;
    const f = u * segs;
    const idx = clamp(Math.floor(f), 0, segs - 1);
    const local = f - idx;
    const a = agentRoute[idx];
    const b = agentRoute[idx + 1];
    orb = [a[0] + (b[0] - a[0]) * local, a[1] + (b[1] - a[1]) * local];
    reached = u >= 0.99 ? 4 : Math.floor(u * 4);
  }

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {Array.from({ length: 11 }, (_, x) =>
        Array.from({ length: 7 }, (_, y) => {
          const dx = 30 + x * 24;
          const dy = 26 + y * 24;
          const d = ptr ? Math.hypot(dx - orb[0], dy - orb[1]) : Infinity;
          const hot = d < 40;
          return (
            <circle
              key={`${x}-${y}`}
              cx={dx}
              cy={dy}
              r={hot ? 2.1 : 1.1}
              fill={hot ? "var(--color-signal)" : S}
              opacity={hot ? Math.max(0.4, 1 - d / 50) : 0.3}
            />
          );
        }),
      )}
      <path
        d={agentPath}
        fill="none"
        stroke={S}
        strokeWidth={2}
        strokeDasharray="4 6"
        opacity={ptr ? 0.25 : 0.5}
      />
      {customPath && (
        <path
          d={customPath}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={2}
          strokeDasharray="4 5"
        />
      )}
      {agentStops.map(([x, y], i) => {
        const hit = ptr ? Math.hypot(x - orb[0], y - orb[1]) < 14 : i < reached;
        return (
          <rect
            key={i}
            x={x - 7}
            y={y - 7}
            width={14}
            height={14}
            fill={hit ? "var(--color-signal)" : "none"}
            stroke={hit ? "var(--color-signal)" : S}
            strokeWidth={2}
            opacity={ptr && !hit ? 0.45 : 1}
          />
        );
      })}
      {ptr && (
        <circle
          cx={orb[0]}
          cy={orb[1]}
          r={13}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={1.2}
          opacity={0.45}
        />
      )}
      <circle cx={orb[0]} cy={orb[1]} r={8} fill="var(--color-signal)" />
    </svg>
  );
}

// Speech in, speech out: a live equaliser that reacts to cursor frequency and gain.
function Voice() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(2400, ptr === null);
  const reduced = prefersReducedMotion();

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {Array.from({ length: 36 }, (_, i) => {
        const bx = 14 + i * 7.8;
        const base = 20 + 70 * Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21));
        let h = base;
        let hot = false;
        if (ptr) {
          const dist = Math.abs(bx - ptr[0]);
          const focus = Math.exp(-(dist * dist) / 1400);
          const gain = 0.55 + 1.15 * (1 - ptr[1] / 200);
          h = clamp(base * (0.4 + 1.2 * focus * gain), 10, 154);
          hot = dist < 34;
        } else if (!reduced) {
          const wave = 0.68 + 0.45 * Math.sin(phase * Math.PI * 2 * (1 + (i % 3)) + i * 0.7);
          h = clamp(base * wave, 12, 130);
        }
        return (
          <rect
            key={i}
            x={bx}
            y={100 - h / 2}
            width={3.6}
            height={h}
            rx={1.8}
            fill={hot ? "var(--color-signal)" : S}
            opacity={ptr && !hot ? 0.5 : 1}
          />
        );
      })}
    </svg>
  );
}

// A model shrinking: scrub across the blocks to inspect 1.90 GB -> 1.05 GB compaction.
function Shrink() {
  const cols = 19;
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(4000, ptr === null);
  const reduced = prefersReducedMotion();

  let cutoff = 10.5;
  if (ptr) {
    cutoff = clamp((ptr[0] - 18) / 14, 4, 19);
  } else if (!reduced) {
    const wave = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2);
    cutoff = 10.5 + wave * 8.5;
  }

  const gb = ((1.9 * cutoff) / cols).toFixed(2);
  const frontier = Math.min(cols - 1, Math.floor(cutoff));

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {Array.from({ length: cols * 6 }, (_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        const keep = c < cutoff;
        const edge = c === frontier;
        return (
          <rect
            key={k}
            x={18 + c * 14}
            y={42 + r * 14}
            width={11}
            height={11}
            fill={edge ? "var(--color-signal)" : keep ? S : "none"}
            stroke={edge ? "var(--color-signal)" : S}
            strokeWidth={1}
            opacity={keep || edge ? 1 : 0.22}
          />
        );
      })}
      {ptr && (
        <line
          x1={18 + cutoff * 14 - 1.5}
          y1={36}
          x2={18 + cutoff * 14 - 1.5}
          y2={132}
          stroke="var(--color-signal)"
          strokeWidth={1.4}
          strokeDasharray="3 3"
        />
      )}
      <text x={18} y={154} fill={S} fontSize={14} fontFamily="Unbounded" fontWeight={700}>
        1.90 GB → <tspan fill={ptr ? "var(--color-signal)" : S}>{gb} GB</tspan>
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
    if (ref.current?.dataset.touched || prefersReducedMotion()) return;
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
        e.currentTarget.dataset.touched = "1";
        setQ(svgPt(e));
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

// One letter, many scripts: cycles on its own or scrubs across 9 scripts with the pointer.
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
  const [ptrX, setPtrX] = useState<number | null>(null);
  const auto = useTick(1100, scripts.length, ptrX === null);
  const i = ptrX !== null ? clamp(Math.floor(ptrX * scripts.length), 0, scripts.length - 1) : auto;

  return (
    <div
      className="relative flex h-full items-center justify-center"
      onPointerMove={(e) => setPtrX(boxPct(e)[0])}
      onPointerLeave={() => setPtrX(null)}
    >
      <span
        key={i}
        className={`font-indic text-[clamp(110px,11vw,150px)] leading-none animate-[pop_.5s_both] transition-colors ${ptrX !== null ? "text-signal" : ""}`}
      >
        {scripts[i][0]}
      </span>
      <span
        className={`label absolute bottom-4 left-0 transition-opacity ${ptrX !== null ? "text-signal opacity-100" : "opacity-60"}`}
      >
        {scripts[i][1]}
      </span>
      <span className="label absolute right-0 bottom-4 opacity-60">
        {i + 1}/{scripts.length}
      </span>
      <div className="absolute inset-x-0 bottom-0 flex gap-1" aria-hidden="true">
        {scripts.map((_, idx) => (
          <span
            key={idx}
            className={`h-[2px] flex-1 transition-colors ${idx === i ? "bg-signal" : "bg-current opacity-20"}`}
          />
        ))}
      </div>
    </div>
  );
}

// The reasoning trace gets compressed from verbose to telegraphic.
const longTrace =
  "To find the total amount of money they have, first I need to calculate how much Sarah has. Sarah has $10. Then Mark...";
const shortTrace = "Sarah 10. Mark 30. Total 40.";

function Grug() {
  const [ptrX, setPtrX] = useState<number | null>(null);
  const t = useTick(60, 160, ptrX === null);

  let shown = longTrace;
  let strike = false;
  let short = "";
  let tok = 107;

  if (ptrX !== null) {
    strike = ptrX > 0.25;
    shown = ptrX < 0.72 ? longTrace : "";
    const p = clamp((ptrX - 0.3) / 0.6, 0, 1);
    short = shortTrace.slice(0, Math.round(shortTrace.length * p));
    tok = Math.round(160 - ptrX * 53);
  } else if (prefersReducedMotion()) {
    shown = "";
    short = shortTrace;
  } else {
    shown = t < 70 ? longTrace.slice(0, Math.min(longTrace.length, t * 2)) : "";
    strike = t >= 62 && t < 70;
    short = t >= 80 ? shortTrace.slice(0, (t - 80) * 0.6) : "";
    tok = t >= 80 ? 107 : 160;
  }

  return (
    <div
      className="relative flex h-full flex-col justify-center font-news text-[19px] leading-snug"
      onPointerMove={(e) => setPtrX(boxPct(e)[0])}
      onPointerLeave={() => setPtrX(null)}
    >
      <p
        className={`transition-opacity duration-300 ${strike ? "line-through opacity-40" : "opacity-60"}`}
      >
        {shown}
        {ptrX === null && !prefersReducedMotion() && t < 62 && (
          <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-0.5 bg-current" />
        )}
      </p>
      <p className="font-display text-[26px] font-black tracking-[-.03em] text-signal uppercase">
        {short}
      </p>
      {ptrX !== null && (
        <span className="label absolute right-0 bottom-0 opacity-60">{tok} tok</span>
      )}
    </div>
  );
}

// Documents become vectors without leaving the tab; hover docs or pgvector to probe.
function Rag() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(2400, ptr === null);
  const reduced = prefersReducedMotion();

  const onDb = ptr !== null && ptr[0] >= 195;
  const activeChunk = ptr !== null && !onDb ? clamp(Math.round((ptr[1] - 72) / 34), 0, 2) : -1;
  const manualT = ptr !== null && !onDb ? clamp((ptr[0] - 86) / 128, 0, 1) : 0;

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      <rect x={14} y={14} width={272} height={172} rx={10} fill="none" stroke={S} strokeWidth={2} />
      <line x1={14} y1={36} x2={286} y2={36} stroke={S} strokeWidth={1.5} />
      {[28, 40, 52].map((x) => (
        <circle key={x} cx={x} cy={25} r={3} fill={S} opacity={0.5} />
      ))}
      {[0, 1, 2].map((i) => {
        const y0 = 72 + i * 34;
        const hot = activeChunk === i || onDb;
        const t = activeChunk === i ? manualT : onDb ? 1 : reduced ? 0.5 : (phase + i / 3) % 1;
        const dot = cubicPt([86, y0], [150, y0], [160, 110], [214, 110], t);
        return (
          <g key={i}>
            <rect
              x={40}
              y={60 + i * 34}
              width={44}
              height={24}
              fill="none"
              stroke={hot ? "var(--color-signal)" : S}
              strokeWidth={hot ? 2 : 1.5}
              opacity={ptr && !hot ? 0.4 : 1}
            />
            {[0, 1, 2].map((j) => (
              <line
                key={j}
                x1={46}
                x2={78 - j * 8}
                y1={67 + i * 34 + j * 5}
                y2={67 + i * 34 + j * 5}
                stroke={hot ? "var(--color-signal)" : S}
                opacity={ptr && !hot ? 0.4 : 1}
              />
            ))}
            <path
              d={`M86,${y0} C150,${y0} 160,110 214,110`}
              fill="none"
              stroke={hot ? "var(--color-signal)" : S}
              strokeWidth={hot ? 1.4 : 0.9}
              strokeDasharray="3 4"
              opacity={hot ? 0.8 : 0.22}
            />
            <circle cx={dot.x} cy={dot.y} r={hot ? 4.5 : 3.5} fill="var(--color-signal)" />
          </g>
        );
      })}
      {onDb && (
        <circle
          cx={240}
          cy={110}
          r={36}
          fill="none"
          stroke="var(--color-signal)"
          strokeWidth={1.2}
          opacity={0.45}
        />
      )}
      <ellipse
        cx={240}
        cy={86}
        rx={26}
        ry={8}
        fill="none"
        stroke={onDb ? "var(--color-signal)" : S}
        strokeWidth={onDb ? 2 : 1.5}
      />
      <path
        d="M214,86 V134 A26,8 0 0 0 266,134 V86"
        fill="none"
        stroke={onDb ? "var(--color-signal)" : S}
        strokeWidth={onDb ? 2 : 1.5}
      />
      <text
        x={240}
        y={116}
        textAnchor="middle"
        fontSize={7.5}
        fill={onDb ? "var(--color-signal)" : S}
        fontFamily="Unbounded"
      >
        pgvector
      </text>
    </svg>
  );
}

// Three sources feed a sealed sandbox; hover a source or inspect the microVM.
function Analyst() {
  const src = ["DOCS", "SQL", "SHEETS"];
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(1800, ptr === null);
  const reduced = prefersReducedMotion();

  const onVm = ptr !== null && ptr[0] > 190;
  const activeSrc = ptr !== null && !onVm ? clamp(Math.round((ptr[1] - 40) / 60), 0, 2) : -1;
  const manualT = ptr !== null && !onVm ? clamp((ptr[0] - 84) / 112, 0, 1) : 0;

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {src.map((s, i) => {
        const y = 40 + i * 60;
        const p = `M84,${y} C140,${y} 150,100 196,100`;
        const hot = activeSrc === i || onVm;
        const t = activeSrc === i ? manualT : onVm ? 1 : reduced ? 0.5 : (phase + i / 3) % 1;
        const dot = cubicPt([84, y], [140, y], [150, 100], [196, 100], t);
        return (
          <g key={s}>
            <text
              x={20}
              y={y + 4}
              fontSize={12}
              fontWeight={700}
              fill={hot ? "var(--color-signal)" : S}
              fontFamily="Unbounded"
              opacity={ptr && !hot ? 0.45 : 1}
            >
              {s}
            </text>
            <path
              d={p}
              fill="none"
              stroke={hot ? "var(--color-signal)" : S}
              strokeWidth={hot ? 2 : 1.2}
              opacity={hot ? 0.9 : 0.45}
            />
            <circle cx={dot.x} cy={dot.y} r={hot ? 5 : 4} fill="var(--color-signal)" />
          </g>
        );
      })}
      <rect
        x={198}
        y={62}
        width={84}
        height={76}
        fill="none"
        stroke={onVm ? "var(--color-signal)" : S}
        strokeWidth={2.5}
      />
      <rect
        x={206}
        y={70}
        width={68}
        height={60}
        fill="none"
        stroke={onVm ? "var(--color-signal)" : S}
        strokeWidth={onVm ? 1.5 : 1}
        strokeDasharray="3 3"
      />
      <text
        x={240}
        y={onVm ? 99 : 104}
        textAnchor="middle"
        fontSize={11}
        fill={S}
        fontFamily="Unbounded"
        fontWeight={700}
      >
        microVM
      </text>
      {onVm && (
        <text
          x={240}
          y={114}
          textAnchor="middle"
          fontSize={7.5}
          fill="var(--color-signal)"
          fontFamily="Unbounded"
        >
          ISOLATED
        </text>
      )}
    </svg>
  );
}

// 67.6% of the model goes away; sweep across the weights to prune/quantize locally.
function Squeeze() {
  const cells = useMemo(() => {
    const r = rng(3);
    return Array.from({ length: 100 }, (_, i) => ({ i, k: r() }))
      .sort((a, b) => a.k - b.k)
      .map((c, rank) => ({ i: c.i, gone: rank < 68 }))
      .sort((a, b) => a.i - b.i);
  }, []);
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(4500, ptr === null);
  const reduced = prefersReducedMotion();

  const pulse = reduced ? 1 : 0.54 + 0.46 * Math.cos(phase * Math.PI * 2);

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {cells.map(({ i, gone }) => {
        const x = 75 + (i % 10) * 15.5;
        const y = 22 + Math.floor(i / 10) * 15.5;
        let opacity = gone ? clamp(pulse, 0.08, 1) : 1;
        let fill = S;
        let size = 12;

        if (ptr) {
          const d = Math.hypot(x + 6 - ptr[0], y + 6 - ptr[1]);
          if (d < 34) {
            opacity = 0.1;
            size = 6;
          } else if (d < 62) {
            fill = "var(--color-signal)";
            size = 9.5;
          }
        }
        const offset = (12 - size) / 2;
        return (
          <rect
            key={i}
            x={x + offset}
            y={y + offset}
            width={size}
            height={size}
            fill={fill}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
}

// A local folder ships to a remote GPU; scrub horizontally to dispatch the job.
function Ship() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(2200, ptr === null);
  const reduced = prefersReducedMotion();

  const t = ptr ? clamp((ptr[0] - 80) / 150, 0, 1) : reduced ? 0.5 : phase;
  const pos = cubicPt([100, 93], [150, 30], [170, 30], [212, 93], t);
  const docked = t > 0.82;

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      <rect x={20} y={70} width={70} height={46} rx={4} fill="none" stroke={S} strokeWidth={2} />
      <path d="M10,124 H100" stroke={S} strokeWidth={2} />
      <text x={55} y={98} textAnchor="middle" fontSize={10} fill={S} fontFamily="Unbounded">
        local
      </text>
      <path
        d="M100,93 C150,30 170,30 212,93"
        fill="none"
        stroke={S}
        strokeDasharray="3 5"
        opacity={0.6}
      />
      <rect
        x={-7}
        y={-7}
        width={14}
        height={14}
        fill="var(--color-signal)"
        transform={`translate(${pos.x},${pos.y}) rotate(${pos.deg})`}
      />
      <rect
        x={214}
        y={62}
        width={64}
        height={62}
        fill="none"
        stroke={docked ? "var(--color-signal)" : S}
        strokeWidth={2}
      />
      <rect x={228} y={76} width={36} height={34} fill={docked ? "var(--color-signal)" : S} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} stroke={docked ? "var(--color-signal)" : S} strokeWidth={2}>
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

// Markdown compiles to a structured PDF page; scrub left-to-right across the pipeline.
function Md2Pdf() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(2800, ptr === null);
  const reduced = prefersReducedMotion();

  const t = ptr ? clamp((ptr[0] - 40) / 220, 0, 1) : reduced ? 0.75 : phase;
  const srcHot = t < 0.45;
  const pdfHot = t >= 0.55;
  const beamX = 118 + clamp((t - 0.25) / 0.5, 0, 1) * 64;

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      <rect
        x={22}
        y={34}
        width={96}
        height={132}
        fill="none"
        stroke={srcHot ? "var(--color-signal)" : S}
        strokeWidth={1.8}
        opacity={pdfHot ? 0.55 : 1}
      />
      <text
        x={34}
        y={58}
        fontSize={12}
        fontWeight={700}
        fill={srcHot ? "var(--color-signal)" : S}
        fontFamily="Unbounded"
      >
        # .md
      </text>
      {[74, 90, 106, 122, 138].map((y, idx) => (
        <line
          key={y}
          x1={34}
          x2={idx % 2 === 0 ? 104 : 84}
          y1={y}
          y2={y}
          stroke={srcHot ? "var(--color-signal)" : S}
          strokeWidth={1.6}
          strokeDasharray={idx === 2 ? "4 3" : undefined}
          opacity={pdfHot ? 0.45 : 0.85}
        />
      ))}

      <line
        x1={118}
        y1={100}
        x2={182}
        y2={100}
        stroke={S}
        strokeWidth={1.2}
        strokeDasharray="3 4"
        opacity={0.5}
      />
      <circle cx={beamX} cy={100} r={4.5} fill="var(--color-signal)" />

      <rect
        x={182}
        y={34}
        width={96}
        height={132}
        fill="none"
        stroke={pdfHot ? "var(--color-signal)" : S}
        strokeWidth={1.8}
      />
      <polygon
        points="254,34 266,34 266,54 260,48 254,54"
        fill={pdfHot ? "var(--color-signal)" : S}
        opacity={pdfHot ? 1 : 0.4}
      />
      <rect
        x={194}
        y={50}
        width={48}
        height={8}
        fill={pdfHot ? "var(--color-signal)" : S}
        opacity={t > 0.35 ? 1 : 0.25}
      />
      <rect
        x={194}
        y={68}
        width={72}
        height={32}
        fill="none"
        stroke={pdfHot ? "var(--color-signal)" : S}
        strokeWidth={1.4}
        opacity={t > 0.55 ? 1 : 0.25}
      />
      <line
        x1={194}
        x2={266}
        y1={84}
        y2={84}
        stroke={pdfHot ? "var(--color-signal)" : S}
        strokeWidth={1}
        opacity={t > 0.55 ? 0.7 : 0.2}
      />
      <line
        x1={230}
        x2={230}
        y1={68}
        y2={100}
        stroke={pdfHot ? "var(--color-signal)" : S}
        strokeWidth={1}
        opacity={t > 0.55 ? 0.7 : 0.2}
      />
      {[114, 126, 138, 150].map((y, idx) => (
        <line
          key={y}
          x1={194}
          x2={idx === 3 ? 240 : 266}
          y1={y}
          y2={y}
          stroke={S}
          strokeWidth={2}
          opacity={t > 0.65 + idx * 0.07 ? 0.9 : 0.2}
        />
      ))}
    </svg>
  );
}

// R2 objects flow through a Worker OPDS catalog to an e-reader; hover R2 or pick a book tile.
function WebDav() {
  const [ptr, setPtr] = useState<Pt | null>(null);
  const phase = useClock(3200, ptr === null);
  const reduced = prefersReducedMotion();

  const onReader = ptr !== null && ptr[0] >= 186;
  const onBucket = ptr !== null && !onReader;
  let activeBook = reduced ? 0 : Math.floor(phase * 4) % 4;
  if (onReader && ptr) {
    const col = ptr[0] > 239 ? 1 : 0;
    const row = ptr[1] > 100 ? 1 : 0;
    activeBook = row * 2 + col;
  }

  const flowT = onBucket && ptr ? clamp((ptr[0] - 88) / 98, 0, 1) : reduced ? 0.5 : phase;
  const pktX = 96 + flowT * 90;

  return (
    <svg
      viewBox="0 0 300 200"
      onPointerMove={(e) => setPtr(svgPt(e))}
      onPointerLeave={() => setPtr(null)}
    >
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect
            x={22}
            y={54 + i * 32}
            width={74}
            height={22}
            rx={3}
            fill="none"
            stroke={onBucket ? "var(--color-signal)" : S}
            strokeWidth={onBucket ? 1.8 : 1.4}
          />
          <circle
            cx={34}
            cy={65 + i * 32}
            r={2.5}
            fill={onBucket ? "var(--color-signal)" : S}
            opacity={0.7}
          />
          <line
            x1={44}
            x2={84}
            y1={65 + i * 32}
            y2={65 + i * 32}
            stroke={onBucket ? "var(--color-signal)" : S}
            strokeWidth={1.5}
            opacity={0.6}
          />
        </g>
      ))}
      <text x={59} y={168} textAnchor="middle" fontSize={9.5} fill={S} fontFamily="Unbounded">
        R2 + DAV
      </text>

      <line
        x1={96}
        y1={100}
        x2={192}
        y2={100}
        stroke={onBucket ? "var(--color-signal)" : S}
        strokeWidth={1.3}
        strokeDasharray="3 4"
        opacity={0.55}
      />
      <rect
        x={124}
        y={84}
        width={42}
        height={32}
        fill="var(--color-ink)"
        stroke={onBucket ? "var(--color-signal)" : S}
        strokeWidth={1.5}
      />
      <text
        x={145}
        y={103}
        textAnchor="middle"
        fontSize={8}
        fontWeight={700}
        fill={onBucket ? "var(--color-signal)" : S}
        fontFamily="Unbounded"
      >
        OPDS
      </text>
      <circle cx={pktX} cy={100} r={4} fill="var(--color-signal)" />

      <rect
        x={194}
        y={42}
        width={86}
        height={116}
        rx={6}
        fill="none"
        stroke={onReader ? "var(--color-signal)" : S}
        strokeWidth={2}
      />
      {[0, 1, 2, 3].map((b) => {
        const bx = 205 + (b % 2) * 35;
        const by = 54 + Math.floor(b / 2) * 48;
        const hot = b === activeBook;
        return (
          <g key={b}>
            <rect
              x={bx}
              y={by}
              width={29}
              height={38}
              fill={hot ? "var(--color-signal)" : "none"}
              stroke={hot ? "var(--color-signal)" : S}
              strokeWidth={1.4}
              opacity={hot ? 1 : 0.55}
            />
            <line
              x1={bx + 5}
              x2={bx + 23}
              y1={by + 12}
              y2={by + 12}
              stroke={hot ? "var(--color-ink)" : S}
              strokeWidth={1.5}
            />
            <line
              x1={bx + 5}
              x2={bx + 17}
              y1={by + 19}
              y2={by + 19}
              stroke={hot ? "var(--color-ink)" : S}
              strokeWidth={1.2}
            />
          </g>
        );
      })}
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
  md2pdf: Md2Pdf,
  "r2-webdav": WebDav,
};

export default function Viz({ id }: { id: string }) {
  const C = map[id];
  return C ? <C /> : null;
}
