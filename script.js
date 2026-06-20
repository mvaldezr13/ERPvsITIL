/**
 * ERP + ITIL | Gestión Empresarial y TI
 * script.js — navigation, animations, interactivity
 */

(function () {
  'use strict';

  /* ================================================
     DOM REFERENCES
     ================================================ */
  const header      = document.getElementById('site-header');
  const hamburger   = document.getElementById('hamburger');
  const mainNav     = document.getElementById('main-nav');
  const backToTop   = document.getElementById('back-to-top');
  const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
  const tabButtons  = document.querySelectorAll('.tab-btn');
  const tabPanels   = document.querySelectorAll('.tab-panel');
  const accordionHeaders = document.querySelectorAll('.accordion-header');
  const navLinks    = document.querySelectorAll('a[href^="#"]');
  const revealEls   = document.querySelectorAll('.reveal');
  const metricValues = document.querySelectorAll('.metric-value[data-target]');

  /* ================================================
     SCROLL: header shadow + back-to-top
     ================================================ */
  function onScroll() {
    const y = window.scrollY;

    if (y > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (y > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }

    updateActiveNavLink();
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* ================================================
     BACK TO TOP
     ================================================ */
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ================================================
     HAMBURGER MENU (mobile)
     ================================================ */
  hamburger.addEventListener('click', function () {
    const isOpen = mainNav.classList.toggle('nav-open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  /* Close mobile nav on link click */
  mainNav.addEventListener('click', function (e) {
    const link = e.target.closest('a[href^="#"]');
    if (link && mainNav.classList.contains('nav-open')) {
      closeMobileNav();
    }
  });

  /* Close on Escape */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeMobileNav();
      closeAllDropdowns();
    }
  });

  function closeMobileNav() {
    mainNav.classList.remove('nav-open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  /* ================================================
     DROPDOWN MENUS
     ================================================ */
  dropdownToggles.forEach(function (toggle) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      const parent = toggle.closest('.has-dropdown');
      const isOpen = parent.classList.contains('open');

      closeAllDropdowns();

      if (!isOpen) {
        parent.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* Close dropdowns when clicking outside */
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.has-dropdown')) {
      closeAllDropdowns();
    }
  });

  function closeAllDropdowns() {
    document.querySelectorAll('.has-dropdown.open').forEach(function (el) {
      el.classList.remove('open');
      const btn = el.querySelector('.dropdown-toggle');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  /* ================================================
     SMOOTH SCROLL (all anchor links)
     ================================================ */
  navLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      closeAllDropdowns();

      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--header-h'), 10) || 72;

      const top = target.getBoundingClientRect().top + window.scrollY - offset;

      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ================================================
     ACTIVE NAV LINK (scroll spy)
     ================================================ */
  const sections = document.querySelectorAll('section[id]');

  function updateActiveNavLink() {
    const scrollPos = window.scrollY + 120;

    sections.forEach(function (section) {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute('id');
      const link   = document.querySelector('.main-nav a[href="#' + id + '"]');

      if (link) {
        if (scrollPos >= top && scrollPos < bottom) {
          link.classList.add('active');
        } else {
          link.classList.remove('active');
        }
      }
    });
  }

  /* ================================================
     ACCORDION
     ================================================ */
  accordionHeaders.forEach(function (header) {
    header.addEventListener('click', function () {
      const item   = header.closest('.accordion-item');
      const body   = item.querySelector('.accordion-body');
      const isOpen = header.getAttribute('aria-expanded') === 'true';

      /* Close all others */
      accordionHeaders.forEach(function (h) {
        if (h !== header) {
          h.setAttribute('aria-expanded', 'false');
          const b = h.closest('.accordion-item').querySelector('.accordion-body');
          if (b) b.classList.remove('open');
        }
      });

      /* Toggle current */
      header.setAttribute('aria-expanded', String(!isOpen));
      if (body) body.classList.toggle('open', !isOpen);
    });
  });

  /* ================================================
     TABS (Integration Matrix)
     ================================================ */
  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const targetId = btn.getAttribute('data-tab');

      tabButtons.forEach(function (b) {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });

      tabPanels.forEach(function (p) { p.classList.remove('active'); });

      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const panel = document.getElementById(targetId);
      if (panel) panel.classList.add('active');
    });
  });

  /* ================================================
     REVEAL ON SCROLL (Intersection Observer)
     ================================================ */
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    /* Fallback: show all immediately */
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ================================================
     COUNTER ANIMATION (Metrics)
     ================================================ */
  function animateCounter(el, target, duration) {
    const start     = 0;
    const startTime = performance.now();
    const isDecimal = target % 1 !== 0;

    function update(currentTime) {
      const elapsed  = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3); /* ease-out cubic */
      const current  = start + (target - start) * ease;

      el.textContent = isDecimal
        ? current.toFixed(1)
        : Math.floor(current).toString();

      if (progress < 1) requestAnimationFrame(update);
      else el.textContent = isDecimal ? target.toFixed(1) : target.toString();
    }

    requestAnimationFrame(update);
  }

  if ('IntersectionObserver' in window) {
    const metricObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el     = entry.target;
            const target = parseFloat(el.getAttribute('data-target'));
            animateCounter(el, target, 1600);
            metricObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    metricValues.forEach(function (el) { metricObserver.observe(el); });
  }

  /* ================================================
     ERP DIAGRAM — subtle floating animation
     ================================================ */
  const erpModules = document.querySelectorAll('.erp-module');
  erpModules.forEach(function (mod, i) {
    const delay = i * 0.4;
    mod.style.animation = 'floatModule 3s ease-in-out ' + delay + 's infinite alternate';
  });

  /* Inject keyframe if not already present */
  if (!document.getElementById('erp-anim-style')) {
    const style = document.createElement('style');
    style.id    = 'erp-anim-style';
    style.textContent =
      '@keyframes floatModule {' +
      '  from { transform: translateY(0) translateX(var(--tx, 0)); }' +
      '  to   { transform: translateY(-6px) translateX(var(--tx, 0)); }' +
      '}' +
      '.erp-module.mod-4 { --tx: -50%; }' +
      '.erp-module.mod-1 { --tx: -50%; }';
    document.head.appendChild(style);
  }

  /* ================================================
     PHASE ITEMS — sequential reveal with stagger
     ================================================ */
  const phaseItems = document.querySelectorAll('.phase-item');
  if ('IntersectionObserver' in window) {
    const phaseObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const el    = entry.target;
            const idx   = parseInt(el.getAttribute('data-phase') || '0', 10);
            const delay = (idx - 1) * 80;
            setTimeout(function () { el.classList.add('visible'); }, delay);
            phaseObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    );

    phaseItems.forEach(function (item) { phaseObserver.observe(item); });
  }

  /* ================================================
     KEYBOARD NAVIGATION for dropdowns
     ================================================ */
  dropdownToggles.forEach(function (toggle) {
    toggle.addEventListener('keydown', function (e) {
      const parent = toggle.closest('.has-dropdown');
      const items  = parent.querySelectorAll('.dropdown-menu a');

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        parent.classList.add('open');
        toggle.setAttribute('aria-expanded', 'true');
        if (items.length) items[0].focus();
      }

      if (e.key === 'Escape') {
        closeAllDropdowns();
        toggle.focus();
      }
    });
  });

  document.querySelectorAll('.dropdown-menu').forEach(function (menu) {
    const items = menu.querySelectorAll('a');
    items.forEach(function (item, idx) {
      item.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (idx < items.length - 1) items[idx + 1].focus();
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (idx > 0) {
            items[idx - 1].focus();
          } else {
            const parent = menu.closest('.has-dropdown');
            const toggle = parent.querySelector('.dropdown-toggle');
            if (toggle) toggle.focus();
            closeAllDropdowns();
          }
        }
        if (e.key === 'Escape') {
          const parent = menu.closest('.has-dropdown');
          const toggle = parent.querySelector('.dropdown-toggle');
          closeAllDropdowns();
          if (toggle) toggle.focus();
        }
      });
    });
  });

  /* ================================================
     INIT
     ================================================ */
  onScroll();
  updateActiveNavLink();

})();
