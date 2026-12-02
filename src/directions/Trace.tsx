import { useCallback, useEffect, useRef, useState } from "react";
import { dayJob, links, person, projects, type Project } from "../data/content";

// Direction B: the page is an agent run. Prompts are scripted, not an LLM.

type StepKind = "plan" | "tool" | "observe" | "answer";
interface Step {
  kind: StepKind;
  text: string;
}
interface Scenario {
  prompt: string;
  steps: Step[];
  pick: (p: Project) => boolean;
}

const byIds = (ids: string[]) => (p: Project) => ids.includes(p.id);

const scenarios: Scenario[] = [
  {
    prompt: "who is harikesh?",
    steps: [
      { kind: "plan", text: "Look up the person, then pick a few projects that show range." },
      { kind: "tool", text: 'profile.get("hari31416")' },
      { kind: "observe", text: "AI engineer at KPMG's AI CoE. Builds agents, search, speech, small models." },
      { kind: "tool", text: "projects.top(k=4)" },
      { kind: "answer", text: "He builds AI systems end to end, from model export to the interface people use. Four to start with:" },
    ],
    pick: byIds(["browser-agents", "search-anything", "indictrans2", "webvoice"]),
  },
  {
    prompt: "show me the agents",
    steps: [
      { kind: "plan", text: "Filter for agent projects. Note how generated code is isolated." },
      { kind: "tool", text: 'projects.filter(cat="agents")' },
      { kind: "observe", text: "2 matches. Both run generated code in a sandbox." },
      { kind: "answer", text: "Agents that plan, call tools and run code, without trusting the code:" },
    ],
    pick: (p) => p.cats.includes("agents"),
  },
  {
    prompt: "what runs in a browser?",
    steps: [
      { kind: "plan", text: "Find projects with no server in the loop." },
      { kind: "tool", text: 'projects.filter(runtime="browser")' },
      { kind: "observe", text: "4 matches: WebGPU, WebAssembly, Pyodide, PGlite." },
      { kind: "answer", text: "Agents, voice chat, RAG and translation, all inside a tab:" },
    ],
    pick: byIds(["browser-agents", "webvoice", "browser-rag", "indictrans2"]),
  },
  {
    prompt: "make models smaller",
    steps: [
      { kind: "plan", text: "Look for exports, quantization and fine-tunes with measured results." },
      { kind: "tool", text: 'projects.filter(cat="inference")' },
      { kind: "observe", text: "Every result keeps its benchmark conditions in the repo." },
      { kind: "answer", text: "Exports, quantization and fine-tuning, with the numbers:" },
    ],
    pick: byIds(["indictrans2", "bodhan", "grug", "search-anything"]),
  },
  {
    prompt: "indian languages?",
    steps: [
      { kind: "plan", text: "Indic work spans text, speech and OCR." },
      { kind: "tool", text: 'projects.filter(cat="indic")' },
      { kind: "observe", text: "Also in production: a grievance assistant in 22 languages." },
      { kind: "answer", text: "Translation, speech and script for the 22 scheduled languages:" },
    ],
    pick: (p) => p.cats.includes("indic"),
  },
  {
    prompt: "everything",
    steps: [
      { kind: "tool", text: "projects.all()" },
      { kind: "answer", text: "All of it:" },
    ],
    pick: () => true,
  },
];

function matchScenario(q: string): Scenario {
  const s = q.toLowerCase();
  const exact = scenarios.find((x) => x.prompt === s);
  if (exact) return exact;
  if (/agent|tool|sandbox|code/.test(s)) return scenarios[1];
  if (/browser|webgpu|client|local|offline/.test(s)) return scenarios[2];
  if (/model|quant|onnx|mlx|small|fine|infer/.test(s)) return scenarios[3];
  if (/indic|hindi|language|speech|voice|translat/.test(s)) return scenarios[4];
  if (/who|about|hari|you/.test(s)) return scenarios[0];
  return scenarios[5];
}

