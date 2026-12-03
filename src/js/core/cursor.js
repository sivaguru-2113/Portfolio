import gsap from 'gsap';
import { hasHover, damp } from './utils.js';

/**
 * Custom cursor: fast difference-blended dot + damped trailing ring
 * that expands smoothly over links, buttons, and interactive cards.
 */
export function initCursor() {
  if (!hasHover()) return { setState() {}, destroy() {} };

  const el = document.querySelector('.cursor');
  const dot = document.querySelector('.cursor__dot');
  const ring = document.querySelector('.cursor__ring');
  const label = document.querySelector('[data-cursor-label]');
  if (!el || !dot || !ring) return { setState() {}, destroy() {} };

  el.classList.add('is-hidden');

  const pointer = { x: innerWidth / 2, y: innerHeight / 2 };
  const dotPos = { ...pointer };
  const ringPos = { ...pointer };
  let hovering = false;

  const onMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    hovering = true;
    el.classList.remove('is-hidden');
  };
  addEventListener('pointermove', onMove, { passive: true });
  addEventListener('pointerdown', onMove, { passive: true });
  addEventListener('mouseleave', () => el.classList.add('is-hidden'));
  addEventListener('mouseenter', () => el.classList.remove('is-hidden'));

  const setDotX = gsap.quickSetter(dot, 'x', 'px');
  const setDotY = gsap.quickSetter(dot, 'y', 'px');
  const setRingX = gsap.quickSetter(ring, 'x', 'px');
  const setRingY = gsap.quickSetter(ring, 'y', 'px');

  const onTick = (time, delta) => {
    const dt = Math.min(delta / 1000, 0.05);
    dotPos.x = damp(dotPos.x, pointer.x, 42, dt);
    dotPos.y = damp(dotPos.y, pointer.y, 42, dt);
    ringPos.x = damp(ringPos.x, pointer.x, 14, dt);
    ringPos.y = damp(ringPos.y, pointer.y, 14, dt);
    setDotX(dotPos.x);
    setDotY(dotPos.y);
    setRingX(ringPos.x);
    setRingY(ringPos.y);
  };
  gsap.ticker.add(onTick);

  const setState = (state, text = '') => {
    el.classList.toggle('is-link', state === 'link');
    el.classList.toggle('is-view', state === 'view');
    el.classList.toggle('is-hover', state === 'hover');
    if (label) label.textContent = state === 'view' ? text : '';
  };

  const interactiveSelector = '[data-cursor], a, button, [role="button"], .pn, .fc, .btn';

  document.addEventListener('pointerover', (event) => {
    const trigger = event.target.closest?.(interactiveSelector);
    if (!trigger) {
      if (hovering) setState('idle');
      return;
    }
    const mode =
      trigger.dataset.cursor ||
      (trigger.matches('a, button, [role="button"], .btn') ? 'link' : 'hover');
    setState(mode, mode === 'view' ? trigger.dataset.preview || 'VIEW' : '');
  });

  document.addEventListener('pointerout', (event) => {
    const to = event.relatedTarget;
    if (!to || !to.closest?.(interactiveSelector)) {
      setState('idle');
    }
  });

  return {
    setState,
    destroy() {
      gsap.ticker.remove(onTick);
      removeEventListener('pointermove', onMove);
    },
  };
}
