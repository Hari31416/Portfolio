import { useEffect, useRef, useState } from "react";
import { copy, person } from "../data/content";
import { isTouch, prefersReducedMotion } from "../lib/motion";

// The name written in Latin and Devanagari scripts across particle frames.
const frames = [
  { text: "HARIKESH", font: "900 {s}px Unbounded", lang: "en" },
  { text: "हरिकेश", font: "400 {s}px 'Tiro Devanagari Hindi'", lang: "hi" },
  { text: "KUSHWAHA", font: "900 {s}px Unbounded", lang: "en" },
  { text: "कुशवाहा", font: "400 {s}px 'Tiro Devanagari Hindi'", lang: "hi" },
];

type Pt = [number, number];
type Box = { minX: number; maxX: number; minY: number; maxY: number };

function sample(text: string, font: string, w: number, h: number, gap: number): Pt[] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  // Narrow screens: long Latin words split onto two lines so they stay large.
  const lines = w < 700 && /^[A-Z]{7,}$/.test(text) ? [text.slice(0, 4), text.slice(4)] : [text];
  let size = (h * 0.62) / lines.length;
  const set = () => (g.font = font.replace("{s}", String(Math.round(size))));
  set();
  const max = w * 0.88;
  const mw = Math.max(...lines.map((l) => g.measureText(l).width));
  if (mw > max) {
    size *= max / mw;
    set();
  }
  g.fillStyle = "#000";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const lh = size * 1.02;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * lh));
  const data = g.getImageData(0, 0, w, h).data;
  const out: Pt[] = [];
  for (let y = 0; y < h; y += gap)
    for (let x = 0; x < w; x += gap) if (data[(y * w + x) * 4 + 3] > 140) out.push([x, y]);
  return out;
}

