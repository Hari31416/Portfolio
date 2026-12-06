import { useEffect, useState } from "react";
import Cursor from "./components/Cursor";
import Gallery from "./components/Gallery";
import Hero from "./components/Hero";
import Manifesto from "./components/Manifesto";
import { Background, Contact, DayJob, Ticker } from "./components/Sections";
import { person } from "./data/content";

export default function App() {
  // Header slides away while scrolling down and returns on the way up.
  const [hide, setHide] = useState(false);
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      const y = scrollY;
      if (Math.abs(y - last) > 6) setHide(y > last && y > 120);
      last = y;
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <div className="grain min-h-screen bg-ink text-paper selection:bg-signal selection:text-ink">
      <Cursor />
      <header
        className={`fixed inset-x-0 top-0 z-40 flex items-center justify-end gap-4 px-5 py-5 label mix-blend-difference transition-transform duration-500 md:px-10 ${hide ? "-translate-y-full" : ""}`}
      >
        <span className="hidden text-paper md:absolute md:left-1/2 md:block md:-translate-x-1/2">
          {person.role} · {person.where}
        </span>
        <nav className="flex gap-4 text-paper sm:gap-5">
          <a href="#work" className="hover:text-signal">
            Projects
          </a>
          <a href="#day-job" className="hover:text-signal">
            Work
          </a>
          <a href="#background" className="hover:text-signal">
            Background
          </a>
          <a href="#contact" className="hover:text-signal">
            Contact
          </a>
        </nav>
      </header>
      <main>
        <Hero />
        <Manifesto />
        <Gallery />
        <Ticker />
        <DayJob />
        <Background />
        <Contact />
      </main>
    </div>
  );
}
