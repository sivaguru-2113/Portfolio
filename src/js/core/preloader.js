import gsap from 'gsap';
import { lockScroll } from './scroll.js';

const WORDS = ['SIGNING', 'CACHING MEDIA', 'CALIBRATING', 'READY'];

/**
 * Decodes all page images, hidden/mask assets, and web fonts while the
 * calligraphy preloader runs so zero image/font stalls occur on scroll.
 */
function preloadAllMediaAndFonts(timeoutMs = 3400) {
  const urls = new Set();
  document.querySelectorAll('img').forEach((img) => {
    if (img.loading === 'lazy') return;
    const src = img.currentSrc || img.getAttribute('src');
    if (src) urls.add(src);
  });
  // Preload eager hero assets without stalling initial render on deep off-screen gallery assets
  urls.add('/img/sivaguru-silhouette.png');
  urls.add('/img/ace-happy.png');
  urls.add('/img/ace-sad.png');

  const decodeTasks = Array.from(urls).map(
    (src) =>
      new Promise((resolve) => {
        const loaderImg = new Image();
        loaderImg.decoding = 'async';
        const finish = () => {
          if (typeof loaderImg.decode === 'function') {
            loaderImg.decode().then(resolve, resolve);
          } else {
            resolve();
          }
        };
        loaderImg.addEventListener('load', finish, { once: true });
        loaderImg.addEventListener('error', resolve, { once: true });
        loaderImg.src = src;
        if (loaderImg.complete) finish();
      })
  );

  // Also ensure critical non-lazy DOM <img> elements are decoded into GPU memory
  const domDecodes = Array.from(document.querySelectorAll('img'))
    .filter((img) => img.loading !== 'lazy')
    .map((img) => (typeof img.decode === 'function' ? img.decode().catch(() => {}) : Promise.resolve()));

  const fontReady = document.fonts?.ready ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  const allAssets = Promise.allSettled([fontReady, ...decodeTasks, ...domDecodes]);
  const safetyTimeout = new Promise((resolve) => setTimeout(resolve, timeoutMs));
  return Promise.race([allAssets, safetyTimeout]);
}

/**
 * Sivaguru Signature Drawing Preloader with Sequential Calligraphy, White-to-Red Ignition, & Curved Curtain Exit
 *
 * - Sequential multi-stroke SVG calligraphy path drawing in pure white (#bdb9a9)
 * - Smooth air transit for pen tip between strokes (no flicker, no jumping)
 * - Synchronized percentage (000% -> 100%) and status readout
 * - Signature ignites from pure white to vivid crimson red (#e53434) upon completion (100%)
 * - Physics-based curved trailing edge curtain exit smoothly revealing the hero stage
 */
