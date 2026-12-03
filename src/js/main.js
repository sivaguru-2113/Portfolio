/* Styles are linked from index.html so the preloader paints styled immediately. */
import { initClocks } from './core/utils.js';
import { initAnchors, lockScroll, lenis, ScrollTrigger, gsap } from './core/scroll.js';
import { initCursor } from './core/cursor.js';
import { runPreloader } from './core/preloader.js';
import { buildHeroIntro, initHero } from './sections/hero.js';
import { initStory } from './sections/story.js';
import { initResume } from './sections/resume.js';

const RETURN_SCROLL_KEY = 'portfolio:returnScroll';
const SHOULD_RESTORE_KEY = 'portfolio:shouldRestore';
const LAST_ACTIVE_KEY = 'portfolio:lastActiveAt';
const IDLE_RELOAD_MS = 3 * 60 * 1000; // Reload cleanly from top if left away >= 3 minutes

const navEntry = performance.getEntriesByType?.('navigation')?.[0];
const isBrowserReload =
  navEntry?.type === 'reload' ||
  (typeof performance !== 'undefined' && performance.navigation?.type === 1);

if (isBrowserReload) {
  try {
    sessionStorage.removeItem(RETURN_SCROLL_KEY);
    sessionStorage.removeItem(SHOULD_RESTORE_KEY);
    sessionStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  } catch {}
}

const urlParams = new URLSearchParams(window.location.search);
const isReturning =
  !isBrowserReload &&
  (urlParams.get('return') === '1' ||
    (() => {
      try {
        return sessionStorage.getItem(SHOULD_RESTORE_KEY) === '1';
      } catch {
        return false;
      }
    })());

const savedScroll = (() => {
  if (!isReturning) return 0;
  try {
    const val = Number(sessionStorage.getItem(RETURN_SCROLL_KEY) || '0');
    sessionStorage.removeItem(SHOULD_RESTORE_KEY);
    return Number.isFinite(val) && val > 0 ? val : 0;
  } catch {
    return 0;
  }
})();

try {
  sessionStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
} catch {}

if (urlParams.has('return')) {
  urlParams.delete('return');
  const qs = urlParams.toString();
  history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : ''));
}

if (window.location.hash) {
  history.replaceState(null, '', window.location.pathname);
}
history.scrollRestoration = 'manual';

if (!savedScroll) {
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  lenis.scrollTo(0, { immediate: true });
  lockScroll(true);
}

// Track session activity & auto-reload cleanly from landing page if backgrounded/idle past IDLE_RELOAD_MS
let hiddenAt = 0;
let lastActivityAt = Date.now();
let reloadTriggered = false;

const markActivity = () => {
  const now = Date.now();
  if (now - lastActivityAt < 1000) return;
  lastActivityAt = now;
  try {
    sessionStorage.setItem(LAST_ACTIVE_KEY, String(now));
  } catch {}
};

const forceFreshReloadFromTop = () => {
  if (reloadTriggered) return;
  reloadTriggered = true;
  try {
    sessionStorage.removeItem(RETURN_SCROLL_KEY);
    sessionStorage.removeItem(SHOULD_RESTORE_KEY);
    sessionStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
  } catch {}
  window.scrollTo(0, 0);
  window.location.replace(window.location.pathname);
};

['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((evt) => {
  window.addEventListener(evt, markActivity, { passive: true });
});

const handleResumeCheck = () => {
  if (document.visibilityState === 'hidden') {
    hiddenAt = Date.now();
    try {
      sessionStorage.setItem(LAST_ACTIVE_KEY, String(hiddenAt));
    } catch {}
    return;
  }
  const now = Date.now();
  let awayMs = hiddenAt ? now - hiddenAt : now - lastActivityAt;
  try {
    const storedAt = Number(sessionStorage.getItem(LAST_ACTIVE_KEY) || '0');
    if (storedAt > 0) awayMs = Math.max(awayMs, now - storedAt);
  } catch {}

  if (awayMs >= IDLE_RELOAD_MS) {
    forceFreshReloadFromTop();
    return;
  }

  hiddenAt = 0;
  lastActivityAt = now;
  try {
    sessionStorage.setItem(LAST_ACTIVE_KEY, String(now));
  } catch {}
  window.dispatchEvent(new CustomEvent('portfolio:resume'));
  requestAnimationFrame(() => ScrollTrigger.refresh());
};

document.addEventListener('visibilitychange', handleResumeCheck);
window.addEventListener('pagehide', () => {
  hiddenAt = Date.now();
  try {
    sessionStorage.setItem(LAST_ACTIVE_KEY, String(hiddenAt));
  } catch {}
});

// Track current scroll before outbound or redirect clicks so returning never resets to landing
document.addEventListener(
  'click',
  (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    if (!href || href.startsWith('#')) return;
    try {
      sessionStorage.setItem(RETURN_SCROLL_KEY, String(Math.round(window.scrollY)));
      sessionStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
      if (link.target !== '_blank' && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
        sessionStorage.setItem(SHOULD_RESTORE_KEY, '1');
      }
    } catch {}
  },
  true
);

// Keep exact position within session window on bfcache back/forward, or reload fresh if stale
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  const now = Date.now();
  let awayMs = hiddenAt ? now - hiddenAt : now - lastActivityAt;
  try {
    const storedAt = Number(sessionStorage.getItem(LAST_ACTIVE_KEY) || '0');
    if (storedAt > 0) awayMs = Math.max(awayMs, now - storedAt);
  } catch {}
  if (awayMs >= IDLE_RELOAD_MS) {
    forceFreshReloadFromTop();
    return;
  }
  hiddenAt = 0;
  lastActivityAt = now;
  try {
    const val = Number(sessionStorage.getItem(RETURN_SCROLL_KEY) || '0');
    if (val > 0) {
      window.scrollTo(0, val);
      lenis.scrollTo(val, { immediate: true });
      ScrollTrigger.refresh();
    }
  } catch {}
  window.dispatchEvent(new CustomEvent('portfolio:resume'));
});

function boot() {
  if (!savedScroll) {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    lenis.scrollTo(0, { immediate: true });
  }

  initClocks();
  initCursor();
  initAnchors();

  initHero();
  initStory();
  initResume();

  const heroIntro = buildHeroIntro();

  if (savedScroll > 0) {
    const preloader = document.getElementById('preloader') || document.querySelector('[data-loader]');
    preloader?.remove();
    document.body.classList.remove('is-loading');
    lockScroll(false);
    heroIntro.progress(1);
    const applySavedScroll = () => {
      ScrollTrigger.refresh();
      window.scrollTo(0, savedScroll);
      lenis.scrollTo(savedScroll, { immediate: true });
    };
    requestAnimationFrame(applySavedScroll);
    document.fonts?.ready.then(() => {
      requestAnimationFrame(applySavedScroll);
    });
    window.addEventListener('load', () => requestAnimationFrame(applySavedScroll), { once: true });
    return;
  }

  runPreloader({
    onReady: () => {
      window.scrollTo(0, 0);
      lenis.scrollTo(0, { immediate: true });
      heroIntro.play();
      document.fonts?.ready.then(() => {
        ScrollTrigger.refresh();
      });
    },
  }).then(() => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

if (import.meta.env?.DEV) {
  window.__portfolio = { ...(window.__portfolio || {}), gsap, ScrollTrigger, lenis, version: '1.1.0' };
}
