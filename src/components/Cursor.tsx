import { useEffect, useRef } from "react";
import { isTouch } from "../lib/motion";

// A blend-mode dot that swells over anything clickable.
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isTouch()) return;
    const el = ref.current!;
    let x = innerWidth / 2,
      y = innerHeight / 2,
      cx = x,
      cy = y,
      big = false,
      sc = 1,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      big = !!(e.target as Element).closest?.("a,button,[role=button]");
    };
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      sc += ((big ? 3.2 : 1) - sc) * 0.18;
      el.style.transform = `translate3d(${cx}px,${cy}px,0) translate(-50%,-50%) scale(${sc})`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    loop();
    el.style.opacity = "1";
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 h-4 w-4 rounded-full bg-paper opacity-0 mix-blend-difference"
    />
  );
}