export async function runPreloader({ onReady } = {}) {
  const loader = document.getElementById('preloader') || document.querySelector('[data-loader]');
  const sigStage = loader?.querySelector('.loader__stage--sig');
  const sig = document.getElementById('sig') || loader?.querySelector('[data-loader-signature]');
  const edge = document.getElementById('edge') || loader?.querySelector('.preloader__edge path');
  const pen = document.getElementById('pen') || loader?.querySelector('.pen');
  const sigName = loader?.querySelector('[data-loader-sig-name]');
  const countEl = document.querySelector('[data-loader-count]');
  const barEl = document.querySelector('[data-loader-bar]');
  const wordEl = document.querySelector('[data-loader-word]');
  const meta = loader?.querySelector('.loader__meta');
  const foot = loader?.querySelector('.loader__foot');
  const heroStage = document.querySelector('.hero__stage') || document.querySelector('.hero');
  const heroSig = document.querySelector('[data-hero-signature]');

  if (heroSig) heroSig.style.opacity = '0';

  lockScroll(true);

  const done = () => {
    if (heroSig) heroSig.style.opacity = '1';
    loader?.remove();
    if (heroStage) {
      heroStage.style.transform = '';
      heroStage.style.transformOrigin = '';
      heroStage.style.willChange = '';
    }
    document.body.classList.remove('is-loading');
    lockScroll(false);
    document.dispatchEvent(new CustomEvent('preloader:done'));
  };

  if (!loader || !sig) {
    done();
    onReady?.();
    return;
  }

  document.body.classList.add('is-loading');

  const paths = Array.from(sig.querySelectorAll('#strokes path'));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = matchMedia('(max-width: 767px)').matches;

  const DRAW_MS = isPhone ? 2100 : 3200;    // Faster, responsive signature draw on mobile
  const HOLD_MS = isPhone ? 240 : 380;      // Brief crimson beat before jelly lift
  const CURTAIN_MS = isPhone ? 900 : 1350;  // Smooth curtain reveal

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeCalli = (t) => {
    const e = easeInOut(t);
    return e * 0.55 + t * 0.45; // Steady rhythmic cadence
  };
  const curtain = (t) => {
    const sine = 0.5 - 0.5 * Math.cos(Math.PI * t);
    return Math.pow(sine, 0.92); // Silky start with extra-slow cushioned settle
  };

  /* Measure strokes and precalculate start/end points */
  const GAP = 28;
  let total = 0;
  const segs = paths.map((p) => {
    const len = p.getTotalLength();
    const startPt = p.getPointAtLength(0);
    const endPt = p.getPointAtLength(len);
    const s = { p, len, start: total, startPt, endPt, isDone: false };
    p.style.strokeDasharray = `${len} ${len + 2}`;
    p.style.strokeDashoffset = `${len + 2}`;
    p.style.stroke = '#bdb9a9'; // Initially pure bright white
    p.style.fill = 'none';
    p.style.strokeWidth = '12.5px';
    p.style.strokeLinecap = 'round';
    p.style.strokeLinejoin = 'round';
    total += len + GAP;
    return s;
  });
  total -= GAP;

  function setEdge(t, c) {
    if (!edge) return;
    // Viscous jelly trailing drape: swells with inertia mid-lift and relaxes softly at exit
    const bell = Math.sin(Math.PI * t);
    const sag = 14 * (1 - c) + 96 * bell;
    const sway = Math.sin(t * Math.PI * 2.5) * 16 * bell;
    const cyR = Math.max(0, sag + sway).toFixed(1);
    const cyL = Math.max(0, sag - sway).toFixed(1);
    edge.setAttribute('d', `M0 0H100C68 ${cyR} 32 ${cyL} 0 0Z`);
  }

  if (reduce) {
    segs.forEach((s) => {
      s.p.style.strokeDashoffset = '0';
      s.p.style.stroke = '#e53434';
    });
    if (countEl) countEl.textContent = '100';
    if (barEl) barEl.style.transform = 'scaleX(1)';
    if (wordEl) wordEl.textContent = 'READY';
    loader.style.transition = 'opacity .5s';
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => {
        done();
        onReady?.();
      }, 520);
    }, 600);
    return;
  }

  setEdge(0, 0);

  return new Promise((resolve) => {
    let startTime = null;
    let drawn = false;
    let assetsReady = false;
    let exited = false;
    let finished = false;
    let sigNameShown = false;
    let currentWordIdx = 0;
    let lastPct = -1;

    // Hard fail-safe watchdog so a backgrounded tab can never stall on is-loading
    const watchdogId = window.setTimeout(() => {
      if (finished) return;
      finished = true;
      exited = true;
      onReady?.();
      done();
      resolve();
    }, DRAW_MS + HOLD_MS + CURTAIN_MS + 2200);

    preloadAllMediaAndFonts().then(() => {
      assetsReady = true;
      tryExit();
    });

    function drawFrame(now) {
      if (startTime === null) startTime = now;
      const t = Math.min((now - startTime) / DRAW_MS, 1);
      const at = easeCalli(t) * total;
      let tip = null;
      let tipOpacity = 0;

      // Efficient active-stroke tracking:
      for (let i = 0; i < segs.length; i++) {
        const s = segs[i];
        const local = at - s.start;

        if (local <= 0) {
          // Hasn't started yet
          if (s.isDone) {
            s.p.style.strokeDashoffset = `${s.len + 2}`;
            s.isDone = false;
          }
        } else if (local >= s.len) {
          // Completed
          if (!s.isDone) {
            s.p.style.strokeDashoffset = '0';
            s.isDone = true;
          }
          // Air transit between current stroke end and next stroke start
          if (local < s.len + GAP && i < segs.length - 1) {
            const u = (local - s.len) / GAP;
            const easeU = u * u * (3 - 2 * u); // Smoothstep
            const nextPt = segs[i + 1].startPt;
            tip = {
              x: s.endPt.x + (nextPt.x - s.endPt.x) * easeU,
              y: s.endPt.y + (nextPt.y - s.endPt.y) * easeU,
            };
            tipOpacity = 0.55 + 0.45 * Math.cos(u * Math.PI);
          }
        } else {
          // Currently writing
          const k = local / s.len;
          s.p.style.strokeDashoffset = `${((s.len + 2) * (1 - k)).toFixed(1)}`;
          s.isDone = false;
          tip = s.p.getPointAtLength(local);
          tipOpacity = 1;
        }
      }

      if (tip && pen) {
        pen.setAttribute('cx', tip.x.toFixed(1));
        pen.setAttribute('cy', tip.y.toFixed(1));
        pen.style.opacity = tipOpacity.toFixed(2);
      } else if (pen) {
        pen.style.opacity = '0';
      }

      // Sync percentage counter
      const pct = Math.min(100, Math.round(t * 100));
      if (pct !== lastPct) {
        lastPct = pct;
        if (countEl) countEl.textContent = String(pct).padStart(3, '0');
        if (barEl) barEl.style.transform = `scaleX(${t.toFixed(4)})`;
      }

      // Status words update
      const wordIdx = t < 0.35 ? 0 : t < 0.68 ? 1 : t < 0.98 ? 2 : 3;
      if (wordEl && wordIdx !== currentWordIdx) {
        currentWordIdx = wordIdx;
        gsap.to(wordEl, {
          yPercent: -100,
          opacity: 0,
          duration: 0.14,
          ease: 'power2.in',
          onComplete: () => {
            wordEl.textContent = WORDS[wordIdx];
            gsap.fromTo(
              wordEl,
              { yPercent: 100, opacity: 0 },
              { yPercent: 0, opacity: 1, duration: 0.18, ease: 'power2.out' }
            );
          },
        });
      }

      // Subtle signature subtitle fades in around 65%
      if (sigName && t >= 0.65 && !sigNameShown) {
        sigNameShown = true;
        gsap.to(sigName, { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' });
      }

      if (t < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        if (pen) {
          gsap.to(pen, { scale: 1.6, opacity: 0, duration: 0.28, ease: 'power2.out' });
        }
        drawn = true;
        if (wordEl) wordEl.textContent = 'READY';

        // ══════════════════════════════════════════════════════════════
        // Turn signature from pure white to vivid crimson red (#e53434)
        // ══════════════════════════════════════════════════════════════
        gsap.to(paths, {
          stroke: '#e53434',
          duration: 0.45,
          ease: 'power2.inOut',
          stagger: {
            each: 0.005,
            from: 'start',
          },
        });

        setTimeout(tryExit, HOLD_MS);
      }
    }

    function tryExit() {
      if (drawn && assetsReady && !exited) {
        exited = true;
        exit();
      }
    }

    function exit() {
      const h = window.innerHeight;
      const t0 = performance.now();
      let readyCalled = false;

      // Only the hero stage settles from depth
      if (heroStage) {
        heroStage.style.transformOrigin = '50% 100%';
        heroStage.style.willChange = 'transform';
        heroStage.style.transform = 'translate3d(0, 5vh, 0) scale(1.03)';
      }

      // Fade out meta and foot smoothly as the jelly curtain begins lifting
      if (meta) gsap.to(meta, { opacity: 0, y: -18, duration: 0.45, ease: 'power2.out' });
      if (foot) gsap.to(foot, { opacity: 0, y: 18, duration: 0.45, ease: 'power2.out' });
      if (sigName) gsap.to(sigName, { opacity: 0, duration: 0.35, ease: 'power2.out' });

      function step(now) {
        const t = Math.min((now - t0) / CURTAIN_MS, 1);
        const c = curtain(t);

        const liftY = c * (h * 1.26);
        loader.style.transform = `translate3d(0, ${(-liftY).toFixed(2)}px, 0)`;
        setEdge(t, c);

        // Keep signature locked in screen center while the black curtain moves up
        if (sigStage) {
          sigStage.style.transform = `translate3d(0, ${liftY.toFixed(2)}px, 0)`;
        }

        // Hero stage smoothly settles
        if (heroStage) {
          heroStage.style.transform = `translate3d(0, ${((1 - c) * 4).toFixed(2)}vh, 0) scale(${(1.025 - c * 0.025).toFixed(4)})`;
        }

        // Trigger hero entrance around 24% through the slow jelly lift
        if (c >= 0.24 && !readyCalled) {
          readyCalled = true;
          onReady?.();
        }

        if (t < 1 && !finished) {
          requestAnimationFrame(step);
        } else if (!finished) {
          finished = true;
          clearTimeout(watchdogId);
          if (!readyCalled) {
            readyCalled = true;
            onReady?.();
          }
          done();
          resolve();
        }
      }

      requestAnimationFrame(step);
    }

    requestAnimationFrame(drawFrame);
  });
}
