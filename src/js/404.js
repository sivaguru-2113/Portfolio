import gsap from 'gsap';
import { initCursor } from './core/cursor.js';

initCursor();

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const digits = document.querySelectorAll('[data-err-digit]');
const emblemWrap = document.querySelector('[data-err-emblem-wrap]');
const emblem = document.querySelector('[data-err-emblem]');
const streaks = document.querySelectorAll('[data-err-streak]');
const fadeItems = document.querySelectorAll('[data-err-fade]');
const backBtn = document.getElementById('go-back');

if (!calm) {
  gsap.set(digits, { y: 42, opacity: 0 });
  if (emblemWrap) gsap.set(emblemWrap, { scale: 0.72, rotation: -10, opacity: 0 });
  gsap.set(streaks, { scaleX: 0, opacity: 0, transformOrigin: 'center center' });
  gsap.set(fadeItems, { y: 18, opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.to(digits, {
    y: 0,
    opacity: 1,
    duration: 0.8,
    stagger: 0.08,
  }, 0.04)
    .to(emblemWrap, {
      scale: 1,
      rotation: 0,
      opacity: 1,
      duration: 0.9,
      ease: 'back.out(1.5)',
    }, 0.12)
    .to(streaks, {
      scaleX: 1,
      opacity: 1,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power2.out',
    }, 0.26)
    .to(fadeItems, {
      y: 0,
      opacity: 1,
      duration: 0.68,
      stagger: 0.09,
    }, 0.34);

  // Subtle continuous oceanic rock on emblem + opposing wave glide on streaks
  if (emblem) {
    gsap.to(emblem, {
      y: -7,
      rotation: 3,
      duration: 2.5,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      delay: 0.85,
    });
  }

  streaks.forEach((bar) => {
    const dir = Number(bar.dataset.errStreak) || 1;
    gsap.to(bar, {
      x: dir * 16,
      duration: 2.4,
      ease: 'sine.inOut',
      repeat: -1,
      yoyo: true,
      delay: 0.85,
    });
  });
}

if (backBtn) {
  backBtn.addEventListener('click', (e) => {
    try {
      sessionStorage.setItem('portfolio:shouldRestore', '1');
    } catch {}
    if (document.referrer && new URL(document.referrer).origin === window.location.origin) {
      e.preventDefault();
      window.history.back();
    }
  });
}
