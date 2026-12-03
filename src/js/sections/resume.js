import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { gsap, ScrollTrigger, lockScroll, scrollToTarget } from '../core/scroll.js';
import { reducedMotion } from '../core/utils.js';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const PDF_URL = '/resume.pdf';

/**
 * Full-Screen Custom Black-Canvas PDF Viewer Controller.
 * Slides the portfolio completely off-screen when opening, renders the actual
 * PDF document via PDF.js on a custom black-canvas browser-style viewer UI,
 * and transitions smoothly back when clicking the top Back button.
 */
export function initResume() {
  const mainEl = document.getElementById('top');
  const drawer = document.getElementById('resume-drawer');
  if (!mainEl || !drawer) return;

  const backBtn = drawer.querySelector('.resume-btn-back');
  const openTriggers = Array.from(document.querySelectorAll('[data-resume-open]'));
  const closeTriggers = Array.from(document.querySelectorAll('[data-resume-close]'));

  const sidebarEl = drawer.querySelector('[data-pdf-sidebar]');
  const sidebarToggleBtn = drawer.querySelector('[data-pdf-toggle-sidebar]');
  const thumbsEl = drawer.querySelector('[data-pdf-thumbs]');
  const viewportEl = drawer.querySelector('[data-pdf-viewport]');
  const pagesEl = drawer.querySelector('[data-pdf-pages]');
  const cornerButtons = Array.from(document.querySelectorAll('.corner-word-btn'));
  const navTopTriggers = Array.from(document.querySelectorAll('[data-nav-top]'));
  const statusEl = drawer.querySelector('[data-pdf-status]');
  const pageNumEl = drawer.querySelector('[data-pdf-page-num]');
  const pageCountEl = drawer.querySelector('[data-pdf-page-count]');
  const zoomLabelEl = drawer.querySelector('[data-pdf-zoom-label]');
  const prevBtn = drawer.querySelector('[data-pdf-prev]');
  const nextBtn = drawer.querySelector('[data-pdf-next]');
  const zoomOutBtn = drawer.querySelector('[data-pdf-zoom-out]');
  const zoomInBtn = drawer.querySelector('[data-pdf-zoom-in]');
  const fitBtn = drawer.querySelector('[data-pdf-fit]');
  const printBtn = drawer.querySelector('[data-pdf-print]');

  if (!openTriggers.length || !viewportEl || !pagesEl) return;

  const calm = reducedMotion();
  gsap.set(drawer, { xPercent: 100 });

  let isOpen = false;
  let activeTl = null;
  let frozenPins = [];

  let pdfDoc = null;
  let pdfLoadPromise = null;
  let thumbnailsRendered = false;
  let currentPage = 1;
  let currentScale = 1.25;
  let fitMode = 'width'; // 'width' | 'page' | 'manual'
  let renderSeq = 0;
  let activeTasks = [];
  let pageWraps = [];
  let thumbButtons = [];

  const freezeActivePins = () => {
    if (frozenPins.length) return;
    const mainRectTop = mainEl.getBoundingClientRect().top;
    const seen = new Set();

    const candidates = ScrollTrigger.getAll().map((st) => st.pin);
    const heroPinEl = document.getElementById('hero');
    if (heroPinEl) candidates.push(heroPinEl);

    candidates.forEach((pin) => {
      if (!pin || seen.has(pin) || !mainEl.contains(pin)) return;
      if (getComputedStyle(pin).position === 'fixed') {
        seen.add(pin);
        const offsetTop = pin.getBoundingClientRect().top - mainRectTop;
        frozenPins.push({ el: pin, origTop: pin.style.top });
        pin.style.top = `${offsetTop}px`;
      }
    });
  };

  const restoreFrozenPins = () => {
    frozenPins.forEach(({ el, origTop }) => {
      el.style.top = origTop || '';
    });
    frozenPins = [];
  };

  const updateToolbarState = () => {
    const total = pdfDoc ? pdfDoc.numPages : 1;
    if (pageNumEl) pageNumEl.textContent = String(currentPage);
    if (pageCountEl) pageCountEl.textContent = String(total);
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= total;
    if (zoomLabelEl) zoomLabelEl.textContent = `${Math.round((currentScale / 1.333) * 100)}%`;

    thumbButtons.forEach((btn, idx) => {
      btn.classList.toggle('is-active', idx + 1 === currentPage);
    });
  };

  const computeFitScale = (pageViewport1, mode) => {
    const viewW = Math.max(260, viewportEl.clientWidth - (window.innerWidth <= 900 ? 24 : 64));
    const viewH = Math.max(260, viewportEl.clientHeight - 48);
    if (mode === 'page') {
      return Math.min(viewW / pageViewport1.width, viewH / pageViewport1.height);
    }
    const maxDesktopWidth = window.innerWidth <= 900 ? viewW : Math.min(viewW, 860);
    return maxDesktopWidth / pageViewport1.width;
  };

  const renderThumbnails = async (doc) => {
    if (!thumbsEl || thumbnailsRendered) return;
    thumbnailsRendered = true;
    thumbsEl.innerHTML = '';
    thumbButtons = [];

    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const vp1 = page.getViewport({ scale: 1 });
      const thumbScale = (116 / vp1.width) * Math.min(window.devicePixelRatio || 1, 2);
      const tvp = page.getViewport({ scale: thumbScale });

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'resume-pdf-thumb';
      btn.setAttribute('aria-label', `Go to page ${i}`);
      if (i === currentPage) btn.classList.add('is-active');

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(tvp.width);
      canvas.height = Math.round(tvp.height);
      const ctx = canvas.getContext('2d', { alpha: false });
      await page.render({ canvasContext: ctx, viewport: tvp }).promise;

      const label = document.createElement('span');
      label.textContent = String(i);

      btn.appendChild(canvas);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        scrollToPage(i);
        if (window.innerWidth <= 900) {
          sidebarEl?.classList.remove('is-open');
          sidebarEl?.setAttribute('aria-hidden', 'true');
          sidebarToggleBtn?.setAttribute('aria-pressed', 'false');
          sidebarToggleBtn?.classList.remove('is-active');
        }
      });

      thumbsEl.appendChild(btn);
      thumbButtons.push(btn);
    }
  };

  const renderPages = async (recomputeFit = false) => {
    if (!pdfDoc) return;
    const seq = ++renderSeq;

    activeTasks.forEach((task) => {
      try {
        task.cancel();
      } catch {
        // Ignore cancelled task error
      }
    });
    activeTasks = [];

    const firstPage = await pdfDoc.getPage(1);
    if (seq !== renderSeq) return;

    const firstVp1 = firstPage.getViewport({ scale: 1 });
    if (recomputeFit || fitMode !== 'manual') {
      currentScale = Math.max(0.4, Math.min(3.0, computeFitScale(firstVp1, fitMode === 'page' ? 'page' : 'width')));
    }

    updateToolbarState();

    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    pagesEl.innerHTML = '';
    pageWraps = [];

    for (let i = 1; i <= pdfDoc.numPages; i++) {
      if (seq !== renderSeq) return;
      const page = i === 1 ? firstPage : await pdfDoc.getPage(i);
      if (seq !== renderSeq) return;

      const cssVp = page.getViewport({ scale: currentScale });
      const renderVp = page.getViewport({ scale: currentScale * dpr });

      const wrap = document.createElement('div');
      wrap.className = 'resume-pdf-page';
      wrap.dataset.page = String(i);
      wrap.style.width = `${Math.round(cssVp.width)}px`;
      wrap.style.height = `${Math.round(cssVp.height)}px`;

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(renderVp.width);
      canvas.height = Math.round(renderVp.height);
      canvas.style.width = `${Math.round(cssVp.width)}px`;
      canvas.style.height = `${Math.round(cssVp.height)}px`;

      wrap.appendChild(canvas);
      pagesEl.appendChild(wrap);
      pageWraps.push(wrap);

      const ctx = canvas.getContext('2d', { alpha: false });
      const task = page.render({ canvasContext: ctx, viewport: renderVp });
      activeTasks.push(task);

      try {
        await task.promise;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(err);
        }
        return;
      }
    }
  };

  const ensurePdfLoaded = async () => {
    if (pdfDoc) return pdfDoc;
    if (!pdfLoadPromise) {
      pdfLoadPromise = pdfjsLib
        .getDocument({ url: PDF_URL })
        .promise.then((doc) => {
          pdfDoc = doc;
          return doc;
        })
        .catch((err) => {
          pdfLoadPromise = null;
          if (statusEl) {
            statusEl.textContent = 'Unable to load resume.pdf';
          }
          throw err;
        });
    }
    return pdfLoadPromise;
  };

  const scrollToPage = (pageNumber) => {
    if (!pdfDoc) return;
    const targetNum = Math.max(1, Math.min(pdfDoc.numPages, pageNumber));
    currentPage = targetNum;
    updateToolbarState();
    const wrap = pageWraps[targetNum - 1];
    if (wrap) {
      wrap.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const syncPageOnScroll = () => {
    if (!pageWraps.length) return;
    const midY = viewportEl.scrollTop + viewportEl.clientHeight * 0.35;
    let detected = 1;
    for (let i = 0; i < pageWraps.length; i++) {
      const top = pageWraps[i].offsetTop;
      const bottom = top + pageWraps[i].offsetHeight;
      if (midY >= top && midY <= bottom + 24) {
        detected = i + 1;
        break;
      }
      if (top <= midY) {
        detected = i + 1;
      }
    }
    if (detected !== currentPage) {
      currentPage = detected;
      updateToolbarState();
    }
  };

  const openResume = async () => {
    if (isOpen) return;
    isOpen = true;

    const wasClosing = Boolean(activeTl);
    activeTl?.kill();

    if (!wasClosing) {
      const originY = Math.round(window.scrollY + window.innerHeight * 0.5);
      lockScroll(true);
      freezeActivePins();
      gsap.set(mainEl, { transformOrigin: `50% ${originY}px` });
    }

    mainEl.classList.add('is-resume-exiting');
    document.body.classList.add('is-resume-open');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');

    const dur = calm ? 0.16 : 0.72;

    activeTl = gsap.timeline({
      onComplete: () => {
        activeTl = null;
        viewportEl.focus({ preventScroll: true });
      },
    });

    activeTl
      .to(
        mainEl,
        {
          x: '-100vw',
          scale: 0.94,
          opacity: 0,
          duration: dur,
          ease: 'power4.inOut',
          force3D: true,
        },
        0
      )
      .to(
        drawer,
        {
          x: 0,
          xPercent: 0,
          duration: dur,
          ease: 'power4.inOut',
          force3D: true,
        },
        0
      );

    try {
      const doc = await ensurePdfLoaded();
      if (!isOpen) return;
      viewportEl.scrollTop = 0;
      currentPage = 1;
      await renderPages(true);
      renderThumbnails(doc);
    } catch {
      // Handled by status message
    }
  };

  const closeResume = () => {
    if (!isOpen) return;
    isOpen = false;

    activeTl?.kill();

    const dur = calm ? 0.16 : 0.68;

    activeTl = gsap.timeline({
      onComplete: () => {
        activeTl = null;
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('is-resume-open');
        mainEl.classList.remove('is-resume-exiting');
        gsap.set(mainEl, { clearProps: 'transform,transformOrigin,opacity' });
        restoreFrozenPins();
        lockScroll(false);
        ScrollTrigger.refresh();
      },
    });

    activeTl
      .to(
        drawer,
        {
          xPercent: 100,
          duration: calm ? 0.16 : 0.64,
          ease: 'power4.inOut',
          force3D: true,
        },
        0
      )
      .to(
        mainEl,
        {
          x: 0,
          scale: 1,
          opacity: 1,
          duration: dur,
          ease: 'power4.inOut',
          force3D: true,
        },
        0
      );
  };

  openTriggers.forEach((btn) => btn.addEventListener('click', openResume));
  closeTriggers.forEach((btn) => btn.addEventListener('click', closeResume));
  navTopTriggers.forEach((btn) => btn.addEventListener('click', () => scrollToTarget(0)));

  drawer.addEventListener(
    'wheel',
    (e) => {
      if (!isOpen) return;
      e.stopPropagation();
    },
    { passive: true }
  );

  sidebarToggleBtn?.addEventListener('click', () => {
    if (!sidebarEl) return;
    const next = !sidebarEl.classList.contains('is-open');
    sidebarEl.classList.toggle('is-open', next);
    sidebarEl.setAttribute('aria-hidden', String(!next));
    sidebarToggleBtn.classList.toggle('is-active', next);
    sidebarToggleBtn.setAttribute('aria-pressed', String(next));
    if (fitMode !== 'manual') {
      setTimeout(() => renderPages(true), 290);
    }
  });

  const applyZoomStep = (delta) => {
    fitMode = 'manual';
    fitBtn?.classList.remove('is-active');
    currentScale = Math.max(0.45, Math.min(2.8, +(currentScale + delta).toFixed(3)));
    renderPages(false);
  };

  prevBtn?.addEventListener('click', () => scrollToPage(currentPage - 1));
  nextBtn?.addEventListener('click', () => scrollToPage(currentPage + 1));

  zoomInBtn?.addEventListener('click', () => applyZoomStep(0.18));
  zoomOutBtn?.addEventListener('click', () => applyZoomStep(-0.18));

  fitBtn?.addEventListener('click', () => {
    fitMode = fitMode === 'page' ? 'width' : 'page';
    fitBtn.classList.toggle('is-active', fitMode === 'page');
    renderPages(true);
  });

  printBtn?.addEventListener('click', () => {
    let frame = document.getElementById('resume-print-frame');
    if (!frame) {
      frame = document.createElement('iframe');
      frame.id = 'resume-print-frame';
      frame.style.position = 'fixed';
      frame.style.width = '0';
      frame.style.height = '0';
      frame.style.border = '0';
      frame.style.opacity = '0';
      frame.style.pointerEvents = 'none';
      document.body.appendChild(frame);
    }
    frame.onload = () => {
      try {
        frame.contentWindow?.focus();
        frame.contentWindow?.print();
      } catch {
        window.open(PDF_URL, '_blank', 'noopener,noreferrer');
      }
    };
    frame.src = PDF_URL;
  });

  viewportEl.addEventListener('scroll', syncPageOnScroll, { passive: true });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    if (!isOpen || fitMode === 'manual') return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderPages(true), 160);
  });

  window.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') {
      closeResume();
    } else if (e.key === '+' || e.key === '=') {
      applyZoomStep(0.18);
    } else if (e.key === '-') {
      applyZoomStep(-0.18);
    }
  });

  const SURFACE_SELECTOR =
    '.s-panel, .plane, .pn, .achievements, .rows, .split, .split__l, .split__r, .contact, #hero';

  const sampleBackgroundContrast = (x, y, btn) => {
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if (el === btn || btn.contains(el)) continue;
      if (!el.matches?.(SURFACE_SELECTOR)) continue;
      if (parseFloat(getComputedStyle(el).opacity) < 0.25) continue;

      if (el.id === 'hero') {
        const sun = el.querySelector('.sun');
        if (sun) {
          const sr = sun.getBoundingClientRect();
          const op = parseFloat(getComputedStyle(sun).opacity);
          if (sr.width > 0 && op > 0.35) {
            const sx = sr.left + sr.width * 0.5;
            const sy = sr.top + sr.height * 0.5;
            if (Math.hypot(x - sx, y - sy) < sr.width * 0.47) {
              return { lightOrRed: true, isCrimson: true };
            }
          }
        }
      }

      const bg = getComputedStyle(el).backgroundColor;
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (m) {
        const a = m[4] === undefined ? 1 : parseFloat(m[4]);
        if (a >= 0.35) {
          const r = Number(m[1]);
          const g = Number(m[2]);
          const b = Number(m[3]);
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const isRed = r > 180 && g < 90;
          return { lightOrRed: lum > 135 || isRed, isCrimson: isRed };
        }
      }
    }
    return { lightOrRed: false, isCrimson: false };
  };

  const lastState = new WeakMap();
  let lastSyncTs = 0;
  let settleTimer = 0;
  let contrastRaf = 0;

  const syncWordContrast = () => {
    if (!cornerButtons.length || isOpen) return;

    cornerButtons.forEach((btn) => {
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const { lightOrRed, isCrimson } = sampleBackgroundContrast(
        Math.round(rect.left + rect.width * 0.5),
        Math.round(rect.top + rect.height * 0.5),
        btn
      );

      const prev = lastState.get(btn);
      if (prev && prev.lightOrRed === lightOrRed && prev.isCrimson === isCrimson) return;
      lastState.set(btn, { lightOrRed, isCrimson });

      btn.classList.toggle('is-ink-contrast', lightOrRed);
      btn.classList.toggle('is-crimson-hero', isCrimson);
      btn.classList.remove('is-yielded');
    });
  };

  // Throttle hit-testing during rapid scroll + guarantee final settle sync when scroll stops
  const scheduleContrastSync = () => {
    if (isOpen) return;
    const now = performance.now();
    if (now - lastSyncTs >= 95 && !contrastRaf) {
      lastSyncTs = now;
      contrastRaf = requestAnimationFrame(() => {
        contrastRaf = 0;
        syncWordContrast();
      });
    }
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      lastSyncTs = performance.now();
      syncWordContrast();
    }, 110);
  };

  window.addEventListener('scroll', scheduleContrastSync, { passive: true });
  window.addEventListener('portfolio:contrast-sync', scheduleContrastSync);
  window.addEventListener('resize', () => {
    lastState.delete?.(cornerButtons[0]);
    scheduleContrastSync();
  }, { passive: true });
  syncWordContrast();

  // Preload PDF metadata silently after initial load so opening feels instant
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => ensurePdfLoaded().catch(() => {}), { timeout: 2500 });
  } else {
    setTimeout(() => ensurePdfLoaded().catch(() => {}), 1500);
  }
}
