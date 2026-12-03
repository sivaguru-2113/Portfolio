/* Small shared helpers. Deliberately dependency-free. */

export const qs = (sel, scope = document) => scope.querySelector(sel);
export const qsa = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

export const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
export const map = (v, a, b, c, d) => ((v - a) / (b - a)) * (d - c) + c;

/**
 * Frame-rate independent easing towards a target.
 * `lambda` is the rate: bigger = snappier (30 ≈ instant, 8 ≈ lazy trail).
 */
export const damp = (current, target, lambda, dt) =>
  current + (target - current) * (1 - Math.exp(-lambda * dt));

/** Pointer API: unified mouse/touch with normalised coordinates. */
export function trackPointer() {
  const state = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0, down: false, active: false };
  const set = (e) => {
    const p = e.touches ? e.touches[0] : e;
    state.x = p.clientX;
    state.y = p.clientY;
    state.nx = (p.clientX / innerWidth) * 2 - 1;
    state.ny = -((p.clientY / innerHeight) * 2 - 1);
    state.active = true;
  };
  addEventListener('pointermove', set, { passive: true });
  addEventListener('pointerdown', (e) => {
    state.down = true;
    set(e);
  });
  addEventListener('pointerup', () => (state.down = false));
  addEventListener('pointerleave', () => (state.active = false));
  return state;
}

/** Only run `fn` when the pointer is a real hovering mouse. */
export const hasHover = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const formatters = (() => {
  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'Asia/Kolkata',
  });
  const date = new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
  return { time, date };
})();

/** Clocks and static year stamps. */
export function initClocks() {
  const tick = () => {
    const now = new Date();
    qsa('[data-clock-value]').forEach((el) => (el.textContent = formatters.time.format(now)));
    qsa('[data-date-value]').forEach((el) => (el.textContent = formatters.date.format(now)));
  };
  tick();
  setInterval(() => {
    if (!document.hidden) tick();
  }, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
  qsa('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()));
}

/** Fires `fn` once the element is close to the viewport. */
export function lazy(callback, rootMargin = '200px') {
  const io = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        obs.unobserve(entry.target);
        callback(entry.target);
      });
    },
    { rootMargin }
  );
  return (el) => io.observe(el);
}
