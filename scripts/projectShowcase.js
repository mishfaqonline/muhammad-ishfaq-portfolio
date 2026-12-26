/**
 * Project showcase: renders slides inside the laptop screen and handles navigation.
 * - Next/Previous buttons
 * - Keyboard (Left/Right) when showcase is active
 * - Touch swipe on the screen area
 * - Only the active slide is marked active (so any future video would only play when active)
 */
import { PROJECTS } from './projects-data.js';

export function initProjectShowcase({ onRequestExitToHero } = {}) {
  const visuals = document.getElementById('project-visuals');
  const categoryEl = document.getElementById('project-category');
  const titleLine1 = document.getElementById('project-title-line');
  const titleLine2 = document.getElementById('project-title-line-2');
  const contextEl = document.getElementById('project-context');
  const descEl = document.getElementById('project-description');
  const respEl = document.getElementById('project-responsibilities');
  const tagsEl = document.getElementById('project-tags');
  const indexCurrent = document.getElementById('project-index-current');
  const indexTotal = document.getElementById('project-index-total');
  const progressBar = document.getElementById('project-progress-bar');
  const progressLabel = document.getElementById('project-progress-label');
  const prevBtn = document.getElementById('project-prev');
  const nextBtn = document.getElementById('project-next');
  const screenUI = document.getElementById('screen-ui');
  const stage = document.getElementById('project-stage');

  if (!visuals || !prevBtn || !nextBtn) return { goTo: () => {}, getIndex: () => 0 };

  let current = 0;
  const total = PROJECTS.length;
  const slides = [];

  // Build slides
  visuals.innerHTML = '';
  PROJECTS.forEach((p, i) => {
    const slide = document.createElement('article');
    slide.className = 'project-slide' + (i === 0 ? ' is-active' : '');
    slide.dataset.index = String(i);
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `Project ${p.index}: ${p.titleLines.join(' ')}`);
    slide.innerHTML = `
      <div class="project-slide-media">
        <img src="${p.image}" alt="${escapeHtml(p.imageAlt)}" loading="${i === 0 ? 'eager' : 'lazy'}" decoding="async" ${p.image.includes('screenshot') ? 'class="project-screenshot" width="1600" height="800"' : 'width="1200" height="800"'}>
        <div class="project-slide-overlay" aria-hidden="true"></div>
        <div class="project-slide-caption">
          <p class="project-slide-caption-label">CASE ${p.index}</p>
          <p class="project-slide-caption-title">${escapeHtml(p.titleLines.join(' '))}</p>
        </div>
      </div>
    `;
    visuals.appendChild(slide);
    slides.push(slide);
  });

  if (indexTotal) indexTotal.textContent = String(total).padStart(2, '0');

  function render(index, { announce = false } = {}) {
    current = (index + total) % total;
    const p = PROJECTS[current];

    slides.forEach((s, i) => {
      const active = i === current;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    if (categoryEl) categoryEl.textContent = p.category;
    if (titleLine1) titleLine1.textContent = p.titleLines[0] || '';
    if (titleLine2) titleLine2.textContent = p.titleLines.slice(1).join(' ') || '';
    if (contextEl) contextEl.textContent = p.context;
    if (descEl) descEl.textContent = p.description;

    if (respEl) {
      respEl.innerHTML = '';
      p.responsibilities.forEach((r) => {
        const li = document.createElement('li');
        li.textContent = r;
        respEl.appendChild(li);
      });
    }
    if (tagsEl) {
      tagsEl.innerHTML = '';
      p.tags.forEach((t) => {
        const span = document.createElement('span');
        span.className = 'tag';
        span.textContent = t;
        tagsEl.appendChild(span);
      });
    }

    if (indexCurrent) indexCurrent.textContent = p.index;
    const pct = ((current + 1) / total) * 100;
    if (progressBar) progressBar.style.width = pct + '%';
    if (progressLabel) progressLabel.textContent = `CASE ${p.index} / ${String(total).padStart(2, '0')}`;

    // update hash-friendly state is not necessary; keep URL clean.
    // For screen readers, announce via a polite live region by toggling aria-live container text (index already updates).
    if (announce && screenUI) {
      screenUI.setAttribute('data-active-project', p.id);
    }
  }

  function next() {
    render(current + 1, { announce: true });
  }

  function prev() {
    // Spec: "Previous on the first project returns to the hero."
    if (current === 0) {
      if (typeof onRequestExitToHero === 'function') onRequestExitToHero();
      return;
    }
    render(current - 1, { announce: true });
  }

  prevBtn.addEventListener('click', (e) => { e.preventDefault(); prev(); });
  nextBtn.addEventListener('click', (e) => { e.preventDefault(); next(); });

  // Keyboard navigation when showcase is active/focused
  document.addEventListener('keydown', (e) => {
    if (!isShowcaseInteractive()) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  // Touch swipe
  let touchStartX = 0;
  let touchStartY = 0;
  let touchDeltaX = 0;
  let touchDeltaY = 0;
  let touching = false;
  const swipeTarget = stage || screenUI;

  if (swipeTarget) {
    swipeTarget.addEventListener('touchstart', (e) => {
      if (!isShowcaseInteractive()) return;
      const t = e.changedTouches[0];
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchDeltaX = 0;
      touchDeltaY = 0;
      touching = true;
    }, { passive: true });

    swipeTarget.addEventListener('touchmove', (e) => {
      if (!touching) return;
      const t = e.changedTouches[0];
      touchDeltaX = t.clientX - touchStartX;
      touchDeltaY = t.clientY - touchStartY;
    }, { passive: true });

    swipeTarget.addEventListener('touchend', () => {
      if (!touching) return;
      touching = false;
      const horizontal = Math.abs(touchDeltaX) > 42 && Math.abs(touchDeltaX) > Math.abs(touchDeltaY) * 1.2;
      if (!horizontal) return;
      if (touchDeltaX < 0) next();
      else prev();
    }, { passive: true });
  }

  function isShowcaseInteractive() {
    return !!(screenUI && screenUI.classList.contains('active'));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  render(0);

  return {
    goTo: (i) => render(i, { announce: false }),
    next,
    prev,
    getIndex: () => current,
    getTotal: () => total
  };
}
