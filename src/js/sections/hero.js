import { gsap, ScrollTrigger } from '../core/scroll.js';
import { qsa, reducedMotion } from '../core/utils.js';
import { initHeroGl } from '../gfx/heroGl.js';

/**
 * Calculates the dynamic scale factor required for the original-sized circle (.sun)
 * to expand until it covers the entire viewport diagonal with margin to spare.
 */
export function getSunEnlargeScale(sunEl) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const diag = Math.hypot(w, h);
  const measured = sunEl?.offsetWidth;
  const base = measured && measured > 40 ? measured : Math.min(Math.max(380, w * 0.52), 720);
  const margin = h > w ? 1.72 : 1.25;
  return Math.max(4.0, (diag * margin) / base);
}

/**
 * Ignites the preloader and hero stationary signature from bone/ivory to glowing crimson
 * at the exact moment of the kinetic slash impact on the red sun circle.
 */
export function igniteSignatureCrimson() {
  const allStrokes = document.querySelectorAll('#strokes, [data-hero-signature] #strokes');
  const allSigs = document.querySelectorAll('#sig, [data-hero-signature] svg, .loader__signature-wrap');

  // Instant flash of radiant white energy at impact
  allStrokes.forEach((el) => {
    el.style.transition = 'stroke 0.05s ease-out';
    el.style.stroke = '#bdb9a9';
  });

  // Burst into vivid glowing crimson
  setTimeout(() => {
    allStrokes.forEach((el) => {
      el.style.transition = 'stroke 0.32s ease-out';
      el.style.stroke = '#e53434';
    });
    allSigs.forEach((el) => {
      el.style.filter = 'none';
    });
  }, 50);
}

/**
 * Monumental Hero Entrance:
 *
 * - WebGL Ink-Dissolve Contour Background
 * - Red Sun circle blooms behind subject at full original geometry (scale: 1)
 * - Monumental typography with Solid vs Hollow stroke intersection across subject
 * - Vivid crimson cursive signature weaving across center (identical preloader position)
 * - Pinned expanding circle transition scrubbed to scroll
 */
export function buildHeroIntro() {
  const calm = reducedMotion();
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  const solidChars = qsa('[data-hero-title-solid] .hero__char');
  const hollowChars = qsa('[data-hero-title-hollow] .hero__char');
  const silhouette = document.querySelector('[data-hero-silhouette-wrap]') || document.querySelector('[data-hero-silhouette]');
  const sun = document.querySelector('[data-hero-sun]');
  const signature = document.querySelector('[data-hero-signature]');
  const appCards = qsa('[data-hero-app-card]');
  const roleChars = qsa('[data-hero-role-char]');
  const hudItems = qsa('[data-hero-hud-item]');
  const canvas = document.querySelector('#hero-gl');

  // Initial states: explicit x: 0, y: 0 prevents GSAP from double-applying CSS translate(-50%)
  gsap.set([...solidChars, ...hollowChars], { yPercent: 125, opacity: 0 });
  if (silhouette) gsap.set(silhouette, { x: 0, xPercent: -50, y: 60, opacity: 0, scale: 1 });
  if (sun) gsap.set(sun, { x: 0, y: 0, xPercent: -50, yPercent: -50, opacity: 0 });
  if (signature) gsap.set(signature, { x: 0, y: 0, xPercent: -50, yPercent: -50 });
  if (appCards.length) gsap.set(appCards, { scale: 0.42, y: 26, opacity: 0 });
  if (roleChars.length) gsap.set(roleChars, { yPercent: 115, opacity: 0 });
  if (hudItems.length) gsap.set(hudItems, { y: 18, opacity: 0 });
  if (canvas) gsap.set(canvas, { opacity: 0 });

  if (calm) {
    igniteSignatureCrimson();
    if (signature) gsap.set(signature, { x: 0, y: 0, xPercent: -50, yPercent: -50 });
    tl.set([...solidChars, ...hollowChars, silhouette, sun, canvas].filter(Boolean), {
      opacity: 1,
      x: 0,
      y: 0,
      yPercent: 0,
      scale: 1,
      rotation: 0,
    });
    if (sun) tl.set(sun, { x: 0, y: 0, xPercent: -50, yPercent: -50, scale: 1, opacity: 1 });
    if (silhouette) tl.set(silhouette, { x: 0, xPercent: -50, y: 0, opacity: 1, scale: 1 });
    if (appCards.length) tl.set(appCards, { opacity: 0 });
    if (roleChars.length) tl.set(roleChars, { opacity: 0 });
    if (hudItems.length) tl.set(hudItems, { opacity: 0 });
    return tl;
  }

  // 0. WebGL ink contour background smoothly blooms
  if (canvas) {
    tl.to(canvas, { opacity: 1, duration: 1.0, ease: 'power2.out' }, 0);
  }

  // 1. Red sun circle blooms in opacity (scale owned exclusively by flyTl)
  if (sun) {
    tl.to(sun, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0);
  }

  // 2. Sivaguru Silhouette Anchor smoothly rises into alignment
  if (silhouette) {
    tl.to(silhouette, { y: 0, opacity: 1, duration: 0.85, ease: 'power3.out' }, 0.08);
  }

  // 3. Monumental typography characters rise in staggers
  if (solidChars.length) {
    tl.to(solidChars, { yPercent: 0, opacity: 1, stagger: 0.024, duration: 0.75, ease: 'power3.out' }, 0.12);
  }
  if (hollowChars.length) {
    tl.to(hollowChars, { yPercent: 0, opacity: 1, stagger: 0.024, duration: 0.75, ease: 'power3.out' }, 0.12);
  }

  return tl;
}

