export const prefersReducedMotion = (): boolean =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouch = (): boolean => matchMedia("(hover: none)").matches;
