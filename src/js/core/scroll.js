import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { qsa, reducedMotion } from './utils.js';

gsap.registerPlugin(ScrollTrigger);

const calm = reducedMotion();

/**
 * Lenis drives native window scrolling so ScrollTrigger pinning stays
 * tightly synchronized without fake scroll containers or transform drift.
 */
export const lenis = new Lenis({
  duration: calm ? 0.1 : 1.05,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: !calm,
  wheelMultiplier: 0.9,
  touchMultiplier: 1.15,
  autoRaf: false,
  anchors: false,
});

lenis.on('scroll', ScrollTrigger.update);

gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(500, 33);

ScrollTrigger.defaults({ markers: false });
ScrollTrigger.config({ ignoreMobileResize: true });

let locked = false;
export function lockScroll(next) {
  if (next === locked) return;
  locked = next;
  if (next) lenis.stop();
  else lenis.start();
}

const ID_TRIGGER_MAP = {
  hero: 'hero',
  'story-track': 'story-track',
  craft: 'craft',
  pj: 'projects',
  achievements: 'achievements',
  path: 'path',
  split: 'split',
  contact: 'contact',
};

export function scrollToTarget(target, { offset = 0, duration = 1.4, immediate = false } = {}) {
  if (target === null || target === undefined || target === '') return;
  let dest = target;
  if (typeof target === 'string') {
    const cleanId = target.replace(/^#/, '');
    const isDesktopOrTablet = window.innerWidth >= 768;
    if (isDesktopOrTablet && (cleanId === 'story-track' || cleanId === 'craft' || cleanId === 'path')) {
      const storySt = ScrollTrigger.getById('story-track');
      if (storySt) {
        const frac = cleanId === 'story-track' ? 0.21 : cleanId === 'path' ? 0.48 : 0.92;
        dest = Math.round(storySt.start + (storySt.end - storySt.start) * frac);
      } else {
        dest = document.querySelector(target);
      }
    } else if (isDesktopOrTablet) {
      const stId = ID_TRIGGER_MAP[cleanId];
      const st = stId ? ScrollTrigger.getById(stId) : null;
      if (st) {
        dest = st.start;
      } else {
        dest = document.querySelector(target);
      }
    } else {
      dest = document.querySelector(target);
    }
  }
  if (dest === null || dest === undefined) return;
  lenis.scrollTo(dest, {
    offset,
    duration: immediate ? 0 : duration,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    force: true,
  });
}

export function initAnchors(onBeforeScroll) {
  qsa('a[href^="#"], [data-scroll-to], [data-s], [data-go]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const hash =
        link.getAttribute('href') ||
        link.dataset.scrollTo ||
        (link.dataset.s ? `#${link.dataset.s}` : null) ||
        (link.dataset.go ? `#${link.dataset.go}` : null);
      if (!hash || hash === '#' || hash.length < 2) return;
      if (!document.querySelector(hash)) return;
      event.preventDefault();
      onBeforeScroll?.(link);
      scrollToTarget(hash);
    });
  });
}

export { gsap, ScrollTrigger };