export function initHero() {
  const hero = document.querySelector('.hero');
  const stage = document.querySelector('[data-hero-stage]');
  const solidTitle = document.querySelector('[data-hero-title-solid]');
  const hollowTitle = document.querySelector('[data-hero-title-hollow]');
  const silhouette = document.querySelector('[data-hero-silhouette-wrap]') || document.querySelector('[data-hero-silhouette]');
  const silhouetteWrap = document.querySelector('[data-hero-silhouette-wrap]');
  const sun = document.querySelector('[data-hero-sun]');
  const signature = document.querySelector('[data-hero-signature]');
  const appNodes = qsa('[data-hero-app]');
  const appCards = qsa('[data-hero-app-card]');
  const roleMask = document.querySelector('[data-hero-role-mask]');
  const roleBack = document.querySelector('[data-hero-role-back]');
  const roleFront = document.querySelector('[data-hero-role-front]');
  const roleBackChars = qsa('[data-hero-role-back] .hero__role-char');
  const roleFrontChars = qsa('[data-hero-role-front] .hero__role-char');
  const hudItems = qsa('[data-hero-hud-item]');
  const silhouetteImg = document.querySelector('[data-hero-silhouette]');
  const canvas = document.querySelector('#hero-gl');
  const hl = document.querySelector('.hl');

  // Initialize WebGL Ink Contour Background
  const heroGl = canvas ? initHeroGl(canvas) : null;

  if (!hero || !stage) return;

  const heroSubject = silhouetteWrap || silhouette;
  let maskBase = null;

  // Cache unscaled silhouette baseline outside scroll ticks to eliminate layout thrashing
  let lastMaskScale = -1;
  const cacheMaskMetrics = () => {
    if (!roleMask || !silhouetteImg) return;
    const stRect = stage.getBoundingClientRect();
    const sRect = silhouetteImg.getBoundingClientRect();
    if (!sRect.width || !sRect.height) return;
    const curScale = heroSubject ? Number(gsap.getProperty(heroSubject, 'scale')) || 1 : 1;
    const baseW = sRect.width / curScale;
    const baseH = sRect.height / curScale;
    const originX = sRect.left - stRect.left + sRect.width * 0.5;
    const originY = sRect.top - stRect.top + sRect.height * 0.22;
    maskBase = { baseW, baseH, originX, originY };
    lastMaskScale = -1;
  };

  // Update inner crimson knockout mask from cached geometry + current GSAP scale
  const syncRoleMask = () => {
    if (!roleMask || !silhouetteImg) return;
    if (!maskBase) cacheMaskMetrics();
    if (!maskBase) return;
    const s = heroSubject ? Number(gsap.getProperty(heroSubject, 'scale')) || 1 : 1;
    if (Math.abs(s - lastMaskScale) < 0.0004) return;
    lastMaskScale = s;
    const w = maskBase.baseW * s;
    const h = maskBase.baseH * s;
    const x = maskBase.originX - w * 0.5;
    const y = maskBase.originY - h * 0.22;
    const pos = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
    const size = `${w.toFixed(1)}px ${h.toFixed(1)}px`;
    roleMask.style.webkitMaskPosition = pos;
    roleMask.style.maskPosition = pos;
    roleMask.style.webkitMaskSize = size;
    roleMask.style.maskSize = size;
  };

  cacheMaskMetrics();
  syncRoleMask();
  if (silhouetteImg && !silhouetteImg.complete) {
    silhouetteImg.addEventListener(
      'load',
      () => {
        cacheMaskMetrics();
        syncRoleMask();
      },
      { once: true }
    );
  }

  const isMobilePhone = () => window.innerWidth <= 767;
  let getHeroEndY = () => hero.offsetTop + hero.offsetHeight * (isMobilePhone() ? 2.05 : 3.4);

  // ── 3D Elliptical App Logo Carousel Orbit Around Silhouette (Tablet & Desktop only) ──
  if (appNodes.length) {
    let phase = 0.25;
    const renderOrbit = () => {
      if (isMobilePhone()) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isCompact = vw <= 900;
      const rx = isCompact ? Math.min(vw * 0.34, 240) : Math.min(vw * 0.25, 340);
      const ry = isCompact ? Math.min(vh * 0.068, 56) : Math.min(vh * 0.088, 70);
      const total = appNodes.length;

      for (let i = 0; i < total; i += 1) {
        const node = appNodes[i];
        const a = phase + (i / total) * Math.PI * 2;
        const sinA = Math.sin(a);
        const cosA = Math.cos(a);
        const depth = (sinA + 1) * 0.5;
        const x = cosA * rx;
        const y = sinA * ry - cosA * rx * 0.068;
        const s = isCompact ? 0.72 + depth * 0.36 : 0.62 + depth * 0.48;
        const op = 0.38 + depth * 0.62;

        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        node.style.opacity = op.toFixed(3);
        node.style.zIndex = depth >= 0.46 ? '6' : '2';
      }
    };

    renderOrbit();
    if (!reducedMotion()) {
      gsap.ticker.add((_, deltaTime) => {
        if (document.hidden || isMobilePhone()) return;
        const st = flyTl?.scrollTrigger;
        // Skip expensive DOM writes while cards are hidden at rest on landing (progress < 0.25) or far below hero
        if (!st || st.progress < 0.25 || window.scrollY > getHeroEndY() + window.innerHeight * 0.35) return;
        phase += deltaTime * 0.001 * 0.36;
        renderOrbit();
      });
    }
    window.addEventListener(
      'resize',
      () => {
        renderOrbit();
        cacheMaskMetrics();
        syncRoleMask();
      },
      { passive: true }
    );
  } else {
    window.addEventListener(
      'resize',
      () => {
        cacheMaskMetrics();
        syncRoleMask();
      },
      { passive: true }
    );
  }

  if (reducedMotion()) return;

  if (hl) {
    gsap.set(hl, { opacity: 0 });
  }
  if (appCards.length) {
    gsap.set(appCards, { scale: 0.42, y: 26, opacity: 0 });
  }
  if (roleBackChars.length) gsap.set(roleBackChars, { yPercent: 115, opacity: 0 });
  if (roleFrontChars.length) gsap.set(roleFrontChars, { yPercent: 115, opacity: 0 });
  if (roleBack && roleFront) gsap.set([roleBack, roleFront], { letterSpacing: '0.07em' });
  if (hudItems.length) gsap.set(hudItems, { y: 18, opacity: 0 });

  const notifyCornerContrast = () => {
    window.dispatchEvent(new CustomEvent('portfolio:contrast-sync'));
  };

  // ── 02 · HERO ZOOM & RED SUN TRANSITION ──
  const flyTl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      id: 'hero',
      start: 'top top',
      end: () => (isMobilePhone() ? '+=105%' : '+=240%'),
      pin: true,
      scrub: 0.22,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onEnter: () => {
        hero.classList.remove('is-blinds-backdrop');
        heroGl?.redraw();
      },
      onLeave: () => {
        if (!isMobilePhone()) {
          hero.classList.add('is-blinds-backdrop');
        } else {
          hero.classList.remove('is-blinds-backdrop');
        }
        notifyCornerContrast();
      },
      onEnterBack: () => {
        hero.classList.remove('is-blinds-backdrop');
        heroGl?.redraw();
        notifyCornerContrast();
      },
      onLeaveBack: () => {
        hero.classList.remove('is-blinds-backdrop');
        heroGl?.redraw();
        if (canvas) gsap.set(canvas, { opacity: 1 });
        notifyCornerContrast();
      },
      onRefresh: () => {
        if (isMobilePhone()) hero.classList.remove('is-blinds-backdrop');
        cacheMaskMetrics();
        syncRoleMask();
        heroGl?.redraw();
        notifyCornerContrast();
      },
    },
  });
  getHeroEndY = () => flyTl.scrollTrigger?.end ?? hero.offsetHeight * (isMobilePhone() ? 2.05 : 3.4);

  // 1. Red sun circle expands from original scale 1 to full screen crimson coverage
  if (sun) {
    flyTl.fromTo(
      sun,
      { x: 0, y: 0, xPercent: -50, yPercent: -50, scale: 1 },
      {
        x: 0,
        y: 0,
        xPercent: -50,
        yPercent: -50,
        scale: () => getSunEnlargeScale(sun),
        duration: isMobilePhone() ? 0.72 : 1.35,
        ease: 'power2.inOut',
      },
      0.08
    );
  }

  // 2. Orbiting app cards smoothly arrive once the red backdrop enlarges and silhouette zooms in
  if (appCards.length) {
    flyTl.fromTo(
      appCards,
      { scale: 0.42, y: 26, opacity: 0 },
      {
        scale: 1,
        y: 0,
        opacity: 1,
        stagger: { each: 0.045, from: 'center' },
        duration: 0.65,
        ease: 'power3.out',
      },
      0.7
    );
  }

  // 2B. Knockout Typography ("AI ENGINEER") + Corner Editorial HUD smoothly arrive with zoom
  if (roleBackChars.length && roleFrontChars.length) {
    flyTl.fromTo(
      roleBackChars,
      { yPercent: 115, opacity: 0 },
      { yPercent: 0, opacity: 1, stagger: 0.025, duration: 0.58, ease: 'power3.out' },
      0.72
    );
    flyTl.fromTo(
      roleFrontChars,
      { yPercent: 115, opacity: 0 },
      { yPercent: 0, opacity: 1, stagger: 0.025, duration: 0.58, ease: 'power3.out' },
      0.72
    );
    if (roleBack && roleFront) {
      flyTl.fromTo(
        [roleBack, roleFront],
        { letterSpacing: '0.07em' },
        { letterSpacing: '-0.025em', duration: 0.72, ease: 'power3.out' },
        0.72
      );
    }
  }
  if (hudItems.length) {
    flyTl.fromTo(
      hudItems,
      { y: 18, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.08, duration: 0.52, ease: 'power2.out' },
      0.86
    );
  }

  // 3. Monumental typography & signature fade smoothly out
  if (solidTitle && hollowTitle) {
    flyTl.fromTo(
      [solidTitle, hollowTitle],
      { scale: 1, opacity: 1 },
      {
        scale: 1.25,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.18
    );
  }
  if (signature) {
    flyTl.fromTo(
      signature,
      { scale: 1, opacity: 1 },
      {
        scale: 0.86,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.18
    );
  }

  // 4. WebGL ink canvas fades out as red fills the stage
  if (canvas) {
    flyTl.fromTo(
      canvas,
      { opacity: 1 },
      {
        opacity: 0,
        duration: 0.55,
        ease: 'power2.in',
        immediateRender: false,
      },
      0.18
    );
  }

  // 5. Silhouette stays anchored (no downward exit) and zooms cleanly by form factor
  if (heroSubject) {
    flyTl.fromTo(
      heroSubject,
      { x: 0, xPercent: -50, y: 0, scale: 1, opacity: 1, transformOrigin: '50% 22%' },
      {
        x: 0,
        xPercent: -50,
        y: 0,
        scale: () => (isMobilePhone() ? 1.56 : 1.85),
        opacity: 1,
        duration: 1.35,
        ease: 'power2.inOut',
        immediateRender: false,
        onUpdate: syncRoleMask,
      },
      0.15
    );
  }

  // 6. Crimson + zoomed silhouette + arrived orbiting cards hold before Venetian Blinds wipe into About
  flyTl.to({}, { duration: 0.72 }, 1.5);
}
