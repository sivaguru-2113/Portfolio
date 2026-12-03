/**
 * DepthGallery — Pure glassless 3D perspective card deck in Vanilla JS.
 * Sized to fill its Swiss grid square with 3D diagonal cascade (tx, ty, tz, rotateY),
 * edge shading/rim lighting, active shine sweep, autonomous cycling, pointer tilt & swipe.
 */
export function initDepthGallery(root, { calm = false, isSectionActive = () => true } = {}) {
  const stage = root.querySelector('.dg-stage');
  const slides = Array.from(root.querySelectorAll('[data-pj-slide]'));
  const dots = Array.from(root.querySelectorAll('[data-pj-bar]'));
  const count = slides.length;
  if (!stage || count === 0) return;

  const SIDE_SCALE = 0.84;
  const SIDE_OPACITY = 0.72;
  const SIDE_ROTATE = 14;
  const PERSPECTIVE = 900;
  const PARALLAX_INTENSITY = 8;
  const TRANSITION_MS = 620;
  const AUTOPLAY_MS = 2800;

  let active = 0;
  let parallaxReady = true;
  let isStageHovered = false;
  let swiped = false;
  let isDragging = false;
  let dragStartX = 0;
  let touchX = 0;
  let navTimer = null;
  let autoTimer = null;
  let tiltX = 0;
  let tiltY = 0;

  let stageW = 500;
  const updateMetrics = () => {
    const r = stage.getBoundingClientRect();
    if (r.width > 40) stageW = r.width;
  };
  updateMetrics();

  const slideLayers = slides.map((slide) => {
    const shade = document.createElement('span');
    shade.className = 'dg-shade';
    shade.setAttribute('aria-hidden', 'true');

    const rim = document.createElement('span');
    rim.className = 'dg-rim';
    rim.setAttribute('aria-hidden', 'true');

    const shine = document.createElement('span');
    shine.className = 'dg-shine';
    shine.setAttribute('aria-hidden', 'true');

    slide.append(shade, rim, shine);
    return { slide, shade, rim, shine };
  });

  const getOffset = (i) => {
    const d = (((i - active) % count) + count) % count;
    return d > count / 2 ? d - count : d;
  };

  const isPhone = () => window.innerWidth < 768;

  const applyHoverTransform = () => {
    if (calm || !parallaxReady || isPhone()) return;
    const item = slides[active];
    if (!item) return;
    item.style.transition =
      'transform 80ms ease-out, opacity 620ms ease, box-shadow 620ms ease';
    item.style.transform = `perspective(${PERSPECTIVE}px) translate3d(0px, 0px, 0px) rotateX(${tiltY.toFixed(2)}deg) rotateY(${tiltX.toFixed(2)}deg) scale(1)`;
  };

  const render = (animateShine = false) => {
    const mobile = isPhone();
    const isNarrow = stageW < 340;
    const gapX = mobile ? Math.round(stageW * 0.9) : Math.round(stageW * (isNarrow ? 0.16 : 0.18));
    const gapY = mobile ? 0 : Math.round(stageW * (isNarrow ? 0.22 : 0.24));
    const sideDepth = mobile ? 0 : Math.round(stageW * 0.24);

    slideLayers.forEach(({ slide, shade, rim, shine }, i) => {
      const off = getOffset(i);
      const abs = Math.abs(off);
      const visible = mobile ? abs <= 1 : abs <= 2;

      slide.classList.toggle('is-active', off === 0);
      slide.classList.toggle('is-prev', off === -1);
      slide.classList.toggle('is-next', off === 1);
      slide.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');

      if (!visible) {
        slide.style.opacity = '0';
        slide.style.pointerEvents = 'none';
        slide.style.zIndex = '0';
        slide.style.transform = mobile
          ? `translate3d(${off > 0 ? stageW : -stageW}px, 0px, 0px) scale(0.86)`
          : `perspective(${PERSPECTIVE}px) translate3d(0px, 0px, ${-sideDepth * 2.4}px) scale(0.56)`;
        return;
      }

      const sign = Math.sign(off);
      const tx = off === 0 ? 0 : mobile ? sign * gapX : sign * gapX * (abs === 1 ? 1 : 1 + (abs - 1) * 0.5);
      const ty = off === 0 || mobile ? 0 : sign * gapY * (abs === 1 ? 1 : 1 + (abs - 1) * 0.45);
      const tz = mobile ? 0 : -abs * sideDepth;
      const scale = abs === 0 ? 1 : mobile ? 0.9 : SIDE_SCALE * Math.pow(0.86, abs - 1);
      const opacity = abs === 0 ? 1 : mobile ? 0.36 : SIDE_OPACITY * Math.pow(0.52, abs - 1);
      const rotX = abs === 0 && !mobile ? tiltY : 0;
      const rotY = mobile ? 0 : abs === 0 ? tiltX : off * SIDE_ROTATE;

      slide.style.zIndex = String(10 - abs * 2);
      slide.style.pointerEvents = 'auto';
      slide.style.cursor = abs === 0 ? 'default' : 'pointer';
      slide.style.opacity = String(opacity);
      slide.style.transition = `transform ${mobile ? 420 : TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${mobile ? 380 : TRANSITION_MS}ms ease, box-shadow ${TRANSITION_MS}ms ease`;
      slide.style.transform = mobile
        ? `translate3d(${tx}px, 0px, 0px) scale(${scale})`
        : `perspective(${PERSPECTIVE}px) translate3d(${tx}px, ${ty}px, ${tz}px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;

      if (abs > 0) {
        const shadeAlpha = Math.min(0.54, abs * 0.27);
        shade.style.opacity = mobile ? '0' : '1';
        shade.style.background =
          off > 0
            ? `linear-gradient(to right, transparent 16%, rgba(0,0,0,${shadeAlpha}) 100%)`
            : `linear-gradient(to left, transparent 16%, rgba(0,0,0,${shadeAlpha}) 100%)`;
        rim.style.opacity = mobile ? '0' : '1';
        rim.style.background =
          off < 0
            ? 'linear-gradient(to right, rgba(255,255,255,0.12) 0px, transparent 2px)'
            : 'linear-gradient(to left, rgba(255,255,255,0.12) 0px, transparent 2px)';
      } else {
        shade.style.opacity = '0';
        rim.style.opacity = '0';
        if (animateShine && !calm && !mobile) {
          shine.classList.remove('is-sweeping');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => shine.classList.add('is-sweeping'));
          });
        }
      }
    });

    dots.forEach((dot, i) => {
      const isAct = i === active;
      dot.classList.toggle('is-active', isAct);
      dot.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  };

  const scheduleParallaxReady = () => {
    clearTimeout(navTimer);
    parallaxReady = false;
    navTimer = setTimeout(() => {
      parallaxReady = true;
    }, TRANSITION_MS + 60);
  };

  const goTo = (nextIdx, withShine = true) => {
    const normalized = ((nextIdx % count) + count) % count;
    if (normalized === active && withShine) return;
    active = normalized;
    tiltX = 0;
    tiltY = 0;
    scheduleParallaxReady();
    render(withShine);
  };

  const stopAuto = () => {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  };

  const isInViewport = () => {
    const r = root.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  };

  const startAuto = () => {
    stopAuto();
    if (calm || count < 2) return;
    autoTimer = setInterval(() => {
      if (!isStageHovered && !isDragging && !document.hidden && isSectionActive() && (!isPhone() || isInViewport())) {
        goTo(active + 1, true);
      }
    }, isPhone() ? 3600 : AUTOPLAY_MS);
  };

  slides.forEach((slide, idx) => {
    slide.addEventListener('pointermove', (e) => {
      if (calm || !parallaxReady || idx !== active || isPhone() || e.pointerType !== 'mouse') return;
      const r = slide.getBoundingClientRect();
      const nx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const ny = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      tiltX = nx * PARALLAX_INTENSITY;
      tiltY = -ny * PARALLAX_INTENSITY;
      applyHoverTransform();
    });

    slide.addEventListener('pointerleave', () => {
      if (idx !== active || isPhone()) return;
      tiltX = 0;
      tiltY = 0;
      slides[active].style.transition = `transform ${TRANSITION_MS}ms cubic-bezier(0.16, 1, 0.3, 1), opacity ${TRANSITION_MS}ms ease`;
      slides[active].style.transform = `perspective(${PERSPECTIVE}px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) scale(1)`;
    });

    slide.addEventListener('click', () => {
      if (swiped) return;
      if (idx !== active) {
        goTo(idx, true);
        startAuto();
      }
    });
  });

  stage.addEventListener('mousedown', (e) => {
    e.preventDefault();
    isDragging = true;
    dragStartX = e.clientX;
    swiped = false;
  });

  window.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 42) {
      swiped = true;
      goTo(dx < 0 ? active + 1 : active - 1, true);
      startAuto();
    }
  });

  stage.addEventListener(
    'touchstart',
    (e) => {
      touchX = e.touches[0].clientX;
      swiped = false;
    },
    { passive: true }
  );

  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) {
        swiped = true;
        goTo(dx < 0 ? active + 1 : active - 1, true);
        startAuto();
      }
    },
    { passive: true }
  );

  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(active - 1, true);
      startAuto();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(active + 1, true);
      startAuto();
    }
  });

  stage.addEventListener('mouseenter', () => {
    isStageHovered = true;
  });
  stage.addEventListener('mouseleave', () => {
    isStageHovered = false;
  });

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect?.width;
      if (w && w > 40 && Math.abs(w - stageW) > 2) {
        stageW = w;
        render(false);
      }
    });
    ro.observe(stage);
  }

  render(false);
  startAuto();
}
