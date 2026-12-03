import gsap from 'gsap';
import { initCursor } from './core/cursor.js';

initCursor();

const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(window.location.search);

const rawTo = params.get('to') || '';
const labelParam = (params.get('label') || '').trim();
const statusParam = (params.get('status') || '').trim().toLowerCase();
const noteParam = (params.get('note') || '').trim();

const statusEl = document.querySelector('[data-rd-status]');
const modeEl = document.querySelector('[data-rd-mode]');
const titleEl = document.querySelector('[data-rd-title]');
const subtitleEl = document.querySelector('[data-rd-subtitle]');
const targetLabelEl = document.querySelector('[data-rd-target-label]');
const urlEl = document.querySelector('[data-rd-url]');
const progressWrap = document.querySelector('[data-rd-progress-wrap]');
const fillEl = document.querySelector('[data-rd-fill]');
const countdownEl = document.querySelector('[data-rd-countdown]');
const goBtn = document.querySelector('[data-rd-go]');
const goLabel = document.querySelector('[data-rd-go-label]');
const hostEl = document.querySelector('[data-rd-host]');
const backButtons = Array.from(document.querySelectorAll('[data-rd-back]'));

function sanitizeTarget(candidate) {
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate, window.location.origin);
    if (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    ) {
      return parsed;
    }
  } catch {
    return null;
  }
  return null;
}

const safeTarget = sanitizeTarget(rawTo);
let cancelled = false;
let redirectTimer = 0;

if (!calm) {
  gsap.from('[data-rd-card]', {
    y: 22,
    opacity: 0,
    duration: 0.72,
    ease: 'power3.out',
  });
}

if (safeTarget && statusParam !== 'private') {
  const isMail = safeTarget.protocol === 'mailto:';
  const displayLabel = labelParam || (isMail ? 'Direct Email' : safeTarget.hostname);
  const href = safeTarget.href;

  if (modeEl) modeEl.textContent = isMail ? 'MAIL HANDOFF' : 'EXTERNAL REDIRECT';
  if (statusEl) statusEl.textContent = isMail ? 'OPENING MAIL CLIENT' : 'REDIRECT READY';
  if (titleEl) titleEl.textContent = displayLabel.toUpperCase();
  if (subtitleEl) {
    subtitleEl.textContent =
      noteParam ||
      (isMail
        ? 'Launching your mail application while keeping your portfolio section open.'
        : 'Forwarding to the requested external destination. Your portfolio position remains saved.');
  }
  if (targetLabelEl) targetLabelEl.textContent = isMail ? 'RECIPIENT' : 'DESTINATION URL';
  if (urlEl) urlEl.textContent = isMail ? href.replace(/^mailto:/i, '') : href;
  if (hostEl) hostEl.textContent = isMail ? 'MAILTO PROTOCOL' : safeTarget.hostname.toUpperCase();
  if (goBtn) {
    goBtn.href = href;
    goBtn.target = isMail ? '_self' : '_self';
  }
  if (goLabel) goLabel.textContent = isMail ? 'Compose Email' : 'Continue Now';

  const delaySec = isMail ? 0.9 : 1.5;
  if (!calm && fillEl) {
    gsap.to(fillEl, {
      scaleX: 1,
      duration: delaySec,
      ease: 'none',
    });
  } else if (fillEl) {
    fillEl.style.transform = 'scaleX(1)';
  }

  let remaining = Math.round(delaySec * 10);
  if (countdownEl) {
    countdownEl.textContent = isMail
      ? `Launching mailto in ${(remaining / 10).toFixed(1)}s`
      : `Redirecting in ${(remaining / 10).toFixed(1)}s`;
  }

  const tick = window.setInterval(() => {
    if (cancelled) {
      window.clearInterval(tick);
      return;
    }
    remaining = Math.max(0, remaining - 1);
    if (countdownEl) {
      countdownEl.textContent =
        remaining === 0
          ? 'Navigating...'
          : `${isMail ? 'Launching mailto' : 'Redirecting'} in ${(remaining / 10).toFixed(1)}s`;
    }
  }, 100);

  redirectTimer = window.setTimeout(() => {
    window.clearInterval(tick);
    if (cancelled) return;
    if (isMail) {
      window.location.href = href;
    } else {
      window.location.replace(href);
    }
  }, delaySec * 1000);
} else {
  // Pending / private repository or unlinked showcase notice
  const projectLabel = labelParam || 'PRIVATE REPOSITORY';
  if (modeEl) modeEl.textContent = 'ARCHIVE NOTICE';
  if (statusEl) statusEl.textContent = 'ACCESS RESTRICTED';
  if (titleEl) titleEl.textContent = projectLabel.toUpperCase();
  if (subtitleEl) {
    subtitleEl.textContent =
      noteParam ||
      'Source repository and deployment details are currently private or in active R&D. Reach out via GitHub or Email for an architecture walkthrough.';
  }
  if (targetLabelEl) targetLabelEl.textContent = 'PRIMARY PROFILE';
  if (urlEl) urlEl.textContent = 'https://github.com/sivaguru-2113';
  if (progressWrap) progressWrap.hidden = true;
  if (hostEl) hostEl.textContent = 'PRIVATE BUILD';
  if (goBtn) {
    goBtn.href = 'https://github.com/sivaguru-2113';
    if (goLabel) goLabel.textContent = 'Visit GitHub Profile';
  }
}

backButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    cancelled = true;
    if (redirectTimer) window.clearTimeout(redirectTimer);

    // If opened in its own tab via target="_blank", closing returns straight to the exact open portfolio section
    if (window.opener && !window.opener.closed) {
      window.close();
      return;
    }
    if (window.history.length > 1 && document.referrer) {
      try {
        if (new URL(document.referrer).origin === window.location.origin) {
          window.history.back();
          return;
        }
      } catch {}
    }
    window.location.href = '/?return=1';
  });
});
