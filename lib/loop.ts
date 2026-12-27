// Runs a drawing at a calm pace, only while it is on screen. With reduced
// motion it is drawn once, already settled.

export type Draw = (dt: number, calm: boolean) => void;

export function loop(target: Element, fps: number, draw: Draw) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let last = 0;
  let seen = false;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 1000 / fps - 2) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    draw(dt, false);
  };

  const start = () => {
    cancelAnimationFrame(frame);
    if (!seen) return;
    if (calm.matches) return draw(0, true);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const watch = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    start();
  });
  watch.observe(target);
  calm.addEventListener("change", start);

  return {
    /** Something changed: a page that does not move still has to show it. */
    refresh: () => {
      if (seen && calm.matches) draw(0, true);
    },
    stop: () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      calm.removeEventListener("change", start);
    },
  };
}