export default function Hero() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = prefersReducedMotion();
    let W = 0,
      H = 0,
      raf = 0,
      cur = 0,
      targets: Pt[][] = [],
      bounds: Box[] = [];
    let px = new Float32Array(0),
      py = new Float32Array(0),
      vx = new Float32Array(0),
      vy = new Float32Array(0),
      hot = new Uint8Array(0);
    const mouse = { x: -1e4, y: -1e4 };

    const boxOf = (pts: Pt[]): Box => {
      if (!pts.length) return { minX: 0, maxX: 0, minY: 0, maxY: 0 };
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const [x, y] of pts) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
      return { minX, maxX, minY, maxY };
    };

    const assign = (i: number) => {
      const t = targets[i];
      // Shuffle-free mapping: particle k goes to point k mod n, scattered with a stride.
      const n = t.length;
      return (k: number) => t[(k * 7919) % n];
    };
    let pick = (k: number): Pt => [k, k];

    const isHoveringText = () => {
      if (mouse.x < -1e3 || !bounds[cur]) return false;
      const pad = 72;
      const b = bounds[cur];
      return (
        mouse.x >= b.minX - pad &&
        mouse.x <= b.maxX + pad &&
        mouse.y >= b.minY - pad &&
        mouse.y <= b.maxY + pad
      );
    };

    let timer = 0;
    let paused = false;
    const schedule = (delay = 3400) => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (isHoveringText()) {
          paused = true;
          return;
        }
        go((cur + 1) % frames.length);
        schedule();
      }, delay);
    };

    const syncHover = () => {
      if (isHoveringText()) {
        clearTimeout(timer);
        paused = true;
      } else if (paused) {
        paused = false;
        schedule(2400);
      }
    };

    const build = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const gap = W < 640 ? 4 : W < 1200 ? 5 : 6;
      targets = frames.map((f) => sample(f.text, f.font, W, H, gap));
      bounds = targets.map(boxOf);
      const N = Math.max(...targets.map((t) => t.length));
      const old = px.length;
      const nx = new Float32Array(N),
        ny = new Float32Array(N);
      for (let k = 0; k < N; k++) {
        nx[k] = k < old ? px[k] : Math.random() * W;
        ny[k] = k < old ? py[k] : Math.random() * H;
      }
      px = nx;
      py = ny;
      vx = new Float32Array(N);
      vy = new Float32Array(N);
      hot = new Uint8Array(N).map(() => (Math.random() < 0.07 ? 1 : 0));
      pick = assign(cur);
      syncHover();
    };

    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      const N = px.length;
      for (let k = 0; k < N; k++) {
        const [tx, ty] = pick(k);
        if (still) {
          px[k] = tx;
          py[k] = ty;
        } else {
          const dx = px[k] - mouse.x,
            dy = py[k] - mouse.y,
            d2 = dx * dx + dy * dy;
          if (d2 < 12000) {
            const f = (12000 - d2) / 12000;
            vx[k] += dx * f * 0.09;
            vy[k] += dy * f * 0.09;
          }
          vx[k] = (vx[k] + (tx - px[k]) * 0.045) * 0.84;
          vy[k] = (vy[k] + (ty - py[k]) * 0.045) * 0.84;
          px[k] += vx[k];
          py[k] += vy[k];
        }
        const speed = Math.abs(vx[k]) + Math.abs(vy[k]);
        ctx.fillStyle = hot[k] || speed > 6 ? "#ff4a1c" : "#efebe1";
        ctx.fillRect(px[k], py[k], 2.2, 2.2);
      }
      if (!still) raf = requestAnimationFrame(tick);
    };

    const go = (i: number) => {
      cur = i;
      pick = assign(i);
      setFrame(i);
      if (still) tick();
    };

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      syncHover();
    };
    const onLeave = () => {
      mouse.x = mouse.y = -1e4;
      syncHover();
    };
    const onClick = () => {
      clearTimeout(timer);
      go((cur + 1) % frames.length);
      if (isHoveringText()) paused = true;
      else {
        paused = false;
        schedule();
      }
    };
    const onResize = () => build();

    let dead = false;
    Promise.all([
      document.fonts.load("900 80px Unbounded"),
      document.fonts.load("80px 'Tiro Devanagari Hindi'", "हरिकेश"),
    ])
      .catch(() => {})
      .then(() => {
        if (dead) return;
        build();
        tick();
        if (!paused) schedule();
      });

    const touch = isTouch();
    cv.addEventListener("pointerenter", onMove);
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerleave", onLeave);
    if (touch) cv.addEventListener("pointerup", onLeave);
    cv.addEventListener("click", onClick);
    addEventListener("resize", onResize);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      cv.removeEventListener("pointerenter", onMove);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerleave", onLeave);
      if (touch) cv.removeEventListener("pointerup", onLeave);
      cv.removeEventListener("click", onClick);
      removeEventListener("resize", onResize);
    };
  }, []);

  const f = frames[frame];
  return (
    <section className="relative flex h-[100svh] min-h-[560px] flex-col">
      <div className="flex items-start justify-between gap-6 px-5 pt-24 md:px-10">
        <p className="max-w-[28ch] font-news text-[clamp(19px,1.7vw,26px)] leading-snug text-paper/80 animate-[up_.9s_.2s_both]">
          {copy.heroIntro}
        </p>
        <p className="label hidden text-right text-paper/50 md:block">
          <span className="text-signal">{f.lang === "hi" ? "Devanagari" : "Latin"}</span>
          <br />
          {String(frame + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}
        </p>
      </div>
      <canvas
        ref={ref}
        aria-label={`${person.name}, written in Latin and Devanagari`}
        role="img"
        className="min-h-0 w-full flex-1 cursor-crosshair touch-pan-y"
      />
      <div className="flex items-end justify-between gap-4 px-5 pb-6 md:px-10">
        <p className="label text-paper/50">{isTouch() ? "Tap" : "Hover · Click"} for next</p>
        <div className="flex shrink-0 gap-1.5" aria-hidden="true">
          {frames.map((_, i) => (
            <span
              key={i}
              className={`h-1 transition-all duration-500 ${i === frame ? "w-8 bg-signal" : "w-3 bg-paper/25"}`}
            />
          ))}
        </div>
        <a href="#manifesto" className="label whitespace-nowrap text-paper/50 hover:text-signal">
          Scroll ↓
        </a>
      </div>
    </section>
  );
}