const kindStyle: Record<StepKind, { label: string; color: string }> = {
  plan: { label: "plan", color: "text-sky-300" },
  tool: { label: "call", color: "text-[#c6f432]" },
  observe: { label: "obs", color: "text-stone-400" },
  answer: { label: "say", color: "text-orange-300" },
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Line {
  kind: StepKind;
  text: string;
  ms: number;
}

function useRunner() {
  const [lines, setLines] = useState<Line[]>([]);
  const [shown, setShown] = useState<Project[]>([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [tokens, setTokens] = useState(0);
  const runId = useRef(0);

  const run = useCallback(async (q: string) => {
    const id = ++runId.current;
    const sc = matchScenario(q);
    const fast = reduced();
    const alive = () => id === runId.current;
    setBusy(true);
    setLines([]);
    setShown([]);
    setPrompt("");
    for (let i = 1; i <= q.length; i++) {
      if (!alive()) return;
      setPrompt(q.slice(0, i));
      if (!fast) await sleep(38);
    }
    const t0 = performance.now();
    for (const step of sc.steps) {
      if (!alive()) return;
      if (!fast) await sleep(step.kind === "tool" ? 380 : 220);
      setLines((ls) => [...ls, { kind: step.kind, text: "", ms: 0 }]);
      const words = step.text.split(" ");
      for (let w = 1; w <= words.length; w++) {
        if (!alive()) return;
        const text = words.slice(0, w).join(" ");
        const ms = Math.round(performance.now() - t0);
        setLines((ls) => [...ls.slice(0, -1), { kind: step.kind, text, ms }]);
        setTokens((t) => t + 1 + (w % 2));
        if (!fast) await sleep(step.kind === "tool" ? 18 : 34);
      }
    }
    const picked = projects.filter(sc.pick);
    for (const p of picked) {
      if (!alive()) return;
      setShown((s) => [...s, p]);
      if (!fast) await sleep(110);
    }
    if (alive()) setBusy(false);
  }, []);

  return { lines, shown, prompt, busy, tokens, run };
}

function Card({ p, i }: { p: Project; i: number }) {
  return (
    <a
      href={p.url}
      target="_blank"
      rel="noopener"
      className="group relative flex min-h-44 flex-col justify-between gap-4 border border-white/10 bg-white/[0.025] p-5 transition-colors hover:border-[#c6f432]/70 hover:bg-[#c6f432]/[0.04] animate-[cardIn_.5s_cubic-bezier(.2,.8,.2,1)_both]"
      style={{ animationDelay: `${i * 40}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[11px] tracking-widest text-stone-500 uppercase">
          {String(i + 1).padStart(2, "0")} · {p.cats[0]}
        </span>
        <span className="font-mono text-stone-500 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#c6f432]">
          ↗
        </span>
      </div>
      <div>
        {p.stat && (
          <div className="mb-2 font-serif text-3xl leading-none text-[#c6f432] italic">{p.stat}</div>
        )}
        <h3 className="font-serif text-[28px] leading-tight text-stone-100">{p.name}</h3>
        <p className="mt-1.5 max-w-[42ch] font-mono text-[12.5px] leading-relaxed text-stone-400">
          {p.line}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {p.tags.map((t) => (
          <span key={t} className="border border-white/10 px-2 py-0.5 font-mono text-[10.5px] text-stone-400">
            {t}
          </span>
        ))}
      </div>
    </a>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced()) return setV(to);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / 1200);
        setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v}</span>;
}

export default function Trace() {
  const { lines, shown, prompt, busy, tokens, run } = useRunner();
  const [draft, setDraft] = useState("");
  const traceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => run(scenarios[0].prompt), 700);
    return () => clearTimeout(t);
  }, [run]);

  useEffect(() => {
    const el = traceRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const submit = (q: string) => {
    const s = q.trim();
    if (!s) return;
    setDraft("");
    run(s);
    document.getElementById("console")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-[#0c0d0b] text-stone-200 selection:bg-[#c6f432] selection:text-black">
      <style>{`
        @keyframes cardIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
        @keyframes blink{50%{opacity:0}}
        @keyframes rise{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
        .dotgrid{background-image:radial-gradient(rgba(255,255,255,.07) 1px,transparent 1px);background-size:22px 22px}
      `}</style>

      {/* top bar */}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0c0d0b]/85 backdrop-blur">
        <div className="mx-auto flex h-12 max-w-[1320px] items-center justify-between gap-4 px-4 font-mono text-[11.5px] text-stone-400 md:px-8">
          <span className="truncate">
            <span className="text-[#c6f432]">hk</span>@portfolio <span className="text-stone-600">~/run</span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${busy ? "bg-orange-300 animate-[blink_.7s_steps(1)_infinite]" : "bg-[#c6f432]"}`}
            />
            {busy ? "running" : "idle"} <span className="hidden text-stone-600 sm:inline">· {tokens} tok · $0.00 · no LLM was harmed</span>
          </span>
        </div>
      </header>

      {/* hero */}
      <section className="dotgrid relative overflow-hidden border-b border-white/10">
        <div className="mx-auto max-w-[1320px] px-4 pt-16 pb-14 md:px-8 md:pt-24 md:pb-20">
          <p className="font-mono text-[11.5px] tracking-[.2em] text-stone-500 uppercase animate-[rise_.8s_both]">
            {person.role} · {person.where}
          </p>
          <h1 className="mt-6 font-serif text-[clamp(64px,13vw,200px)] leading-[.84] tracking-[-.035em] text-stone-100">
            <span className="block animate-[rise_.9s_.05s_both]">{person.first}</span>
            <span className="block pl-[.5em] text-[#c6f432] italic animate-[rise_.9s_.15s_both]">{person.last}</span>
          </h1>
          <p className="mt-8 max-w-[34ch] font-serif text-[clamp(22px,2.6vw,32px)] leading-snug text-stone-300 animate-[rise_.9s_.3s_both]">
            I build AI that does real work. This page is an agent. <span className="text-stone-500 italic">Ask it about me.</span>
          </p>
        </div>
      </section>

      {/* console */}
      <section id="console" className="mx-auto max-w-[1320px] scroll-mt-12 px-4 py-10 md:px-8 md:py-14">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
          {/* trace pane */}
          <div className="flex flex-col border border-white/10 bg-black/30">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[11px] tracking-widest text-stone-500 uppercase">
              <span>trace</span>
              <span>{lines.length} steps</span>
            </div>
            <div className="px-4 pt-4 font-mono text-[13px]">
              <span className="text-stone-500">›</span> <span className="text-stone-100">{prompt}</span>
              {busy && lines.length === 0 && (
                <span className="ml-0.5 inline-block h-4 w-[7px] translate-y-0.5 bg-[#c6f432] animate-[blink_1s_steps(1)_infinite]" />
              )}
            </div>
            <div ref={traceRef} className="max-h-[420px] min-h-[260px] flex-1 space-y-3 overflow-y-auto p-4 font-mono text-[12.5px] leading-relaxed">
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-[44px_1fr_auto] gap-2">
                  <span className={`${kindStyle[l.kind].color} uppercase`}>{kindStyle[l.kind].label}</span>
                  <span className={l.kind === "tool" ? "text-[#c6f432]" : l.kind === "answer" ? "text-stone-100" : "text-stone-400"}>
                    {l.text}
                    {busy && i === lines.length - 1 && (
                      <span className="ml-0.5 inline-block h-3.5 w-[6px] translate-y-0.5 bg-stone-300 animate-[blink_1s_steps(1)_infinite]" />
                    )}
                  </span>
                  <span className="text-[10.5px] text-stone-600 tabular-nums">{(l.ms / 1000).toFixed(2)}s</span>
                </div>
              ))}
            </div>
            <form
              className="flex border-t border-white/10"
              onSubmit={(e) => {
                e.preventDefault();
                submit(draft);
              }}
            >
              <span className="grid place-items-center px-3 font-mono text-[#c6f432]">›</span>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="ask: what runs in a browser?"
                aria-label="Ask the portfolio agent"
                className="min-w-0 flex-1 bg-transparent py-3 font-mono text-[13px] text-stone-100 outline-none placeholder:text-stone-600"
              />
              <button className="border-l border-white/10 px-4 font-mono text-[11px] tracking-widest text-stone-400 uppercase hover:bg-[#c6f432] hover:text-black">
                run
              </button>
            </form>
          </div>

          {/* output pane */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {scenarios.map((s) => (
                <button
                  key={s.prompt}
                  onClick={() => submit(s.prompt)}
                  className="border border-white/10 px-3 py-1.5 font-mono text-[12px] text-stone-300 transition-colors hover:border-[#c6f432] hover:text-[#c6f432]"
                >
                  {s.prompt}
                </button>
              ))}
            </div>
            <div className="grid flex-1 content-start gap-3 sm:grid-cols-2">
              {shown.map((p, i) => (
                <Card key={p.id} p={p} i={i} />
              ))}
              {shown.length === 0 &&
                [0, 1, 2, 3].map((i) => (
                  <div key={i} className="min-h-44 border border-dashed border-white/[0.07]" />
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* day job */}
      <section className="border-y border-white/10">
        <div className="mx-auto max-w-[1320px] px-4 py-20 md:px-8 md:py-28">
          <p className="font-mono text-[11.5px] tracking-[.2em] text-stone-500 uppercase">Day job · {person.now}</p>
          <h2 className="mt-5 font-serif text-[clamp(48px,8vw,112px)] leading-[.9] tracking-[-.03em]">
            AI at <span className="text-[#c6f432] italic">national</span> scale.
          </h2>
          <div className="mt-14 grid border-t border-white/10 md:grid-cols-3">
            {dayJob.map((d, i) => (
              <div key={d.unit} className={`py-8 ${i > 0 ? "border-t border-white/10 md:border-t-0 md:border-l md:pl-8" : ""} md:pr-8`}>
                <div className="flex items-start gap-3">
                  <span className="font-serif text-[clamp(84px,10vw,150px)] leading-[.85] tracking-[-.04em] tabular-nums">
                    <CountUp to={Number(d.n)} />
                  </span>
                  <span className="mt-3 font-mono text-[11px] tracking-[.15em] text-[#c6f432] uppercase">{d.unit}</span>
                </div>
                <p className="mt-3 font-mono text-[12px] tracking-wider text-stone-500 uppercase">{d.text}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 font-mono text-[12.5px] text-stone-500">
            <span className="font-serif text-xl text-stone-200 italic">Before</span> — {person.before} &nbsp;·&nbsp;{" "}
            <span className="font-serif text-xl text-stone-200 italic">Studied</span> — {person.studied}
          </p>
        </div>
      </section>

      {/* contact */}
      <section className="dotgrid">
        <div className="mx-auto flex min-h-[70vh] max-w-[1320px] flex-col justify-center px-4 py-20 md:px-8">
          <p className="font-mono text-[12px] text-stone-500">
            <span className="text-[#c6f432]">›</span> contact --human
          </p>
          <a
            href={links[1].url}
            target="_blank"
            rel="noopener"
            className="group mt-4 inline-block w-fit font-serif text-[clamp(80px,17vw,250px)] leading-[.85] tracking-[-.04em] transition-colors hover:text-[#c6f432]"
          >
            Say <span className="text-[#c6f432] italic group-hover:text-stone-100">hi</span> ↗
          </a>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 font-mono text-[12px] tracking-[.15em] uppercase">
            {links.map((l) => (
              <a key={l.label} href={l.url} target="_blank" rel="noopener" className="border-b border-white/15 pb-1 hover:border-[#c6f432] hover:text-[#c6f432]">
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-2 border-t border-white/10 px-4 py-5 font-mono text-[11px] tracking-wider text-stone-600 uppercase md:px-8">
          <span>© 2026 {person.name}</span>
          <span>Served from R2 by a Worker I wrote</span>
        </div>
      </section>
    </div>
  );
}
