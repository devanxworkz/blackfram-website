export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x: number) => {
  const t = clamp(x);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
/** overshoot pop 0..1 -> scale (0.6 -> 1.08 -> 1) */
export const pop = (x: number) => {
  const t = clamp(x);
  if (t < 0.6) return 0.6 + (1.08 - 0.6) * easeOut(t / 0.6);
  return 1.08 - 0.08 * easeOut((t - 0.6) / 0.4);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
