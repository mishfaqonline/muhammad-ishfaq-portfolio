/**
 * UI utilities: header, mobile nav, smooth scroll, reveal on scroll,
 * contact form validation/mailto fallback, footer year, back-to-top.
 */

export function initUI({ onNavigateToSection } = {}) {
  initHeader();
  initMobileNav();
  initSmoothAnchors({ onNavigateToSection });
  initReveal();
  initContactForm();
  initFooter();
  initBackToTop();
}

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function initMobileNav() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  const close = () => {
    toggle.classList.remove('active');
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.classList.remove('nav-open');
  };

  const open = () => {
    toggle.classList.add('active');
    nav.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    document.body.classList.add('nav-open');
  };

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.contains('open');
    if (isOpen) close(); else open();
  });

  nav.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => close());
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      close();
      toggle.focus();
    }
  });

  // Close if resized to desktop
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    if (w > 980 && lastW <= 980) close();
    lastW = w;
  });
}

function initSmoothAnchors({ onNavigateToSection } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function scrollToTarget(target) {
    if (!target) return;
    const header = document.querySelector('[data-header]');
    const offset = header ? header.offsetHeight + 16 : 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReduced ? 'auto' : 'smooth'
    });
  }

  document.addEventListener('click', (e) => {
    const anchor = e.target.closest('a[href^="#"], [data-scroll-to]');
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    const dataTarget = anchor.getAttribute('data-scroll-to');
    const id = dataTarget || (href && href.startsWith('#') ? href.slice(1) : null);
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    if (typeof onNavigateToSection === 'function') onNavigateToSection(id);
    scrollToTarget(target);
    // Update hash without jump
    history.pushState(null, '', '#' + id);
  });

  // Handle initial hash
  window.addEventListener('load', () => {
    const hash = window.location.hash ? window.location.hash.slice(1) : '';
    if (!hash) return;
    const target = document.getElementById(hash);
    if (target) {
      setTimeout(() => scrollToTarget(target), 60);
    }
  });
}

function initReveal() {
  const candidates = [
    '.section-header',
    '.section-grid > *',
    '.skill-card',
    '.experience-card',
    '.experience-aside > *',
    '.case-study',
    '.biozaz-feature',
    '.digital-card',
    '.about-differentiator',
    '.edu-card',
    '.tools-group',
    '.faq-item',
    '.contact-card',
    '.contact-form-wrap',
    '.trust-item'
  ];

  const elements = document.querySelectorAll(candidates.join(','));
  elements.forEach((el) => el.classList.add('reveal'));

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach((el) => observer.observe(el));
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  const name = document.getElementById('name');
  const email = document.getElementById('email');
  const subject = document.getElementById('subject');
  const phone = document.getElementById('phone');
  const message = document.getElementById('message');
  const honeypot = document.getElementById('website');
  const feedback = document.getElementById('form-feedback');
  const charCount = document.getElementById('char-count-num');
  const submitBtn = document.getElementById('submit-btn');

  const errors = {
    name: document.getElementById('error-name'),
    email: document.getElementById('error-email'),
    subject: document.getElementById('error-subject'),
    phone: document.getElementById('error-phone'),
    message: document.getElementById('error-message')
  };

  const setError = (key, msg) => {
    const field = form.querySelector('#' + key);
    if (errors[key]) errors[key].textContent = msg || '';
    if (field) {
      if (msg) {
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.removeAttribute('aria-invalid');
      }
    }
  };

  const clearFeedback = () => {
    if (!feedback) return;
    feedback.textContent = '';
    feedback.className = 'form-feedback';
  };

  const showFeedback = (msg, type) => {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.className = 'form-feedback show ' + (type || '');
  };

  function validate() {
    let ok = true;
    const nameVal = (name?.value || '').trim();
    const emailVal = (email?.value || '').trim();
    const subjectVal = (subject?.value || '').trim();
    const phoneVal = (phone?.value || '').trim();
    const messageVal = (message?.value || '').trim();

    // Honeypot
    if (honeypot && honeypot.value.trim() !== '') {
      showFeedback('Submission blocked. Please try again.', 'error');
      return false;
    }

    if (nameVal.length < 2) { setError('name', 'Please enter your full name.'); ok = false; }
    else if (nameVal.length > 80) { setError('name', 'Name is too long.'); ok = false; }
    else setError('name', '');

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailVal) { setError('email', 'Please enter your email address.'); ok = false; }
    else if (!emailPattern.test(emailVal)) { setError('email', 'Please enter a valid email address.'); ok = false; }
    else setError('email', '');

    if (subjectVal.length < 3) { setError('subject', 'Please enter a subject.'); ok = false; }
    else setError('subject', '');

    if (phoneVal && !/^[+\d\s().-]{7,30}$/.test(phoneVal)) {
      setError('phone', 'Please enter a valid phone number.'); ok = false;
    } else {
      setError('phone', '');
    }

    if (messageVal.length < 15) { setError('message', 'Please write a short message (at least 15 characters).'); ok = false; }
    else if (messageVal.length > 2000) { setError('message', 'Message is too long (max 2000 characters).'); ok = false; }
    else setError('message', '');

    return ok;
  }

  // Live character count
  if (message && charCount) {
    const updateCount = () => { charCount.textContent = String(message.value.length); };
    message.addEventListener('input', updateCount);
    updateCount();
  }

  // Inline validation
  [name, email, subject, phone, message].forEach((field) => {
    if (!field) return;
    field.addEventListener('blur', () => { validate(); });
    field.addEventListener('input', () => {
      const id = field.id;
      if (errors[id] && errors[id].textContent) validate();
    });
  });

  // Basic rate limit (client-side only)
  function canSubmit() {
    try {
      const key = 'mi_contact_last';
      const last = Number(localStorage.getItem(key) || '0');
      const now = Date.now();
      if (now - last < 30000) return false; // 30s
      localStorage.setItem(key, String(now));
      return true;
    } catch {
      return true;
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearFeedback();
    if (!validate()) {
      showFeedback('Please correct the highlighted fields and try again.', 'error');
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    if (!canSubmit()) {
      showFeedback('Please wait a moment before sending another message.', 'error');
      return;
    }

    const nameVal = name.value.trim();
    const emailVal = email.value.trim();
    const subjectVal = subject.value.trim();
    const phoneVal = phone.value.trim();
    const messageVal = message.value.trim();

    // Mailto fallback (static site). Replace with a secure backend endpoint when available.
    const to = 'm.ishfaq.online@gmail.com';
    const bodyLines = [
      `Name: ${nameVal}`,
      `Email: ${emailVal}`,
      phoneVal ? `Phone: ${phoneVal}` : null,
      '',
      'Message:',
      messageVal,
      '',
      '---',
      'Sent from the portfolio contact form'
    ].filter(Boolean);

    const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subjectVal)}&body=${encodeURIComponent(bodyLines.join('\n'))}`;

    showFeedback('Opening your email client with your message. If nothing opens, please email me directly.', 'success');

    // Small delay for screen reader feedback
    window.setTimeout(() => {
      window.location.href = mailto;
    }, 250);

    // Keep form content (don't lose user message) but disable rapid repeat
    if (submitBtn) {
      submitBtn.disabled = true;
      setTimeout(() => { submitBtn.disabled = false; }, 3000);
    }
  });
}

function initFooter() {
  const year = document.getElementById('footer-year');
  if (year) year.textContent = String(new Date().getFullYear());
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  });
}
