import { initScene } from './scene.js';
import { initProjectShowcase } from './projectShowcase.js';
import { initUI } from './ui.js';

function boot() {
  // Initialize the cinematic scene
  const scene = initScene({
    onEnterShowcase: () => {
      // ensure project 1 is visible when entering (optional, keep current)
    },
    onExitShowcase: () => {
      // no-op
    }
  });

  // Initialize project showcase inside the laptop
  const showcase = initProjectShowcase({
    onRequestExitToHero: () => {
      scene.exitToHero();
    }
  });

  // Initialize UI (nav, reveals, contact form, etc.)
  initUI({
    onNavigateToSection: (id) => {
      // If navigating to contact/projects/about while in scene mid-state, no special handling needed;
      // scene is scroll-driven and will settle naturally.
      // If user clicks "Projects" in nav, also bring them to the showcase state.
      if (id === 'projects') {
        // Let the anchor scroll happen; the scene will respond to scroll position.
      }
    }
  });



  // Connect "My Studio" button (already wired in scene) also ensures hero
  // and "Explore Portfolio" is wired in scene.
  // Add a small enhancement: clicking nav Projects when at top can enter showcase.
  const projectsNavLinks = document.querySelectorAll('a[href="#projects"]');
  projectsNavLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      // Default anchor scroll is handled by ui.js; we only nudge the scene if user is at top.
      // Use a gentle delay so the scroll begins first.
      const sceneEl = document.querySelector('[data-scene]');
      if (!sceneEl) return;
      const rect = sceneEl.getBoundingClientRect();
      const nearTop = rect.top > -100 && rect.top < 200;
      if (nearTop && scene.getProgress() < 0.2) {
        // Smoothly enter the showcase after the scroll lands in the scene
        setTimeout(() => scene.enterShowcase(), 250);
      }
    });
  });

  // Ensure the contact CTA buttons inside scene (data-scroll-to) also work
  // (handled by ui.js). No extra work needed.

  // Safety: mark JS as enabled
  document.documentElement.classList.add('js');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
