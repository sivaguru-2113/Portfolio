import { gsap, ScrollTrigger, lenis } from '../core/scroll.js';
import { qsa, reducedMotion } from '../core/utils.js';
import { GALLERY_MEDIA } from '../../data/galleryMedia.js';
import { initDepthGallery } from './depth-gallery.js';
import { initBrandFilm } from './brandFilm.js';

/**
 * Story & Interactive Sections:
 * - #intro: Big 01, red dot, word-by-word statement reveal
 * - #origin: Dynamic SVG trajectory path with tracking red orb and narrative beats
 * - #craft: Interactive 3-panel split with animated geometric arc
 * - #work: Pinned 3D card deck with radar sweep, concentric rings, and ghost parallax
 * - #path: 5-year timeline with layered mountain parallax
 * - #rows: 1920x1080 Canvas motion brand film
 * - #split: Masked duality split-screen reveal
 * - #contact: Editorial typography, magnetic interaction, and mega branding
 * - Pill Nav, Progress Bar, and Custom Red Cursor
 */
export function initStory() {
  if (typeof window !== 'undefined') {
    window.gsap = gsap;
    window.ScrollTrigger = ScrollTrigger;
    window.lenis = lenis;
  }
  const calm = reducedMotion();
  const $$ = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const $ = (s, scope = document) => scope.querySelector(s);

  // 1. Progress Bar
  const bar = $('.bar');
  if (bar) {
    gsap.to(bar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: 0.3,
        invalidateOnRefresh: true,
      },
    });
  }

  // 2. Vector stroke prep (.dr) for story & projects
  $$('.dr').forEach((e) => {
    e.setAttribute('pathLength', 1);
    e.style.strokeDasharray = 1;
    e.style.strokeDashoffset = 1;
  });

  const mm = gsap.matchMedia();

  // ── 02 · #story-track (DESKTOP/TABLET HORIZONTAL PARALLAX vs MOBILE VERTICAL FLOW) ──
  const storyTrack = $('#story-track');
  const storySlider = $('#story-slider');

  if (storyTrack && storySlider) {
    // Elements setup for the 3 clean panels
    const panelPath = $('#path');
    const panelAbout = $('#story-about');
    const aboutPortraitFrame = $('#story-about .about-portrait-frame');
    const aboutPortraitImg = $('#story-about .about-portrait');

    // Split words inside a container for slow progressive reveals
    const splitWords = (el, className) => {
      if (!el || el.dataset.splitDone) return;
      const words = (el.textContent || '').trim().split(/\s+/);
      el.innerHTML = '';
      words.forEach((word, idx) => {
        const w = document.createElement('span');
        w.className = className;
        w.textContent = word;
        el.appendChild(w);
        if (idx < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.dataset.splitDone = '1';
    };

    // Split text nodes across all 3 #story-track pages for slow, smooth reveals
    if (panelAbout) {
      $$('.about-title .ln > span', panelAbout).forEach((span) => {
        if (span.dataset.splitDone) return;
        const raw = span.textContent || '';
        span.innerHTML = '';
        for (const ch of raw) {
          const el = document.createElement('span');
          el.className = 'about-char';
          el.innerHTML = ch === ' ' ? '&nbsp;' : ch;
          span.appendChild(el);
        }
        span.dataset.splitDone = '1';
      });
      splitWords($('.about-bio', panelAbout), 'about-bio-word');
    }
    if (panelPath) {
      $$('.col p', panelPath).forEach((p) => splitWords(p, 'path-word'));
    }
    const panelCraft = $('#craft');
    if (panelCraft) {
      $$('.pn:not(.f) p', panelCraft).forEach((p) => splitWords(p, 'craft-word'));
    }

    const revealAllStoryElements = () => {
      gsap.set(storyTrack, { autoAlpha: 1, pointerEvents: 'auto' });
      gsap.set(storySlider, { clearProps: 'transform', xPercent: 0 });
      storyTrack.classList.add('is-blinds-done');
      const heroEl = $('#hero');
      if (heroEl) heroEl.classList.remove('is-blinds-backdrop');
      gsap.set(
        '#story-about .about-wm, #story-about .about-head--left, #story-about .about-head--right, #story-about .about-char, #story-about .about-more, #story-about .about-more__dash, #story-about .about-bio, #story-about .about-bio-word, #story-about .about-meta, #story-about .about-meta__item, #story-about .about-stats, #story-about .about-stats > div, #story-about .about-socials, #story-about .about-portrait-frame, #story-about .about-portrait, #story-about .about-rail, #story-about .about-sun-arc, #path .ttl, #path .cols, #path .col, #path .yrs, #path .yr, #path .m1, #path .m2, #path .path-word, #craft .pn, #craft .pn-art, #craft .pn.f .disp, #craft .pn.f .arc, #craft .pn h3, #craft .craft-word',
        { clearProps: 'transform,opacity,clipPath,letterSpacing' }
      );
      $$('#story-about .cn').forEach((c) => {
        c.textContent = '0' + c.dataset.n;
      });
    };

    // Tablet & Desktop (>= 768px): Full Venetian Blinds + 3-Panel Horizontal Parallax Track
    mm.add('(min-width: 768px)', () => {
      if (calm) {
        revealAllStoryElements();
        return;
      }

      let storyTl = null;
      storyTrack.classList.remove('is-mobile-flow');

      // 1. Initial hidden/masked & horizontal parallax states across Pages 1, 2 & 3
      gsap.set('#path .ttl', { opacity: 0, x: 76, y: 20 });
      gsap.set('#path .col', { opacity: 0, x: 64, y: 28 });
      gsap.set('#path .path-word', { opacity: 0, y: 10 });
      gsap.set('#path .yr', { yPercent: 85, x: 48, scale: 0.78, opacity: 0 });
      gsap.set('#path .m2', { yPercent: 18, x: 60, opacity: 0.3 });
      gsap.set('#path .m1', { yPercent: 26, x: 90, opacity: 0.4 });

      const isDesktopCraft = window.matchMedia('(min-width: 901px)').matches;
      if (isDesktopCraft) {
        gsap.set('#craft .pn.f .disp', { y: 44, x: 40, opacity: 0, letterSpacing: '0.06em' });
        gsap.set('#craft .pn.f .arc', { scale: 0.48, x: -24, opacity: 0 });
        gsap.set('#craft .pn:not(.f)', { yPercent: 85, x: 56, opacity: 0.25 });
        gsap.set('#craft .pn:not(.f) h3', { y: 20, x: 24, opacity: 0 });
        gsap.set('#craft .craft-word', { opacity: 0, y: 10 });
        gsap.set('#craft .pn-art', { y: 36, opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' });
      } else {
        gsap.set('#craft .pn, #craft .pn-art, #craft .pn.f .disp, #craft .pn.f .arc, #craft .pn h3, #craft .craft-word', {
          yPercent: 0,
          x: 0,
          y: 0,
          opacity: 1,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          letterSpacing: '0em',
        });
      }

      // Page 1 (#story-about) initial states
      gsap.set('#story-about .about-rail', { scaleY: 0, transformOrigin: '50% 0%' });
      gsap.set('#story-about .about-wm', { opacity: 0, y: 40 });
      gsap.set('#story-about .about-char', { yPercent: 118, rotateZ: 2.5, opacity: 0 });
      gsap.set('#story-about .about-more', { opacity: 0, x: -16 });
      gsap.set('#story-about .about-more__dash', { scaleX: 0, transformOrigin: '0 50%' });
      gsap.set('#story-about .about-bio-word', { opacity: 0, y: 12 });
      gsap.set(['#story-about .about-meta__item', '#story-about .about-stats > div', '#story-about .about-socials'], {
        opacity: 0,
        y: 16,
      });

      if (aboutPortraitFrame) {
        gsap.set(aboutPortraitFrame, { clipPath: 'none', opacity: 1, y: 0 });
      }
      if (aboutPortraitImg) {
        gsap.set(aboutPortraitImg, { yPercent: 108, opacity: 0.08 });
      }

      const heroEl = $('#hero');
      const aboutCounters = $$('#story-about .cn');
      const aboutSunArc = $('#story-about .about-sun-arc');
      const clipSlats = $$('.story-clip-slat', storyTrack);
      const BLIND_SLAT_H = 1 / 8 + 0.0025;
      const BLIND_DONE_PROGRESS = 0.19;

      if (aboutSunArc) {
        gsap.set(aboutSunArc, { scaleX: 0, scaleY: 0.86, opacity: 0, transformOrigin: '0% 50%' });
      }
      if (clipSlats.length) {
        clipSlats.forEach((slat) => slat.setAttribute('height', '0'));
      }

      const setHeroBackdropLock = (lock) => {
        if (!heroEl) return;
        heroEl.classList.toggle('is-blinds-backdrop', Boolean(lock));
      };

      const syncBlindsStage = (progress, isActive) => {
        const done = progress >= BLIND_DONE_PROGRESS;
        const stStart = storyTl?.scrollTrigger?.start ?? 0;
        const aboveStory = window.scrollY <= stStart;
        storyTrack.classList.toggle('is-blinds-done', done);

        if (isActive || progress > 0.002) {
          gsap.set(storyTrack, { autoAlpha: 1, pointerEvents: 'auto' });
        } else if (aboveStory) {
          gsap.set(storyTrack, { autoAlpha: 0, pointerEvents: 'none' });
        }
        // Only hold hero fixed as a backdrop while blinds are actively slicing open over it
        setHeroBackdropLock(Boolean(isActive && !done && progress > 0));
      };

      gsap.set(storyTrack, { autoAlpha: 0, pointerEvents: 'none' });
      gsap.set(storySlider, { xPercent: 0 });
      if (aboutPortraitFrame) {
        gsap.set(aboutPortraitFrame, { clipPath: 'none', opacity: 1, y: 0 });
      }
      if (aboutPortraitImg) {
        gsap.set(aboutPortraitImg, { yPercent: 108, opacity: 0.08 });
      }
      gsap.set('#story-about .about-head--left', { x: -24, y: 14 });
      gsap.set('#story-about .about-head--right', { x: 24, y: 14 });

      // Master Staged Story Timeline: Direct Venetian Blinds (Hero -> About) + Pages 1 -> 2 -> 3
      storyTl = gsap.timeline({
        scrollTrigger: {
          trigger: storyTrack,
          id: 'story-track',
          pin: true,
          scrub: 0.25,
          start: 'top top',
          end: () => '+=' + Math.round(window.innerHeight * 5.2),
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onEnter: () => {
            gsap.set(storyTrack, { autoAlpha: 1, pointerEvents: 'auto' });
            setHeroBackdropLock(true);
          },
          onEnterBack: () => {
            gsap.set(storyTrack, { autoAlpha: 1, pointerEvents: 'auto' });
          },
          onLeave: () => {
            storyTrack.classList.add('is-blinds-done');
            setHeroBackdropLock(false);
          },
          onLeaveBack: () => {
            storyTrack.classList.remove('is-blinds-done');
            if (clipSlats.length) clipSlats.forEach((slat) => slat.setAttribute('height', '0'));
            gsap.set(storyTrack, { autoAlpha: 0, pointerEvents: 'none' });
            setHeroBackdropLock(false);
          },
          onUpdate: (self) => {
            syncBlindsStage(self.progress, self.isActive);
          },
        },
      });

      // ── STAGE 0: THICK SLOWER VENETIAN BLINDS SLICING HERO DIRECTLY INTO ABOUT ME WITH PARALLAX (t = 0.0 -> 1.85) ──
      if (clipSlats.length) {
        storyTl.to(
          clipSlats,
          {
            attr: { height: BLIND_SLAT_H },
            stagger: 0.078,
            duration: 0.72,
            ease: 'power2.inOut',
          },
          0
        );
      }

      if (aboutSunArc) {
        storyTl.to(aboutSunArc, { scaleX: 1, scaleY: 1, opacity: 1, duration: 0.95, ease: 'power3.out' }, 0.12);
      }

      storyTl
        .to('#story-about .about-rail', { scaleY: 1, stagger: 0.06, duration: 0.7, ease: 'power3.inOut' }, 0.06)
        .to('#story-about .about-wm', { opacity: 1, y: 0, stagger: 0.06, duration: 0.8, ease: 'power3.out' }, 0.08)
        .to(['#story-about .about-head--left', '#story-about .about-head--right'], { x: 0, y: 0, duration: 0.9, ease: 'power3.out' }, 0.12)
        .to('#story-about .about-char', {
          yPercent: 0,
          rotateZ: 0,
          opacity: 1,
          stagger: 0.022,
          duration: 0.72,
          ease: 'power3.out',
        }, 0.14)
        .to(aboutPortraitImg, { yPercent: 0, opacity: 1, duration: 1.78, ease: 'power1.out' }, 0.02)
        .to('#story-about .about-more', { opacity: 1, x: 0, duration: 0.55, ease: 'power2.out' }, 0.34)
        .to('#story-about .about-more__dash', { scaleX: 1, duration: 0.55, ease: 'power2.out' }, 0.38)
        .to('#story-about .about-bio-word', { opacity: 1, y: 0, stagger: 0.018, duration: 0.52, ease: 'power2.out' }, 0.38)
        .to('#story-about .about-meta__item', { opacity: 1, y: 0, stagger: 0.08, duration: 0.52, ease: 'power2.out' }, 0.52)
        .to('#story-about .about-stats > div', { opacity: 1, y: 0, stagger: 0.07, duration: 0.52, ease: 'power2.out' }, 0.56)
        .to('#story-about .about-socials', { opacity: 1, y: 0, duration: 0.55, ease: 'power2.out' }, 0.56)
        .to({ p: 0 }, {
          p: 1,
          duration: 0.78,
          ease: 'power2.out',
          onUpdate: function () {
            const prg = this.progress();
            aboutCounters.forEach((c) => {
              const n = +c.dataset.n;
              c.textContent = '0' + Math.round(prg * n);
            });
          },
        }, 0.54)
        .to('#story-about .about-wm--1, #story-about .about-wm--3, #story-about .about-wm--5', { y: -26, duration: 0.75, ease: 'none' }, 1.1)
        .to('#story-about .about-wm--2, #story-about .about-wm--4', { y: -14, duration: 0.75, ease: 'none' }, 1.1);

      // ── TRANSITION 1 -> 2 WITH MULTI-LAYER ENTRY & EXIT PARALLAX (t = 1.85 -> 3.35) ──
      storyTl
        .to(storySlider, { xPercent: -33.3333, duration: 1.5, ease: 'power2.inOut' }, 1.85)
        // Page 1 Exit Parallax Layers
        .to('#story-about .about-wm', { x: -130, opacity: 0.2, duration: 1.35, ease: 'power1.inOut' }, 1.85)
        .to(['#story-about .about-head--left', '#story-about .about-head--right'], { x: -60, opacity: 0.25, duration: 1.3, ease: 'power1.inOut' }, 1.85)
        .to(aboutPortraitFrame, { x: -95, opacity: 0.35, duration: 1.35, ease: 'power1.inOut' }, 1.85)
        .to(['#story-about .about-bio', '#story-about .about-meta', '#story-about .about-stats', '#story-about .about-socials'], {
          x: -36,
          opacity: 0.18,
          duration: 1.2,
          ease: 'power1.inOut',
        }, 1.85)
        // Page 2 (#path) Horizontal Entry Parallax & Slow Reveal (t = 2.15 -> 3.9)
        .to('#path .m2', { x: 0, yPercent: 0, opacity: 1, duration: 1.3, ease: 'power2.out' }, 2.15)
        .to('#path .m1', { x: 0, yPercent: 0, opacity: 1, duration: 1.35, ease: 'power2.out' }, 2.22)
        .to('#path .ttl', { opacity: 1, x: 0, y: 0, duration: 0.95, ease: 'power3.out' }, 2.28)
        .to('#path .col', { opacity: 1, x: 0, y: 0, stagger: 0.08, duration: 0.9, ease: 'power2.out' }, 2.42)
        .to('#path .yr', { yPercent: 0, x: 0, scale: 1, opacity: 1, stagger: 0.12, duration: 1.05, ease: 'back.out(1.25)' }, 2.52)
        .to('#path .path-word', { opacity: 1, y: 0, stagger: 0.022, duration: 0.65, ease: 'power2.out' }, 2.7);

      // ── STAGE 1 HOLD & MOUNTAIN DEPTH DRIFT (t = 3.15 -> 4.25) ──
      storyTl
        .to('#path .m2', { yPercent: -6, x: -18, duration: 1.1, ease: 'none' }, 3.15)
        .to('#path .m1', { yPercent: 3, x: 10, duration: 1.1, ease: 'none' }, 3.15);

      // ── TRANSITION 2 -> 3 WITH MULTI-LAYER ENTRY & EXIT PARALLAX (t = 4.25 -> 5.75) ──
      storyTl
        .to(storySlider, { xPercent: -66.6667, duration: 1.5, ease: 'power2.inOut' }, 4.25)
        // Page 2 (#path) Exit Parallax Layers
        .to(['#path .ttl', '#path .cols'], { x: -75, opacity: 0.2, duration: 1.25, ease: 'power1.inOut' }, 4.25)
        .to('#path .yrs', { x: -115, opacity: 0.15, duration: 1.3, ease: 'power1.inOut' }, 4.25)
        .to('#path .m2', { x: -145, opacity: 0.25, duration: 1.35, ease: 'power1.inOut' }, 4.25)
        .to('#path .m1', { x: -195, opacity: 0.2, duration: 1.35, ease: 'power1.inOut' }, 4.25);

      // Page 3 (#craft / What I make) Horizontal Entry Parallax & Slow Text Reveal (t = 4.7 -> 6.95)
      if (isDesktopCraft) {
        storyTl
          .to('#craft .pn.f .disp', { x: 0, y: 0, opacity: 1, letterSpacing: '0em', duration: 1.0, ease: 'power3.out' }, 4.7)
          .to('#craft .pn.f .arc', { scale: 1, x: 0, opacity: 1, duration: 1.15, ease: 'power2.out' }, 4.8)
          .to('#craft .pn:not(.f)', { yPercent: 0, x: 0, opacity: 1, stagger: 0.22, duration: 1.05, ease: 'power3.out' }, 4.9)
          .to('#craft .pn:not(.f) h3', { y: 0, x: 0, opacity: 1, stagger: 0.22, duration: 0.85, ease: 'power2.out' }, 5.1)
          .to('#craft .pn-art', { y: 0, opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', stagger: 0.22, duration: 1.05, ease: 'power3.out' }, 5.15)
          .to('#craft .craft-word', { opacity: 1, y: 0, stagger: 0.022, duration: 0.65, ease: 'power2.out' }, 5.3);
      }

      // ── STAGE 2 READ BUFFER (t = 6.95 -> 7.35) ──
      storyTl.to({}, { duration: 0.4 }, 6.95);
    });

    // Phone (<= 767px): Clean Vertical Scroll Flow + Lightweight Scroll Reveals (Zero horizontal pin or blinds)
    mm.add('(max-width: 767px)', () => {
      storyTrack.classList.add('is-mobile-flow');
      revealAllStoryElements();
      ScrollTrigger.create({
        trigger: storyTrack,
        id: 'story-track',
        start: 'top top',
        invalidateOnRefresh: true,
      });

      if (!calm) {
        gsap.from('#story-about .about-portrait-frame', {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#story-about', start: 'top 84%', once: true },
        });
        gsap.from('#story-about .about-stats > div', {
          y: 16,
          opacity: 0,
          stagger: 0.06,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#story-about .about-stats', start: 'top 90%', once: true },
        });
        gsap.from('#path .col', {
          y: 18,
          opacity: 0,
          stagger: 0.08,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#path .cols', start: 'top 88%', once: true },
        });
        gsap.from('#craft .pn:not(.f)', {
          y: 20,
          opacity: 0,
          stagger: 0.1,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '#craft', start: 'top 82%', once: true },
        });
      }
    });
  }

  // ── 05 · #pj (PROJECT SHOWCASE) ─────────────────────────
  const pjSec = $('#pj') || $('#work');
  if (pjSec) {
    // 1. Procedural Archangel wings (preserve rich markup if already present)
    const wings = pjSec.querySelector('#wings');
    if (wings && !wings.children.length) {
      const cx = 100,
        cy = 50,
        d = (r) => r.toFixed(2);
      const wing = (L, w, off, a0, a1, n) => {
        let s = '';
        for (let k = 0; k < n; k++) {
          const a = ((a0 + ((a1 - a0) * k) / (n - 1)) * Math.PI) / 180,
            c = Math.cos(a),
            si = Math.sin(a),
            l = L[k] * off,
            rx = cx + 14 * c,
            ry = cy + 14 * si,
            tx = cx + (14 + l) * c,
            ty = cy + (14 + l) * si,
            mx = (rx + tx) / 2,
            my = (ry + ty) / 2,
            px = -si * w,
            py = c * w;
          s += `<path class="dr" d="M${d(rx)} ${d(ry)}Q${d(mx + px)} ${d(my + py)} ${d(tx)} ${d(ty)}Q${d(mx - px)} ${d(my - py)} ${d(rx)} ${d(ry)}Z"/>`;
        }
        return s;
      };
      const L = [46, 60, 72, 80, 84, 82, 74, 62, 48];
      const h =
        wing(L, 5, 1, -78, 18, 9) +
        wing(L, 4, 0.62, -70, 12, 9) +
        wing([30, 38, 44, 48, 50, 48, 44, 38, 30], 3, 0.45, -62, 6, 9);
      wings.innerHTML = `<g>${h}</g><g transform="translate(200 0) scale(-1 1)">${h}</g><path class="dr" d="M100 35L114 40V52C114 62 108 68 100 73C92 68 86 62 86 52V40Z"/><path class="cp" d="M100 35L114 40V52C114 62 108 68 100 73C92 68 86 62 86 52V40Z" style="fill:#1a1a1c;stroke:none"/><path class="dr" d="M93 53L98 58L108 46" style="stroke:#bdb9a9;stroke-width:.8"/><g class="fx"><circle class="rp" cx="100" cy="54" r="19"/></g>`;
    }

    // 2. Stroke & element setup
    pjSec.querySelectorAll('.dr').forEach((e) => {
      e.setAttribute('pathLength', 1);
      e.style.strokeDasharray = 1;
      e.style.strokeDashoffset = 1;
    });
    const lnSpansPj = pjSec.querySelectorAll('.ln>span');
    if (lnSpansPj.length) gsap.set(lnSpansPj, { yPercent: 108 });
    const fdsPj = pjSec.querySelectorAll('.fd');
    if (fdsPj.length) gsap.set(fdsPj, { opacity: 0, y: 28 });
    const rlsPj = pjSec.querySelectorAll('.rl');
    if (rlsPj.length) gsap.set(rlsPj, { scaleX: 0, transformOrigin: '0 50%' });
    const cpsPj = pjSec.querySelectorAll('.cp');
    if (cpsPj.length) gsap.set(cpsPj, { scale: 0, transformOrigin: '50% 50%' });
    const fxsPj = pjSec.querySelectorAll('.fx');
    if (fxsPj.length) gsap.set(fxsPj, { opacity: 0 });
    const swissBarsPj = pjSec.querySelectorAll('.pj-swiss__bar');
    if (swissBarsPj.length) gsap.set(swissBarsPj, { scaleX: 0, transformOrigin: '0 50%' });
    const swissStepsPj = pjSec.querySelectorAll('.pj-swiss__step');
    if (swissStepsPj.length) gsap.set(swissStepsPj, { scaleY: 0, transformOrigin: '50% 100%' });

    const PL = Array.from(pjSec.querySelectorAll('.plane'));
    const Q = (i, s) => (PL[i] ? Array.from(PL[i].querySelectorAll(s)) : []);
    const B = Array.from(pjSec.querySelectorAll('.dots b'));
    const COL = ['#bdb9a9', '#1a1a1c', '#bdb9a9', '#1a1a1c', '#1a1a1c'];
    const ACT = ['#e53434', '#e53434', '#e53434', '#e53434', '#1a1a1c'];
    const TOT = 16.8;
    const W = [0, 2.8, 6.2, 9.6, 13.0];
    const cnt = pjSec.querySelector('.cnt');

    let TL = null;

    // 3D DepthGallery Carousel Controllers (active on desktop/tablet when visible, always active when visible on mobile stack)
    pjSec.querySelectorAll('[data-pj-carousel]').forEach((el) => {
      const hostPlane = el.closest('.plane');
      initDepthGallery(el, {
        calm,
        isSectionActive: () => {
          if (window.innerWidth <= 767) return true;
          return Boolean(TL?.scrollTrigger?.isActive) && !(hostPlane && hostPlane.inert);
        },
      });
    });

    const jumpToPlane = (i) => {
      if (window.innerWidth <= 767) {
        const targetPlane = PL[i];
        if (!targetPlane) return;
        const top = targetPlane.getBoundingClientRect().top + window.scrollY;
        if (lenis) lenis.scrollTo(top, { duration: 1.0 });
        else window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
        return;
      }
      const st = TL?.scrollTrigger;
      if (!st || W[i] === undefined) return;
      const y = st.start + (st.end - st.start) * Math.min(1, (W[i] + (i ? 2.4 : 1.4)) / TOT);
      if (lenis) {
        lenis.scrollTo(y, { duration: 1.6 });
      } else {
        window.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' });
      }
    };

    // Tablet & Desktop (>= 768px): Pinned 1050% Angular Wipe Showcase
    mm.add('(min-width: 768px)', () => {
      pjSec.classList.remove('is-mobile-stack');
      const lnSpansPj = pjSec.querySelectorAll('.ln>span');
      if (lnSpansPj.length) gsap.set(lnSpansPj, { yPercent: 108 });
      const fdsPj = pjSec.querySelectorAll('.fd');
      if (fdsPj.length) gsap.set(fdsPj, { opacity: 0, y: 28 });
      const rlsPj = pjSec.querySelectorAll('.rl');
      if (rlsPj.length) gsap.set(rlsPj, { scaleX: 0, transformOrigin: '0 50%' });
      const cpsPj = pjSec.querySelectorAll('.cp');
      if (cpsPj.length) gsap.set(cpsPj, { scale: 0, transformOrigin: '50% 50%' });
      const fxsPj = pjSec.querySelectorAll('.fx');
      if (fxsPj.length) gsap.set(fxsPj, { opacity: 0 });
      const swissBarsPj = pjSec.querySelectorAll('.pj-swiss__bar');
      if (swissBarsPj.length) gsap.set(swissBarsPj, { scaleX: 0, transformOrigin: '0 50%' });
      const swissStepsPj = pjSec.querySelectorAll('.pj-swiss__step');
      if (swissStepsPj.length) gsap.set(swissStepsPj, { scaleY: 0, transformOrigin: '50% 100%' });

      let cur0 = -1;
      const reveal = (T, i, t) => {
        const dr = Q(i, '.dr');
        const ln = Q(i, '.ln>span');
        const rl = Q(i, '.rl');
        const fd = Q(i, '.fd');
        const cp = Q(i, '.cp');
        const fx = Q(i, '.fx');
        const bar = Q(i, '.pj-swiss__bar');
        const step = Q(i, '.pj-swiss__step');
        if (bar.length) T.to(bar, { scaleX: 1, duration: 1.0, ease: 'power3.inOut' }, t);
        if (step.length) T.to(step, { scaleY: 1, duration: 1.1, ease: 'power3.out' }, t + 0.12);
        if (dr.length) T.to(dr, { strokeDashoffset: 0, stagger: 0.025, duration: 1.4, ease: 'power2.inOut' }, t + 0.15);
        if (ln.length) T.to(ln, { yPercent: 0, stagger: 0.12, duration: 1.1, ease: 'power3.out' }, t + 0.18);
        if (rl.length) T.to(rl, { scaleX: 1, stagger: 0.1, duration: 1.1, ease: 'power2.inOut' }, t + 0.35);
        if (fd.length) T.to(fd, { opacity: 1, y: 0, stagger: 0.08, duration: 0.9, ease: 'power2.out' }, t + 0.45);
        if (cp.length) T.to(cp, { scale: 1, stagger: 0.06, duration: 0.9, ease: 'back.out(1.5)' }, t + 0.52);
        if (fx.length) T.to(fx, { opacity: 1, duration: 1.1, ease: 'power2.out' }, t + 0.62);
      };

      PL.forEach((p, j) => {
        p.inert = j > 0;
      });
      if (B[0]) gsap.set(B[0], { scale: 1.7 });

      TL = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: pjSec,
          id: 'projects',
          start: 'top top',
          end: '+=1050%',
          pin: true,
          scrub: calm ? true : 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (s) => {
            const t = s.progress * TOT;
            let i = 0;
            for (let idx = W.length - 1; idx >= 1; idx -= 1) {
              if (t >= W[idx] + 0.7) {
                i = idx;
                break;
              }
            }
            if (i !== cur0) {
              cur0 = i;
              if (cnt) cnt.textContent = '0' + i + ' / 04';
              PL.forEach((p, j) => {
                p.inert = j !== i;
              });
            }
          },
        },
      });

      reveal(TL, 0, 0);

      [1, 2, 3, 4].forEach((i) => {
        const w = W[i];
        TL.fromTo(
          PL[i],
          { clipPath: 'polygon(130% 0%, 100% 0%, 100% 100%, 100% 100%)' },
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, -30% 100%)', duration: 1.8, ease: 'power2.inOut' },
          w
        ).fromTo(PL[i - 1], { scale: 1, x: 0 }, { scale: 0.97, x: '-3vw', duration: 1.8, ease: 'power2.inOut' }, w);

        const chrEl = pjSec.querySelector('.chr');
        if (chrEl) TL.to(chrEl, { color: COL[i], '--act': ACT[i], duration: 0.8 }, w + 0.5);
        if (B[i - 1]) TL.to(B[i - 1], { scale: 0, duration: 0.6 }, w + 0.4);
        if (B[i]) TL.to(B[i], { scale: 1.7, duration: 0.6 }, w + 0.6);

        reveal(TL, i, w + 0.9);
      });

      const hdEl = pjSec.querySelector('.hd');
      if (hdEl) TL.to(hdEl, { rotation: 360, duration: TOT }, 0);
      const dguEl = pjSec.querySelector('.dg u');
      if (dguEl) TL.fromTo(dguEl, { scaleX: 0 }, { scaleX: 1, duration: TOT }, 0);
      const wingsEl = pjSec.querySelector('#wings');
      if (wingsEl) {
        TL.fromTo(
          wingsEl,
          { rotation: -2 },
          { rotation: 2, duration: 4, ease: 'sine.inOut', transformOrigin: '50% 50%' },
          W[4] + 0.9
        );
      }
      TL.to({}, { duration: 0.01 }, TOT);

      return () => {
        TL = null;
      };
    });

    // Phone (<= 767px): Clean Vertical Stacked Project Plates (No pin, no polygon clip-path)
    mm.add('(max-width: 767px)', () => {
      pjSec.classList.add('is-mobile-stack');
      PL.forEach((p) => {
        p.inert = false;
        gsap.set(p, { clearProps: 'clipPath,transform,opacity' });
      });
      gsap.set(
        pjSec.querySelectorAll('.ln>span, .fd, .rl, .cp, .fx, .pj-swiss__bar, .pj-swiss__step'),
        { clearProps: 'transform,opacity,scaleX,scaleY,yPercent,y' }
      );
      pjSec.querySelectorAll('.dr').forEach((e) => {
        e.style.strokeDashoffset = '0';
      });

      ScrollTrigger.create({
        trigger: pjSec,
        id: 'projects',
        start: 'top top',
        invalidateOnRefresh: true,
      });

      if (!calm) {
        PL.slice(1).forEach((plane) => {
          const tx = plane.querySelector('.tx');
          if (tx) {
            gsap.from(tx, {
              y: 20,
              opacity: 0,
              duration: 0.6,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: plane, start: 'top 78%', once: true },
            });
          }
        });
      }
    });

    // Navigation dots & Front Cover directory interactive click-to-scroll + hover preview
    pjSec.querySelectorAll('.dots button').forEach((b, i) =>
      b.addEventListener('click', () => jumpToPlane(i))
    );
    pjSec.querySelectorAll('[data-pj-jump]').forEach((btn) =>
      btn.addEventListener('click', () => jumpToPlane(Number(btn.dataset.pjJump)))
    );

    const coverRows = Array.from(pjSec.querySelectorAll('[data-pj-cover-row]'));
    const coverPreviews = Array.from(pjSec.querySelectorAll('[data-pj-preview]'));
    const coverTitleEl = pjSec.querySelector('[data-pj-preview-title]');
    const coverNumEl = pjSec.querySelector('[data-pj-preview-num]');
    const coverCountEl = pjSec.querySelector('[data-pj-preview-count]');
    const folderEl = pjSec.querySelector('[data-pj-folder]');
    const folderMetaMap = {
      '1': '03 images · 2025',
      '2': '03 images · 2025',
      '3': '03 images · 2024',
      '4': '03 images · 2026',
    };
    let peekTimer = 0;

    const setCoverPreview = (idx, withPeek = true) => {
      coverRows.forEach((row) =>
        row.classList.toggle('is-preview', row.dataset.pjCoverRow === idx)
      );
      coverPreviews.forEach((p) =>
        p.classList.toggle('is-active', p.dataset.pjPreview === idx)
      );
      const activeRow = coverRows.find((r) => r.dataset.pjCoverRow === idx);
      const titleText = activeRow?.querySelector('.pj-cover__b-title')?.textContent;
      if (coverTitleEl && titleText) coverTitleEl.textContent = titleText;
      if (coverNumEl) coverNumEl.textContent = `0${idx}`;
      if (coverCountEl) coverCountEl.textContent = folderMetaMap[idx] || '03 images';
      if (folderEl) {
        folderEl.dataset.pjJump = idx;
        folderEl.setAttribute('aria-label', `Open ${titleText || 'project'} plate`);
        if (withPeek && !calm) {
          folderEl.classList.add('is-peek');
          if (peekTimer) clearTimeout(peekTimer);
          peekTimer = setTimeout(() => {
            folderEl.classList.remove('is-peek');
          }, 950);
        }
      }
    };
    coverRows.forEach((row) => {
      const idx = row.dataset.pjCoverRow;
      row.addEventListener('mouseenter', () => setCoverPreview(idx, true));
      row.addEventListener('focus', () => setCoverPreview(idx, true));
    });
    if (folderEl) {
      folderEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          jumpToPlane(Number(folderEl.dataset.pjJump || '1'));
        }
      });
    }

    pjSec.querySelectorAll('a[href="#"]').forEach((a) =>
      a.addEventListener('click', (e) => e.preventDefault())
    );
  }

  // ── 04B · #achievements (ACHIEVEMENTS LEDGER & MEDIA EXHIBITION GALLERY) ──
  const agSec = $('#achievements');
  if (agSec) {
    ScrollTrigger.create({
      trigger: agSec,
      id: 'achievements',
      start: 'top top',
      invalidateOnRefresh: true,
    });

    if (!calm) {
      gsap.from('#achievements .ag-title .ln > span', {
        yPercent: 108,
        stagger: 0.12,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '#achievements',
          start: 'top 86%',
          once: true,
        },
      });
      gsap.fromTo(
        '#achievements .ag-row',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          stagger: 0.065,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '#achievements .ag-ledger',
            start: 'top 90%',
            once: true,
          },
        }
      );
    }

    // Framer-Inspired Shaped Bento Masonry (Images & Videos) + Editorial Split Viewing Panel
    const agFilterBtns = $$('[data-ag-filter]', agSec);
    const agLedger = $('.ag-ledger', agSec);
    const agRowsAll = $$('.ag-row', agSec);
    const agModal = $('#ag-modal');
    const agGrid = $('[data-ag-deck]', agSec);
    const agCount = $('[data-ag-count]', agSec);
    const agSubtitle = $('[data-ag-subtitle]', agSec);
    const deckOpenBtn = $('[data-ag-deck-open]', agSec);
    const modalCount = $('[data-ag-modal-count]', agModal);
    const modalMeta = $('[data-ag-modal-meta]', agModal);
    const modalTitle = $('[data-ag-modal-title]', agModal);
    const modalDesc = $('[data-ag-modal-desc]', agModal);
    const modalStage = $('[data-ag-modal-stage]', agModal);
    const modalThumbsWrap = $('[data-ag-modal-thumbs]', agModal);
    const prevBtns = $$('[data-ag-prev]', agModal);
    const nextBtns = $$('[data-ag-next]', agModal);
    const reactBtns = $$('[data-ag-react]', agSec);

    const createMediaElement = (item, mode = 'card') => {
      if (item.type === 'video') {
        const video = document.createElement('video');
        video.className = 'ag-art';
        video.src = item.src;
        if (item.poster) video.poster = item.poster;
        video.playsInline = true;
        if (mode === 'modal') {
          video.controls = true;
          video.autoplay = true;
          video.loop = true;
          video.preload = 'auto';
        } else {
          video.muted = true;
          video.loop = true;
          video.autoplay = true;
          video.preload = 'metadata';
        }
        return video;
      }

      const img = document.createElement('img');
      img.className = 'ag-art';
      img.src = item.src;
      img.alt = item.alt || item.title || '';
      img.decoding = 'async';
      const pos = mode === 'thumb' ? item.thumbPosition || item.objectPosition : item.objectPosition;
      if (pos) img.style.objectPosition = pos;
      return img;
    };

    const agCards = [];
    const agModalThumbs = [];

    const applyCardPlacement = (card, item, idx, useMetro) => {
      const m = item.metro || {};
      const colSpan = Math.max(1, Math.min(4, m.colSpan || 1));
      const rowSpan = Math.max(1, Math.min(6, m.rowSpan || 1));
      if (useMetro && m.colStart && m.rowStart && idx < 8) {
        card.style.gridColumn = `${m.colStart} / span ${colSpan}`;
        card.style.gridRow = `${m.rowStart} / span ${rowSpan}`;
      } else {
        card.style.gridColumn = `span ${colSpan}`;
        card.style.gridRow = `span ${rowSpan}`;
      }
    };

    GALLERY_MEDIA.forEach((item, idx) => {
      const cats = (item.categories || ['gallery']).join(' ');

      if (agGrid) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `ag-masonry__card${idx === 0 ? ' is-selected' : ''}`;
        card.dataset.agItem = '';
        card.dataset.agIndex = String(idx);
        card.dataset.cat = cats;
        card.dataset.agTitle = item.title || '';
        card.dataset.agMeta = item.meta || '';
        card.dataset.agDesc = item.desc || '';
        card.setAttribute('aria-label', `Inspect ${item.title}`);

        applyCardPlacement(card, item, idx, GALLERY_MEDIA.length <= 8);

        const mediaWrap = document.createElement('div');
        mediaWrap.className = 'ag-media-wrapper';
        mediaWrap.appendChild(createMediaElement(item, 'card'));

        const overlay = document.createElement('div');
        overlay.className = 'ag-card__overlay';
        overlay.setAttribute('aria-hidden', 'true');

        if (item.type === 'video') {
          const typeSpan = document.createElement('span');
          typeSpan.className = 'ag-frame__type';
          typeSpan.textContent = '▶ Video';
          card.appendChild(typeSpan);
        }

        const votedBadge = document.createElement('span');
        votedBadge.className = 'ag-card__voted';
        votedBadge.setAttribute('aria-hidden', 'true');
        const votedImg = document.createElement('img');
        votedImg.src = '/img/ace-happy.png';
        votedImg.alt = '';
        votedImg.decoding = 'async';
        votedBadge.appendChild(votedImg);

        const label = document.createElement('div');
        label.className = 'ag-card__label';
        const h3 = document.createElement('h3');
        h3.textContent = item.shortTitle || item.title || '';
        const p = document.createElement('p');
        p.textContent = item.subtitle || item.meta || '';
        label.appendChild(h3);
        label.appendChild(p);

        card.appendChild(mediaWrap);
        card.appendChild(overlay);
        card.appendChild(votedBadge);
        card.appendChild(label);

        agGrid.appendChild(card);
        agCards.push(card);
      }

      if (modalThumbsWrap) {
        const mThumb = document.createElement('button');
        mThumb.type = 'button';
        mThumb.className = `ag-modal__thumb${idx === 0 ? ' is-active' : ''}`;
        mThumb.dataset.agModalThumb = String(idx);
        mThumb.ariaLabel = `Jump to ${item.title}`;
        mThumb.appendChild(createMediaElement(item, 'thumb'));
        modalThumbsWrap.appendChild(mThumb);
        agModalThumbs.push(mThumb);
      }
    });

    if (agSubtitle) {
      const videoCount = GALLERY_MEDIA.filter((m) => m.type === 'video').length;
      const photoCount = GALLERY_MEDIA.length - videoCount;
      const summary = videoCount
        ? `${photoCount} photos & ${videoCount} video${videoCount > 1 ? 's' : ''}`
        : `${photoCount} archival frames`;
      agSubtitle.textContent = `${summary} · click any frame to open viewing panel`;
    }

    let activeIdx = 0;
    let visibleIndices = agCards.map((_, i) => i);

    // Synced Ace Badge Reaction State (Keyed by stable media ID)
    const VOTE_STORAGE_KEY = 'sg_plate_votes_v2';
    const plateVotes = (() => {
      try {
        const parsed = JSON.parse(window.localStorage.getItem(VOTE_STORAGE_KEY) || '{}');
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    })();

    const getMediaKey = (cardIdx) => GALLERY_MEDIA[cardIdx]?.id || `plate-${cardIdx}`;

    const getPlateState = (cardIdx) => {
      const key = getMediaKey(cardIdx);
      if (!plateVotes[key]) plateVotes[key] = { like: 0, dislike: 0, choice: null };
      return plateVotes[key];
    };

    const syncCardBadges = () => {
      agCards.forEach((card, idx) => {
        const st = getPlateState(idx);
        card.classList.toggle('is-selected', idx === activeIdx);
        card.dataset.voted = st.choice || '';
        const votedImg = card.querySelector('.ag-card__voted img');
        if (votedImg && st.choice) {
          votedImg.src = st.choice === 'like' ? '/img/ace-happy.png' : '/img/ace-sad.png';
        }
      });
    };

    const syncReactionsUI = (cardIdx = activeIdx) => {
      const st = getPlateState(cardIdx);
      reactBtns.forEach((btn) => {
        const type = btn.dataset.agReact;
        const active = st.choice === type;
        btn.classList.toggle('is-voted', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        const countEl = btn.querySelector('[data-ag-react-count]');
        if (countEl && type) countEl.textContent = String(st[type] || 0);
      });
      syncCardBadges();
    };

    syncReactionsUI(0);

    reactBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.agReact;
        if (type !== 'like' && type !== 'dislike') return;
        const st = getPlateState(activeIdx);
        const opposite = type === 'like' ? 'dislike' : 'like';

        if (st.choice === type) {
          st[type] = Math.max(0, (st[type] || 0) - 1);
          st.choice = null;
        } else {
          if (st.choice === opposite) {
            st[opposite] = Math.max(0, (st[opposite] || 0) - 1);
          }
          st[type] = (st[type] || 0) + 1;
          st.choice = type;
        }

        try {
          window.localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(plateVotes));
        } catch {
          /* ignore storage quota failures */
        }

        syncReactionsUI(activeIdx);

        if (!calm) {
          const iconImg = btn.querySelector('.ag-react-btn__icon img');
          if (iconImg) {
            gsap.fromTo(
              iconImg,
              { scale: 0.72, rotation: type === 'like' ? -18 : 18 },
              { scale: 1, rotation: 0, duration: 0.56, ease: 'elastic.out(1.2, 0.45)', overwrite: true }
            );
          }
        }
      });
    });

    // Framer-like Masonry IntersectionObserver Stagger Reveal (Reliable on all scroll/jump paths)
    if (!calm && agGrid && agCards.length) {
      let masonryRevealed = false;
      const revealMasonryCards = () => {
        if (masonryRevealed) return;
        masonryRevealed = true;
        gsap.fromTo(
          agCards,
          { y: 24, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.65,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      };

      const rect = agGrid.getBoundingClientRect();
      if (rect.top < window.innerHeight * 1.1 && rect.bottom > 0) {
        revealMasonryCards();
      } else if (typeof IntersectionObserver === 'function') {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries.some((e) => e.isIntersecting)) {
              revealMasonryCards();
              io.disconnect();
            }
          },
          { threshold: 0.04, rootMargin: '120px 0px' }
        );
        io.observe(agGrid);
      }
    }

    // Pause grid background videos when #achievements scrolls out of view
    if (agGrid && typeof IntersectionObserver === 'function') {
      const cardVideos = $$('video.ag-art', agGrid);
      if (cardVideos.length) {
        const vio = new IntersectionObserver(
          (entries) => {
            const visible = Boolean(entries[0]?.isIntersecting);
            cardVideos.forEach((v) => {
              if (visible && !calm) v.play().catch(() => {});
              else v.pause();
            });
          },
          { threshold: 0.05 }
        );
        vio.observe(agSec);
      }
    }

    const renderModalCard = (target) => {
      const cardIdx = typeof target === 'number' ? target : agCards.indexOf(target);
      const item = GALLERY_MEDIA[cardIdx];
      if (!item || !agModal) return;

      activeIdx = cardIdx;
      const visiblePos = Math.max(0, visibleIndices.indexOf(cardIdx));
      const kindLabel = item.type === 'video' ? 'VIDEO' : 'PHOTO';

      if (modalCount) {
        modalCount.textContent = `${String(visiblePos + 1).padStart(2, '0')} / ${String(visibleIndices.length).padStart(2, '0')} · ${kindLabel}`;
      }
      if (modalMeta) modalMeta.textContent = item.meta || '';
      if (modalTitle) modalTitle.textContent = item.title || '';
      if (modalDesc) modalDesc.textContent = item.desc || '';
      if (modalStage) {
        const existingVid = modalStage.querySelector('video');
        if (existingVid) existingVid.pause();
        modalStage.innerHTML = '';
        modalStage.appendChild(createMediaElement(item, 'modal'));
      }

      agModalThumbs.forEach((mTh, idx) => {
        const isVis = visibleIndices.includes(idx);
        mTh.classList.toggle('is-hidden', !isVis);
        mTh.classList.toggle('is-active', idx === cardIdx);
        if (idx === cardIdx) {
          mTh.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        }
      });

      agModal.classList.add('is-open');
      agModal.setAttribute('aria-hidden', 'false');
      syncReactionsUI(cardIdx);
      if (lenis) lenis.stop();
    };

    const closeModal = () => {
      if (!agModal || !agModal.classList.contains('is-open')) return;
      const modalVideo = modalStage?.querySelector('video');
      if (modalVideo) modalVideo.pause();
      agModal.classList.remove('is-open');
      agModal.setAttribute('aria-hidden', 'true');
      syncReactionsUI(activeIdx);
      if (lenis) lenis.start();
    };

    const stepModal = (dir) => {
      if (!visibleIndices.length) return;
      const curPos = Math.max(0, visibleIndices.indexOf(activeIdx));
      const nextCardIdx = visibleIndices[(curPos + dir + visibleIndices.length) % visibleIndices.length];
      renderModalCard(nextCardIdx);
    };

    if (deckOpenBtn) {
      deckOpenBtn.addEventListener('click', () => {
        const target = visibleIndices.includes(activeIdx) ? activeIdx : visibleIndices[0] ?? 0;
        renderModalCard(target);
      });
    }

    agFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.agFilter || 'all';
        agFilterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        let visibleRows = 0;
        agRowsAll.forEach((row) => {
          const cats = (row.dataset.cat || '').split(/\s+/);
          const show = filter === 'all' || cats.includes(filter);
          row.classList.toggle('is-hidden', !show);
          if (show) visibleRows += 1;
        });

        if (agLedger) {
          agLedger.classList.toggle('is-hidden', visibleRows === 0);
        }

        const isFullSet = (filter === 'all' || filter === 'gallery') && GALLERY_MEDIA.length <= 8;
        if (agGrid) agGrid.classList.toggle('is-filtered', !isFullSet);

        visibleIndices = [];
        agCards.forEach((card, idx) => {
          const cats = (card.dataset.cat || '').split(/\s+/);
          const show = filter === 'all' || cats.includes(filter);
          card.classList.toggle('is-hidden', !show);
          applyCardPlacement(card, GALLERY_MEDIA[idx], idx, isFullSet);
          if (show) visibleIndices.push(idx);
        });

        if (!visibleIndices.includes(activeIdx)) {
          activeIdx = visibleIndices[0] ?? 0;
        }
        if (agCount) {
          agCount.textContent = `${String(visibleIndices.length).padStart(2, '0')} FRAMES`;
        }
        syncReactionsUI(activeIdx);
        // Pause grid background videos when #achievements scrolls out of view
    if (agGrid && typeof IntersectionObserver === 'function') {
      const cardVideos = $$('video.ag-art', agGrid);
      if (cardVideos.length) {
        const vio = new IntersectionObserver(
          (entries) => {
            const visible = Boolean(entries[0]?.isIntersecting);
            cardVideos.forEach((v) => {
              if (visible && !calm) v.play().catch(() => {});
              else v.pause();
            });
          },
          { threshold: 0.05 }
        );
        vio.observe(agSec);
      }
    }

    ScrollTrigger.refresh();
      });
    });

    agCards.forEach((card, cardIdx) => {
      card.addEventListener('pointerenter', () => {
        activeIdx = cardIdx;
        syncReactionsUI(cardIdx);
      });
      card.addEventListener('click', () => renderModalCard(cardIdx));
    });

    agModalThumbs.forEach((mTh) =>
      mTh.addEventListener('click', () => {
        const idx = Number(mTh.dataset.agModalThumb);
        if (!Number.isNaN(idx)) renderModalCard(idx);
      })
    );

    $$('[data-ag-close]', agModal).forEach((el) => el.addEventListener('click', closeModal));
    prevBtns.forEach((b) => b.addEventListener('click', () => stepModal(-1)));
    nextBtns.forEach((b) => b.addEventListener('click', () => stepModal(1)));
    window.addEventListener('keydown', (e) => {
      if (!agModal?.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') stepModal(-1);
      else if (e.key === 'ArrowRight') stepModal(1);
    });

    // Kinetic Achievement Stack Hover Preview + Modal Activation
    const agRows = $$('.ag-row[data-ag-plate]', agSec);
    const agPreview = $('#ag-preview', agSec);
    const agPreviewStage = $('[data-ag-preview-stage]', agPreview);
    const agPreviewMeta = $('[data-ag-preview-meta]', agPreview);

    agRows.forEach((row) => {
      const openRowPlate = () => {
        const idx = Number(row.dataset.agPlate);
        if (!Number.isNaN(idx) && agCards[idx]) {
          renderModalCard(agCards[idx]);
        }
      };
      row.addEventListener('click', openRowPlate);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openRowPlate();
        }
      });
    });

    if (
      agPreview &&
      agPreviewStage &&
      agRows.length &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      const xTo = gsap.quickTo(agPreview, 'x', { duration: 0.38, ease: 'power3.out' });
      const yTo = gsap.quickTo(agPreview, 'y', { duration: 0.38, ease: 'power3.out' });
      const rotTo = gsap.quickTo(agPreview, 'rotation', { duration: 0.45, ease: 'power3.out' });

      let lastX = 0;
      let rotDecayTimer = 0;
      let activeRow = null;
      let previewVisible = false;

      const positionPreview = (clientX, clientY, immediate = false) => {
        const w = agPreview.offsetWidth || 320;
        const h = agPreview.offsetHeight || 240;
        const pad = 20;
        let tx = clientX + 28;
        if (tx + w > window.innerWidth - pad) {
          tx = Math.max(pad, clientX - w - 28);
        }
        const ty = Math.min(Math.max(pad, clientY - h * 0.48), window.innerHeight - h - pad);

        if (immediate) {
          gsap.set(agPreview, { x: tx, y: ty, rotation: 0 });
        } else {
          xTo(tx);
          yTo(ty);
        }
      };

      const setPreviewContent = (row) => {
        const idx = Number(row.dataset.agPlate);
        const card = agCards[idx];
        if (!card) return;
        const art = $('.ag-art', card);
        agPreviewStage.innerHTML = '';
        if (art) {
          agPreviewStage.appendChild(art.cloneNode(true));
        }
        if (agPreviewMeta) {
          agPreviewMeta.textContent = card.dataset.agMeta || '';
        }
        if (!calm) {
          gsap.fromTo(
            agPreviewStage,
            { opacity: 0.45, scale: 1.06 },
            { opacity: 1, scale: 1, duration: 0.32, ease: 'power2.out' }
          );
        }
      };

      const showPreview = (row, clientX, clientY) => {
        if (activeRow !== row) {
          if (activeRow) activeRow.classList.remove('is-preview');
          activeRow = row;
          row.classList.add('is-preview');
          setPreviewContent(row);
        }
        if (!previewVisible) {
          previewVisible = true;
          lastX = clientX;
          positionPreview(clientX, clientY, true);
          agPreview.classList.add('is-visible');
          gsap.to(agPreview, { opacity: 1, duration: calm ? 0.1 : 0.24, ease: 'power2.out', overwrite: 'auto' });
        }
      };

      const hidePreview = () => {
        if (!previewVisible) return;
        previewVisible = false;
        if (activeRow) {
          activeRow.classList.remove('is-preview');
          activeRow = null;
        }
        agPreview.classList.remove('is-visible');
        rotTo(0);
        gsap.to(agPreview, { opacity: 0, duration: calm ? 0.1 : 0.22, ease: 'power2.in', overwrite: 'auto' });
      };

      agRows.forEach((row) => {
        row.addEventListener('pointerenter', (e) => {
          showPreview(row, e.clientX, e.clientY);
        });
        row.addEventListener('pointermove', (e) => {
          showPreview(row, e.clientX, e.clientY);
          positionPreview(e.clientX, e.clientY, false);
          if (!calm) {
            const dx = e.clientX - lastX;
            lastX = e.clientX;
            const tilt = Math.max(-7.5, Math.min(7.5, dx * 0.28));
            rotTo(tilt);
            clearTimeout(rotDecayTimer);
            rotDecayTimer = window.setTimeout(() => rotTo(0), 90);
          }
        });
      });

      if (agLedger) {
        agLedger.addEventListener('pointerleave', hidePreview);
      }
      window.addEventListener('scroll', hidePreview, { passive: true });
    }
  }

  // ── 07 · #rows (BRAND FILM: 1920x1080 Canvas Motion Reel) ──
  const rowsSec = $('#rows');
  if (rowsSec) {
    initBrandFilm(rowsSec, { calm });
    ScrollTrigger.create({
      trigger: rowsSec,
      id: 'rows',
      start: 'top top',
      invalidateOnRefresh: true,
    });
  }

  // ── 08 · #split (MANIFESTO POSTER: Editorial Stagger & Serpentine Parallax) ──
  const splitSec = $('#split');
  if (splitSec) {
    ScrollTrigger.create({
      trigger: '#split',
      id: 'split',
      start: 'top top',
      end: 'bottom top',
      invalidateOnRefresh: true,
    });

    if (!calm) {
      gsap.from('#split .mf-line', {
        y: 36,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#split .manifesto-top', start: 'top 86%', once: true },
      });
      gsap.from('#split .mf-right > *', {
        y: 22,
        opacity: 0,
        stagger: 0.1,
        duration: 0.85,
        ease: 'power2.out',
        delay: 0.12,
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#split .manifesto-top', start: 'top 86%', once: true },
      });
      gsap.from('#split .mf-figure', {
        y: 34,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '#split .manifesto-scene', start: 'top 92%', once: true },
      });

      mm.add('(min-width: 768px)', () => {
        gsap.to('#split .mf-coil--left', {
          x: -28,
          y: 12,
          ease: 'none',
          scrollTrigger: { trigger: '#split', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        });
        gsap.to('#split .mf-coil--right', {
          x: 30,
          y: 14,
          ease: 'none',
          scrollTrigger: { trigger: '#split', start: 'top bottom', end: 'bottom top', scrub: 0.5 },
        });
      });
    }
  }

  // ── 09 · #contact (TRANSMISSION STAGE: Explosive Headline Rise & Magnetic Pulse) ──
  const contactSec = $('#contact');
  if (contactSec) {
    ScrollTrigger.create({
      trigger: '#contact',
      id: 'contact',
      start: 'top top',
      invalidateOnRefresh: true,
    });

    if (!calm) {
      // Explosive staggered headline reveal
      gsap.from('#contact .cta h2', {
        y: 64,
        opacity: 0,
        duration: 1.05,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .cta',
          start: 'top 88%',
          once: true,
        },
      });

      // Magnetic contact button pulse entrance
      gsap.from('#contact .btn', {
        scale: 0.72,
        opacity: 0,
        duration: 0.9,
        ease: 'back.out(1.6)',
        delay: 0.18,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .cta',
          start: 'top 88%',
          once: true,
        },
      });

      // Footer columns smooth stagger
      gsap.from('#contact .footer-col', {
        y: 26,
        opacity: 0,
        stagger: 0.08,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .footer-meta-grid',
          start: 'top 90%',
          once: true,
        },
      });

      // Center quote graphic poster reveal (triggered when quote enters viewport)
      gsap.from('#contact .fq-line', {
        yPercent: 45,
        opacity: 0,
        stagger: 0.1,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .footer-quote',
          start: 'top 86%',
          once: true,
        },
      });
      gsap.from('#contact .fq-script', {
        y: 22,
        opacity: 0,
        scale: 0.92,
        duration: 0.9,
        delay: 0.24,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .footer-quote',
          start: 'top 86%',
          once: true,
        },
      });
      const markPaths = $$('#contact .fq-mark path');
      if (markPaths.length) {
        gsap.set(markPaths, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.to(markPaths, {
          strokeDashoffset: 0,
          stagger: 0.14,
          duration: 0.9,
          delay: 0.32,
          ease: 'power2.inOut',
          scrollTrigger: {
            trigger: '#contact .footer-quote',
            start: 'top 86%',
            once: true,
          },
        });
      }

      gsap.from('#contact .fq-mark', {
        opacity: 0,
        scale: 0.85,
        stagger: 0.08,
        duration: 0.75,
        delay: 0.28,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '#contact .footer-quote',
          start: 'top 86%',
          once: true,
        },
      });

      mm.add('(min-width: 768px)', () => {
        // Ambient quote symbol tweens run only on Tablet/Desktop while #contact is in view
        const xTween = gsap.to('#contact .fq-mark--x', {
          rotation: 12,
          y: -4,
          duration: 2.8,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        });
        const arrTween = gsap.to('#contact .fq-mark--arr', {
          x: -6,
          y: 6,
          duration: 2.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        });
        ScrollTrigger.create({
          trigger: '#contact',
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => { xTween.play(); arrTween.play(); },
          onLeave: () => { xTween.pause(); arrTween.pause(); },
          onEnterBack: () => { xTween.play(); arrTween.play(); },
          onLeaveBack: () => { xTween.pause(); arrTween.pause(); },
        });

        // Panoramic banner wordmark subtle parallax
        gsap.fromTo(
          '#contact .footer-banner__word',
          { yPercent: 30, opacity: 0.35 },
          {
            yPercent: 0,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#contact',
              start: 'top 75%',
              end: 'bottom bottom',
              scrub: 0.45,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    }
  }


  ScrollTrigger.refresh();
}

