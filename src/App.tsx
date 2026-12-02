import { useCallback, useEffect, useState } from "react";
import AttentionMap from "./components/AttentionMap";
import { Contact, DayJob, Ticker } from "./components/Sections";
import { person, tokens, type Category } from "./data/content";

export default function App() {
  const [active, setActive] = useState<Category | null>(tokens[0].cat);
  const [auto, setAuto] = useState(true);

  // Cycle the hero tokens until the visitor picks one.
  useEffect(() => {
    if (!auto) return;
    let i = 0;
    const t = setInterval(() => setActive(tokens[++i % tokens.length].cat), 2600);
    return () => clearInterval(t);
  }, [auto]);

  const pick = useCallback((c: Category) => {
    setAuto(false);
    setActive(c);
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink selection:bg-signal selection:text-white">
      <header className="flex items-center justify-between gap-4 border-b-2 border-ink px-4 py-3 label md:px-8">
        <span className="font-black">HK</span>
        <span className="hidden sm:inline">
          {person.role} — {person.where}
        </span>
        <nav className="flex gap-5">
          <a href="#day-job" className="hover:text-signal">
            Work
          </a>
          <a
            href="#contact"
            className="underline decoration-2 underline-offset-4 hover:text-signal"
          >
            Contact
          </a>
        </nav>
      </header>
      <main>
        <AttentionMap active={active} onPick={pick} />
        <Ticker />
        <DayJob />
        <Contact />
      </main>
    </div>
  );
}
