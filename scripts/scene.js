/**
 * Cinematic hero -> laptop-dive -> project showcase controller.
 *
 * Behaviour:
 * - Scroll progress inside the scene drives the transition.
 * - Explore Portfolio / ArrowDown advances into the showcase.
 * - My Studio / Back returns to hero.
 * - Progress is mapped to coordinated transforms/opacity (no dependency on video assets).
 * - Prefers-reduced-motion: snap/shorten transitions.
 */
export function initScene({ onEnterShowcase, onExitShowcase } = {}) {
  const scene = document.querySelector('[data-scene]');
  const sticky = scene ? scene.querySelector('.scene-sticky') : null;
  const heroLayer = document.getElementById('hero-layer');
  const heroCopy = document.getElementById('hero-copy');
  const wordmark = document.querySelector('.hero-bg-wordmark');
  const portrait = document.querySelector('.hero-portrait-wrap');
  const badge = document.getElementById('id-badge');
  const scrollCue = document.getElementById('scroll-cue');
  const sideMeta = document.querySelector('.hero-side-meta');
  const signature = document.querySelector('.hero-signature');

  const laptopLayer = document.getElementById('laptop-layer');
  const laptopRig = document.getElementById('laptop-rig');
  const screenUI = document.getElementById('screen-ui');
  const screenDashboard = document.getElementById('screen-dashboard');
  const progressBar = document.getElementById('scene-progress-bar');

  const exploreBtn = document.getElementById('btn-explore');
  const myStudioBtn = document.getElementById('btn-my-studio');
  const backBtn = document.getElementById('btn-back-to-hero');

  if (!scene || !sticky || !heroLayer || !laptopLayer || !laptopRig) {
    return { enterShowcase: () => {}, exitToHero: () => {}, getProgress: () => 0 };
  }

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let progress = 0;      // 0..1
  let targetProgress = 0; // used for smooth programmatic transitions
  let rafId = null;
  let animating = false;

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(t) { return t * t * (3 - 2 * t); }

  function getSceneProgressFromScroll() {
    const rect = scene.getBoundingClientRect();
    const total = scene.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    const scrolled = clamp(-rect.top, 0, total);
    return clamp(scrolled / total, 0, 1);
  }

  function applyProgress(p) {
    progress = clamp(p, 0, 1);

    // Split timeline:
    // 0.00 - 0.45 : hero exits, laptop comes in
    // 0.45 - 1.00 : laptop scales/fills, UI becomes interactive
    const t1 = smoothstep(clamp(progress / 0.45, 0, 1)); // hero out / laptop in
    const t2 = smoothstep(clamp((progress - 0.30) / 0.70, 0, 1)); // laptop growth
    const tUI = smoothstep(clamp((progress - 0.62) / 0.22, 0, 1)); // screen UI reveal

    // Hero copy moves down/out
    if (heroCopy) {
      const y = lerp(0, 90, t1);
      const o = lerp(1, 0, clamp((progress - 0.05) / 0.35, 0, 1));
      heroCopy.style.transform = `translate3d(0, ${y}px, 0)`;
      heroCopy.style.opacity = String(o);
    }

    // Wordmark drifts up and fades
    if (wordmark) {
      const y = lerp(0, -80, t1);
      const o = lerp(1, 0, clamp((progress - 0.02) / 0.40, 0, 1));
      wordmark.style.transform = `translate3d(0, ${y}px, 0)`;
      wordmark.style.opacity = String(o);
    }

    // Portrait recedes slightly
    if (portrait) {
      const s = lerp(1, 0.9, t1);
      const y = lerp(0, 40, t1);
      const o = lerp(1, 0, clamp((progress - 0.10) / 0.45, 0, 1));
      portrait.style.transform = `translateX(-50%) translate3d(0, ${y}px, 0) scale(${s})`;
      portrait.style.opacity = String(o);
    }

    // Badge lifts up and out
    if (badge) {
      const y = lerp(0, -220, smoothstep(clamp(progress / 0.35, 0, 1)));
      const r = lerp(0, -6, t1);
      const o = lerp(1, 0, clamp((progress - 0.0) / 0.30, 0, 1));
      badge.style.transform = `translate3d(0, ${y}px, 0) rotate(${r}deg)`;
      badge.style.opacity = String(o);
    }

    // Side meta / signature / scroll cue fade
    if (sideMeta) sideMeta.style.opacity = String(lerp(1, 0, clamp(progress / 0.25, 0, 1)));
    if (signature) signature.style.opacity = String(lerp(1, 0, clamp(progress / 0.25, 0, 1)));
    if (scrollCue) {
      const hide = progress > 0.08;
      scrollCue.classList.toggle('hidden', hide);
    }

    // Laptop comes forward
    const laptopO = clamp((progress - 0.02) / 0.18, 0, 1);
    const laptopY = lerp(110, 0, t2);
    const laptopS = lerp(0.62, 1.34, t2); // grows to fill most of the viewport
    const laptopR = lerp(7, 0, t2);
    laptopLayer.style.opacity = String(laptopO);
    laptopRig.style.transform = `translate3d(0, ${laptopY}px, 0) scale(${laptopS}) rotateX(${laptopR}deg)`;

    // Dashboard fades as UI fades in
    if (screenDashboard) {
      screenDashboard.style.opacity = String(lerp(1, 0.15, tUI));
    }

    // Screen UI reveal
    if (screenUI) {
      screenUI.style.opacity = String(tUI);
      const active = tUI > 0.6;
      screenUI.classList.toggle('active', active);
      screenUI.setAttribute('aria-hidden', active ? 'false' : 'true');
    }

    // Progress bar
    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    // Hero layer interactivity
    heroLayer.style.pointerEvents = progress > 0.45 ? 'none' : 'auto';

    // Notify state changes at threshold
    const inShowcase = progress > 0.62;
    if (inShowcase !== scene.dataset.showcase) {
      scene.dataset.showcase = inShowcase ? 'true' : 'false';
      if (inShowcase && typeof onEnterShowcase === 'function') onEnterShowcase();
      if (!inShowcase && typeof onExitShowcase === 'function') onExitShowcase();
    }
  }

  function onScroll() {
    if (animating) return; // programmatic animation owns progress
    applyProgress(getSceneProgressFromScroll());
  }

  function animateTo(target, duration = 1500) {
    targetProgress = clamp(target, 0, 1);
    const start = progress;
    const change = targetProgress - start;
    const startTime = performance.now();
    const dur = reduceMotion ? 1 : duration;
    animating = true;

    if (rafId) cancelAnimationFrame(rafId);

    const tick = (now) => {
      const t = clamp((now - startTime) / dur, 0, 1);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      applyProgress(start + change * eased);

      // Keep scroll in sync so native scroll position matches the scene state.
      syncScrollToProgress(progress);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        animating = false;
        rafId = null;
        // Final snap to exact scroll position
        syncScrollToProgress(targetProgress);
        applyProgress(targetProgress);
      }
    };
    rafId = requestAnimationFrame(tick);
  }

  function syncScrollToProgress(p) {
    const total = scene.offsetHeight - window.innerHeight;
    if (total <= 0) return;
    const sceneTop = scene.offsetTop;
    const targetY = sceneTop + total * clamp(p, 0, 1);
    // Only adjust if we're meaningfully off (prevents jitter/feedback loops)
    if (Math.abs(window.scrollY - targetY) > 2) {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    }
  }

  function scrollSceneIntoViewAndAnimate(target) {
    const total = scene.offsetHeight - window.innerHeight;
    const sceneTop = scene.offsetTop;
    const targetY = sceneTop + total * clamp(target, 0, 1);
    // If already near scene, animate; otherwise jump to scene start then animate.
    const rect = scene.getBoundingClientRect();
    const inScene = rect.top <= 10 && rect.bottom >= window.innerHeight - 10;
    if (!inScene) {
      window.scrollTo({ top: targetY, behavior: reduceMotion ? 'auto' : 'smooth' });
      // after scroll settles, set progress
      window.setTimeout(() => applyProgress(getSceneProgressFromScroll()), reduceMotion ? 0 : 350);
    } else {
      animateTo(target, 1600);
    }
  }

  function enterShowcase() {
    // Drive to end of scene
    scrollSceneIntoViewAndAnimate(1);
  }

  function exitToHero() {
    // Drive to start of scene
    const rect = scene.getBoundingClientRect();
    const inScene = rect.top <= 10 && rect.bottom >= window.innerHeight - 10;
    if (inScene) {
      animateTo(0, 1300);
    } else {
      const sceneTop = scene.offsetTop;
      window.scrollTo({ top: sceneTop, behavior: reduceMotion ? 'auto' : 'smooth' });
      window.setTimeout(() => applyProgress(getSceneProgressFromScroll()), reduceMotion ? 0 : 350);
    }
  }

  // Wire controls
  if (exploreBtn) exploreBtn.addEventListener('click', (e) => { e.preventDefault(); enterShowcase(); });
  if (myStudioBtn) myStudioBtn.addEventListener('click', (e) => { e.preventDefault(); exitToHero(); });
  if (backBtn) backBtn.addEventListener('click', (e) => { e.preventDefault(); exitToHero(); });

  // Keyboard: ArrowDown enters showcase when at hero
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (document.activeElement && document.activeElement.isContentEditable)) return;
      // Only trigger when hero is mostly visible and showcase not active
      if (progress < 0.2) {
        e.preventDefault();
        enterShowcase();
      }
    }
    if (e.key === 'Escape' && progress > 0.6) {
      // Convenience: Escape returns to hero
      // (does not trap focus; just a shortcut)
      // exitToHero();
    }
  });

  // Scroll/resize listeners
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    if (!animating) applyProgress(getSceneProgressFromScroll());
  });

  // Initial state
  applyProgress(getSceneProgressFromScroll());

  return {
    enterShowcase,
    exitToHero,
    getProgress: () => progress
  };
}
