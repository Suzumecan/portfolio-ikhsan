/* ═══════════════════════════════════════════════════════════════════════════
   IKHSAN RASYID RABBANI — COLORFUL PORTFOLIO ENGINE
   Sinkron dengan index.html (20 section) + style.css (12 aksen / 6 tema)

   DAFTAR MODUL
   00. Helpers & State          11. Gauge Meter
   01. Preloader                12. Marquee Tools
   02. Custom Cursor            13. Sparkles Generator
   03. Scroll Engine (1 loop)   14. Theme Engine + Background Painter
   04. Mobile Menu              15. Toast Notification
   05. Smooth Anchor            16. Skill Tabs
   06. Reveal on Scroll         17. Cert Filter + Search + Reflow
   07. Counter Animation        18. FAQ Accordion
   08. Progress Bars            19. Contact Form + Char Count
   09. Role Rotator             20. Copy Email
   10. Section Dots & Nav       21. Keyboard, Lazy Load, Init
   ═══════════════════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ═══════════════ 00. HELPERS & STATE ═══════════════ */
  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const on = (el, ev, fn, opt) => el && el.addEventListener(ev, fn, opt);

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let REDUCED = motionQuery.matches;
  on(motionQuery, 'change', e => { REDUCED = e.matches; });

  const isTouch = window.matchMedia('(hover: none)').matches;
  const hasIO = 'IntersectionObserver' in window;

  function debounce(fn, wait = 180) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), wait);
    };
  }

  function rafThrottle(fn) {
    let queued = false;
    return function (...args) {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; fn.apply(this, args); });
    };
  }

  const isTyping = el =>
    !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' ||
             el.tagName === 'SELECT' || el.isContentEditable);

  const PALETTE = [
    '#A855F7', '#6366F1', '#3B82F6', '#06B6D4', '#14B8A6', '#10B981',
    '#A3E635', '#FFB020', '#FF7A45', '#FF5C8A', '#F0389C', '#FF4D4D'
  ];

  const THEMES = {
    aurora: { name: 'Aurora', c1: '#A855F7', r1: '168,85,247', c2: '#06B6D4', r2: '6,182,212',   c3: '#A3E635', r3: '163,230,53' },
    sunset: { name: 'Sunset', c1: '#FF7A45', r1: '255,122,69', c2: '#F0389C', r2: '240,56,156',  c3: '#FFB020', r3: '255,176,32' },
    ocean:  { name: 'Ocean',  c1: '#3B82F6', r1: '59,130,246', c2: '#14B8A6', r2: '20,184,166',  c3: '#06B6D4', r3: '6,182,212'  },
    candy:  { name: 'Candy',  c1: '#F0389C', r1: '240,56,156', c2: '#A855F7', r2: '168,85,247',  c3: '#FF5C8A', r3: '255,92,138' },
    forest: { name: 'Forest', c1: '#10B981', r1: '16,185,129', c2: '#A3E635', r2: '163,230,53',  c3: '#14B8A6', r3: '20,184,166' },
    magma:  { name: 'Magma',  c1: '#FF4D4D', r1: '255,77,77',  c2: '#FFB020', r2: '255,176,32',  c3: '#F0389C', r3: '240,56,156' }
  };

  const STORE_KEY = 'ikhsan-portfolio-theme';

  // Daftarkan custom property supaya transisi conic-gradient gauge benar-benar halus
  if (window.CSS && typeof CSS.registerProperty === 'function') {
    try {
      CSS.registerProperty({ name: '--deg', syntax: '<angle>', inherits: false, initialValue: '0deg' });
    } catch (_) { /* sudah terdaftar / tidak didukung */ }
  }

  /* ═══════════════ 01. PRELOADER (fail-safe) ═══════════════ */
  const preloader = $('#preloader');
  const preloaderText = $('#preloaderText');
  let preloaderDone = false;

  const PRE_STEPS = [
    'Loading Portfolio...',
    'Memuat 9 sertifikat...',
    'Menyiapkan 6 tema warna...',
    'Menyusun 20 section...',
    'Siap. Selamat datang!'
  ];

  function runPreloaderText() {
    if (!preloaderText) return;
    let i = 0;
    const iv = setInterval(() => {
      i++;
      if (i >= PRE_STEPS.length || preloaderDone) { clearInterval(iv); return; }
      preloaderText.textContent = PRE_STEPS[i];
    }, 420);
  }

  function hidePreloader() {
    if (preloaderDone || !preloader) return;
    preloaderDone = true;
    preloader.classList.add('hidden');
    setTimeout(() => { preloader.style.display = 'none'; }, 650);
    document.body.classList.add('loaded');
    handleDeepLink();
  }

  runPreloaderText();
  on(window, 'load', () => setTimeout(hidePreloader, 1000));
  setTimeout(hidePreloader, 3200); // jaring pengaman bila asset lambat / gagal

  /* ═══════════════ 02. CUSTOM CURSOR ═══════════════ */
  const cursor = $('#cursor');
  const follower = $('#cursorFollower');

  if (cursor && follower && !isTouch && window.innerWidth > 900 && !REDUCED) {
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let fx = mx, fy = my, running = false, visible = false;

    const HOVER_SEL = 'a, button, input, select, textarea, .skill-card, .cert-card, ' +
      '.project-showcase, .lab-card, .faq-question, .contact-item, .experience-card, ' +
      '.journey-card, .about-card, .service-card, .rm-card, .principle-card, .milestone, ' +
      '.topo-node, .stat-box, .cs-box, .gauge, .theme-swatch, .sdot, .hero-chip, .trait-tag';

    function loop() {
      fx += (mx - fx) * 0.17;
      fy += (my - fy) * 0.17;
      cursor.style.transform   = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      follower.style.transform = `translate(${fx}px, ${fy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    }

    on(document, 'mousemove', e => {
      mx = e.clientX; my = e.clientY;
      if (!visible) {
        visible = true;
        cursor.style.opacity = follower.style.opacity = '';
      }
      if (!running) { running = true; loop(); }
    }, { passive: true });

    on(document, 'mouseover', e => { if (e.target.closest(HOVER_SEL)) follower.classList.add('hover'); });
    on(document, 'mouseout',  e => { if (e.target.closest(HOVER_SEL)) follower.classList.remove('hover'); });
    on(document, 'mouseleave', () => { visible = false; cursor.style.opacity = follower.style.opacity = '0'; });
    on(document, 'mousedown', () => follower.classList.add('hover'));
    on(document, 'mouseup',   () => follower.classList.remove('hover'));
  }

  /* ═══════════════ 03. SCROLL ENGINE (satu listener untuk semua) ═══════════════ */
  const navbar        = $('#navbar');
  const progressBar   = $('#scrollProgress');
  const backToTopBtn  = $('#backToTop');
  const navLinkEls    = $$('.nav-link');
  const dotEls        = $$('.sdot');
  const sectionEls    = $$('section[id]');
  const shapeEls      = $$('.shape');
  const canTranslate  = CSS.supports && CSS.supports('translate', '0 10px');

  let currentSection = '';

  function scrollEngine() {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;

    // Navbar mengecil
    if (navbar) navbar.classList.toggle('scrolled', y > 40);

    // Progress bar pelangi
    if (progressBar) progressBar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

    // Tombol back to top
    if (backToTopBtn) backToTopBtn.classList.toggle('visible', y > 520);

    // Section aktif → nav link + section dots
    const probe = y + (navbar ? navbar.offsetHeight : 70) + 60;
    let active = sectionEls.length ? sectionEls[0].id : '';
    for (const sec of sectionEls) if (probe >= sec.offsetTop) active = sec.id;

    if (active !== currentSection) {
      currentSection = active;
      navLinkEls.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + active));
      dotEls.forEach(d => d.classList.toggle('active', d.getAttribute('href') === '#' + active));
    }

    // Parallax halus (pakai properti `translate` agar tidak menabrak animasi transform)
    if (!REDUCED && canTranslate && window.innerWidth > 900) {
      shapeEls.forEach((sh, i) => { sh.style.translate = `0 ${(y * (0.018 + i * 0.011)).toFixed(1)}px`; });
    }
  }

  const onScroll = rafThrottle(scrollEngine);
  on(window, 'scroll', onScroll, { passive: true });
  on(window, 'resize', debounce(scrollEngine, 120));

  /* ═══════════════ 04. MOBILE MENU ═══════════════ */
  const menuToggle = $('#menuToggle');
  const navLinks   = $('#navLinks');

  function closeMenu() {
    if (!menuToggle || !navLinks) return;
    menuToggle.classList.remove('active');
    navLinks.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Buka menu navigasi');
  }

  function openMenu() {
    menuToggle.classList.add('active');
    navLinks.classList.add('active');
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Tutup menu navigasi');
  }

  if (menuToggle && navLinks) {
    on(menuToggle, 'click', e => {
      e.stopPropagation();
      navLinks.classList.contains('active') ? closeMenu() : openMenu();
    });
    navLinkEls.forEach(l => on(l, 'click', closeMenu));
    on(document, 'click', e => {
      if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) closeMenu();
    });
  }

  /* ═══════════════ 05. SMOOTH ANCHOR ═══════════════ */
  function scrollToTarget(target) {
    const offset = (navbar ? navbar.offsetHeight : 70) + 16;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: REDUCED ? 'auto' : 'smooth' });
  }

  $$('a[href^="#"]').forEach(a => {
    on(a, 'click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      closeThemePanel();
      scrollToTarget(target);
      history.replaceState(null, '', href);
    });
  });

  function handleDeepLink() {
    if (!location.hash) return;
    const target = document.querySelector(location.hash);
    if (target) setTimeout(() => scrollToTarget(target), 120);
  }

  if (backToTopBtn) {
    on(backToTopBtn, 'click', () => {
      window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
      history.replaceState(null, '', location.pathname + location.search);
    });
  }

  /* ═══════════════ 06. REVEAL ON SCROLL ═══════════════ */
  const revealEls = $$('.reveal');

  function activateReveal(el, delay) {
    setTimeout(() => el.classList.add('active'), REDUCED ? 0 : delay);
  }

  if (hasIO && !REDUCED) {
    const revealIO = new IntersectionObserver((entries, obs) => {
      let batch = 0;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const custom = parseInt(el.dataset.delay, 10);
        activateReveal(el, isNaN(custom) ? Math.min(batch * 65, 260) : custom);
        batch++;
        obs.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -70px 0px' });
    revealEls.forEach(el => revealIO.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('active'));
  }

  /* ═══════════════ 07. COUNTER ANIMATION ═══════════════ */
  function runCounter(el) {
    const target = parseInt(el.dataset.target, 10) || 0;
    if (REDUCED) { el.textContent = target; return; }
    const dur = 1500 + Math.min(target * 40, 700);
    const t0 = performance.now();
    (function step(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    })(t0);
  }

  const counterEls = $$('.counter');
  if (hasIO) {
    const counterIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        runCounter(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    counterEls.forEach(el => counterIO.observe(el));
  } else {
    counterEls.forEach(runCounter);
  }

  /* ═══════════════ 08. PROGRESS BARS & MINI BARS ═══════════════ */
  const barEls = $$('.progress-fill[data-progress], .mini-bar i[data-progress]');

  function fillBar(el) {
    const val = clamp(parseFloat(el.dataset.progress) || 0, 0, 100);
    setTimeout(() => { el.style.width = val + '%'; }, REDUCED ? 0 : 160);
  }

  if (hasIO) {
    const barIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        fillBar(e.target);
        obs.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    barEls.forEach(el => barIO.observe(el));
  } else {
    barEls.forEach(fillBar);
  }

  /* ═══════════════ 09. ROLE ROTATOR (typing) ═══════════════ */
  const rotator = $('#roleRotator');
  if (rotator) {
    const words = (rotator.dataset.words || '')
      .split(',').map(s => s.trim()).filter(Boolean);

    if (words.length > 1 && !REDUCED) {
      let w = 0, c = 0, deleting = false;
      const TYPE = 78, ERASE = 38, HOLD = 1700, GAP = 320;

      (function tick() {
        const word = words[w];
        c += deleting ? -1 : 1;
        rotator.textContent = word.slice(0, c);

        let delay = deleting ? ERASE : TYPE;
        if (!deleting && c === word.length) { deleting = true; delay = HOLD; }
        else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = GAP; }

        setTimeout(tick, delay);
      })();
    } else if (words.length) {
      rotator.textContent = words[0];
    }
  }

  /* ═══════════════ 10. SECTION DOTS & NAV (klik sudah di modul 05) ═══════════════ */
  dotEls.forEach(dot => {
    dot.setAttribute('title', dot.dataset.label || '');
  });

  /* ═══════════════ 11. GAUGE METER ═══════════════ */
  const gaugeEls = $$('.gauge');
  gaugeEls.forEach(g => g.classList.add('pre')); // mulai dari 0, fallback CSS tetap benar

  function releaseGauge(el, delay) {
    setTimeout(() => el.classList.remove('pre'), REDUCED ? 0 : delay);
  }

  if (hasIO) {
    const gaugeIO = new IntersectionObserver((entries, obs) => {
      let i = 0;
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        releaseGauge(e.target, 180 + i * 110);
        i++;
        obs.unobserve(e.target);
      });
    }, { threshold: 0.35 });
    gaugeEls.forEach(g => gaugeIO.observe(g));
  } else {
    gaugeEls.forEach(g => g.classList.remove('pre'));
  }

  /* ═══════════════ 12. MARQUEE TOOLS ═══════════════ */
  const marqueeTrack = $('.marquee-track[data-marquee]');
  const marqueeStrip = $('.marquee-strip');

  if (marqueeTrack) {
    // Duplikasi isi supaya loop translateX(-50%) benar-benar mulus
    const originals = Array.from(marqueeTrack.children);
    originals.forEach(node => {
      const clone = node.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      marqueeTrack.appendChild(clone);
    });

    function setMarquee(state) { marqueeTrack.style.animationPlayState = state; }

    if (REDUCED) {
      setMarquee('paused');
    } else if (hasIO && marqueeStrip) {
      const mqIO = new IntersectionObserver(es => {
        setMarquee(es[0].isIntersecting && !document.hidden ? 'running' : 'paused');
      }, { threshold: 0.02 });
      mqIO.observe(marqueeStrip);
      on(document, 'visibilitychange', () => setMarquee(document.hidden ? 'paused' : 'running'));
    }
  }

  /* ═══════════════ 13. SPARKLES GENERATOR ═══════════════ */
  const sparkleHost = $('#bgSparkles');

  function buildSparkles() {
    if (!sparkleHost || REDUCED) return;
    sparkleHost.innerHTML = '';
    const count = window.innerWidth < 680 ? 18 : window.innerWidth < 1200 ? 32 : 46;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const s = document.createElement('i');
      s.className = 'sparkle';
      const size = (1.6 + Math.random() * 3.4).toFixed(1);
      s.style.setProperty('--x', (Math.random() * 100).toFixed(2) + '%');
      s.style.setProperty('--y', (Math.random() * 100).toFixed(2) + '%');
      s.style.setProperty('--s', size + 'px');
      s.style.setProperty('--d', (4 + Math.random() * 7).toFixed(1) + 's');
      s.style.setProperty('--delay', (Math.random() * 6).toFixed(1) + 's');
      s.style.setProperty('--color', PALETTE[Math.floor(Math.random() * PALETTE.length)]);
      frag.appendChild(s);
    }
    sparkleHost.appendChild(frag);
  }
  buildSparkles();
  on(window, 'resize', debounce(buildSparkles, 400));

  /* ═══════════════ 14. THEME ENGINE + BACKGROUND PAINTER ═══════════════ */
  const themeToggle = $('#themeToggle');
  const themePanel  = $('#themePanel');
  const swatchEls   = $$('.theme-swatch');
  const metaTheme   = $('meta[name="theme-color"]');
  const bgMesh      = $('.bg-mesh');
  const auroraBands = $$('.aurora-band');

  function paintBackground(t) {
    if (bgMesh) {
      bgMesh.style.background =
        `radial-gradient(60% 50% at 10% 5%, rgba(${t.r1},.34), transparent 60%),` +
        `radial-gradient(50% 45% at 90% 10%, rgba(${t.r2},.28), transparent 60%),` +
        `radial-gradient(55% 50% at 78% 85%, rgba(${t.r3},.18), transparent 62%),` +
        `radial-gradient(45% 42% at 20% 92%, rgba(${t.r2},.16), transparent 64%),` +
        `radial-gradient(40% 38% at 50% 50%, rgba(${t.r1},.10), transparent 60%),` +
        `linear-gradient(168deg,#070A14 0%,#0A0F1E 50%,#080B18 100%)`;
    }
    const bandColors = [[t.r1, t.r2], [t.r2, t.r3], [t.r3, t.r1]];
    auroraBands.forEach((band, i) => {
      const [a, b] = bandColors[i % bandColors.length];
      band.style.background =
        `linear-gradient(90deg, transparent 5%, rgba(${a},.48), rgba(${b},.32), transparent 95%)`;
    });
    const shapeColors = [t.c1, t.c2, t.c3, t.c2, t.c1, t.c3, t.c2];
    shapeEls.forEach((sh, i) => { sh.style.background = shapeColors[i % shapeColors.length]; });
  }

  function applyTheme(key, announce) {
    const t = THEMES[key] || THEMES.aurora;
    const root = document.documentElement;

    root.setAttribute('data-theme', key);
    root.style.setProperty('--primary', t.c1);
    root.style.setProperty('--primary-rgb', t.r1);
    root.style.setProperty('--primary-glow', `rgba(${t.r1},.45)`);
    root.style.setProperty('--secondary', t.c2);
    root.style.setProperty('--secondary-rgb', t.r2);
    root.style.setProperty('--accent', t.c3);
    root.style.setProperty('--accent-rgb', t.r3);
    root.style.setProperty('--border-hover', `rgba(${t.r1},.35)`);

    if (metaTheme) metaTheme.setAttribute('content', t.c1);
    paintBackground(t);

    swatchEls.forEach(s => {
      const active = s.dataset.theme === key;
      s.classList.toggle('active', active);
      s.setAttribute('aria-pressed', String(active));
    });

    try { localStorage.setItem(STORE_KEY, key); } catch (_) {}
    if (announce) toast(`Tema ${t.name} aktif`, t.c1);
  }

  function openThemePanel() {
    if (!themePanel || !themeToggle) return;
    themePanel.classList.add('open');
    themeToggle.setAttribute('aria-expanded', 'true');
  }
  function closeThemePanel() {
    if (!themePanel || !themeToggle) return;
    themePanel.classList.remove('open');
    themeToggle.setAttribute('aria-expanded', 'false');
  }

  if (themeToggle && themePanel) {
    on(themeToggle, 'click', e => {
      e.stopPropagation();
      themePanel.classList.contains('open') ? closeThemePanel() : openThemePanel();
    });
    on(themePanel, 'click', e => e.stopPropagation());
    on(document, 'click', closeThemePanel);
  }

  swatchEls.forEach(s => {
    on(s, 'click', () => {
      applyTheme(s.dataset.theme, true);
      closeThemePanel();
    });
  });

  let savedTheme = 'aurora';
  try { savedTheme = localStorage.getItem(STORE_KEY) || document.documentElement.dataset.theme || 'aurora'; } catch (_) {}
  if (!THEMES[savedTheme]) savedTheme = 'aurora';
  applyTheme(savedTheme, false);

  /* ═══════════════ 15. TOAST NOTIFICATION ═══════════════ */
  let toastHost = null, toastTimer = null;

  function ensureToastStyle() {
    if ($('#toastStyle')) return;
    const st = document.createElement('style');
    st.id = 'toastStyle';
    st.textContent = `
      .toast-host{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9990;
        display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none}
      .toast{display:flex;align-items:center;gap:10px;padding:11px 18px;border-radius:100px;
        font-family:'Inter',system-ui,sans-serif;font-size:.84rem;font-weight:700;color:#F8FAFC;
        background:rgba(16,15,32,.96);border:1px solid var(--toast-c,#3B82F6);
        box-shadow:0 18px 40px -18px var(--toast-c,#3B82F6);backdrop-filter:blur(14px);
        opacity:0;transform:translateY(14px) scale(.96);transition:all .32s cubic-bezier(.22,1,.36,1)}
      .toast.show{opacity:1;transform:none}
      .toast i{width:9px;height:9px;border-radius:50%;background:var(--toast-c,#3B82F6);
        box-shadow:0 0 10px var(--toast-c,#3B82F6);flex-shrink:0}
      @media (max-width:680px){.toast-host{bottom:88px;width:calc(100% - 32px)}
        .toast{font-size:.78rem;padding:10px 15px}}
    `;
    document.head.appendChild(st);
  }

  function toast(msg, color) {
    ensureToastStyle();
    if (!toastHost) {
      toastHost = document.createElement('div');
      toastHost.className = 'toast-host';
      toastHost.setAttribute('role', 'status');
      toastHost.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastHost);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.style.setProperty('--toast-c', color || 'var(--primary)');
    el.innerHTML = '<i></i><span></span>';
    el.querySelector('span').textContent = msg;
    toastHost.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 360);
    }, 2400);
  }

  /* ═══════════════ 16. SKILL TABS ═══════════════ */
  const skillTabs  = $$('.skill-tab');
  const skillCards = $$('.skill-card[data-group]');

  function filterSkills(group) {
    let shown = 0;
    skillCards.forEach(card => {
      const match = group === 'all' || card.dataset.group === group;
      card.classList.toggle('is-hidden', !match);
      if (match) {
        shown++;
        card.classList.add('active');
        $$('.progress-fill[data-progress]', card).forEach(fillBar);
      }
    });
    skillTabs.forEach(t => {
      const active = t.dataset.tab === group;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    return shown;
  }

  skillTabs.forEach(tab => {
    on(tab, 'click', () => {
      const n = filterSkills(tab.dataset.tab);
      toast(`${n} keahlian ditampilkan`, getComputedStyle(tab).getPropertyValue('--a').trim() || undefined);
    });
  });

  /* ═══════════════ 17. CERT FILTER + SEARCH + REFLOW ═══════════════ */
  const certFilters = $$('.cert-filter');
  const certItems   = $$('.cert-item[data-cat]');
  const certSearch  = $('#certSearch');
  const certCount   = $('#certCount');
  const certEmpty   = $('#certEmpty');

  const certState = { filter: 'all', query: '' };

  function reflowCertTimeline() {
    // Timeline zig-zak harus dihitung ulang dari item yang terlihat saja
    let i = 0;
    certItems.forEach(item => {
      if (item.classList.contains('is-hidden')) {
        item.classList.remove('pos-left', 'pos-right');
        return;
      }
      item.classList.toggle('pos-left', i % 2 === 0);
      item.classList.toggle('pos-right', i % 2 === 1);
      item.classList.add('active');
      i++;
    });
    return i;
  }

  function applyCertFilter() {
    const q = certState.query.toLowerCase().trim();
    certItems.forEach(item => {
      const cats = (item.dataset.cat || '').split(/\s+/);
      const okCat = certState.filter === 'all' || cats.includes(certState.filter);
      const okText = !q || item.textContent.toLowerCase().includes(q);
      item.classList.toggle('is-hidden', !(okCat && okText));
    });

    const visible = reflowCertTimeline();
    if (certCount) certCount.textContent = `${visible} ditampilkan`;
    if (certEmpty) certEmpty.hidden = visible !== 0;

    certFilters.forEach(btn => {
      const active = btn.dataset.filter === certState.filter;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  certFilters.forEach(btn => {
    on(btn, 'click', () => {
      certState.filter = btn.dataset.filter;
      applyCertFilter();
    });
  });

  if (certSearch) {
    on(certSearch, 'input', debounce(() => {
      certState.query = certSearch.value;
      applyCertFilter();
    }, 160));

    on(certSearch, 'keydown', e => {
      if (e.key === 'Escape') {
        certSearch.value = '';
        certState.query = '';
        applyCertFilter();
        certSearch.blur();
      }
    });
  }

  applyCertFilter();

  /* ═══════════════ 18. FAQ ACCORDION ═══════════════ */
  const faqItems = $$('.faq-item');

  function closeAllFaq() {
    faqItems.forEach(i => {
      i.classList.remove('active');
      const q = $('.faq-question', i);
      if (q) q.setAttribute('aria-expanded', 'false');
    });
  }

  faqItems.forEach((item, idx) => {
    const q = $('.faq-question', item);
    if (!q) return;

    on(q, 'click', () => {
      const wasOpen = item.classList.contains('active');
      closeAllFaq();
      if (!wasOpen) {
        item.classList.add('active');
        q.setAttribute('aria-expanded', 'true');
      }
    });

    on(q, 'keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const next = e.key === 'ArrowDown'
        ? (idx + 1) % faqItems.length
        : (idx - 1 + faqItems.length) % faqItems.length;
      const nq = $('.faq-question', faqItems[next]);
      if (nq) nq.focus();
    });
  });

  /* ═══════════════ 19. CONTACT FORM + CHAR COUNT ═══════════════ */
  const form      = $('#contactForm');
  const formNote  = $('#formNote');
  const charCount = $('#charCount');
  const fName     = $('#name');
  const fEmail    = $('#email');
  const fPhone    = $('#phone');
  const fSubject  = $('#subject');
  const fMessage  = $('#message');
  const EMAIL_RE  = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_RE  = /^[+\d][\d\s-]{7,17}$/;
  const MY_EMAIL  = 'ikhsanrasyidrabbani@gmail.com';

  function setNote(msg, kind) {
    if (!formNote) return;
    formNote.textContent = msg;
    formNote.className = 'form-note' + (kind ? ' ' + kind : '');
  }

  function updateCharCount() {
    if (!charCount || !fMessage) return;
    const n = fMessage.value.length;
    charCount.textContent = `${n} karakter` + (n > 0 && n < 10 ? ' · minimal 10' : '');
  }

  if (fMessage) {
    on(fMessage, 'input', updateCharCount);
    updateCharCount();
  }

  [fName, fEmail, fPhone, fSubject, fMessage].forEach(field => {
    if (!field) return;
    on(field, 'input', () => { field.classList.remove('invalid'); setNote('', ''); });
    on(field, 'change', () => field.classList.remove('invalid'));
  });

  function validateForm() {
    const problems = [];
    const checks = [
      [fName,    v => v.trim().length >= 2,                 'Nama minimal 2 karakter.'],
      [fEmail,   v => EMAIL_RE.test(v.trim()),              'Format email belum valid.'],
      [fPhone,   v => !v.trim() || PHONE_RE.test(v.trim()), 'Nomor telepon belum valid.'],
      [fSubject, v => !!v,                                  'Pilih subjek pesan.'],
      [fMessage, v => v.trim().length >= 10,                'Pesan minimal 10 karakter.']
    ];

    checks.forEach(([el, test, msg]) => {
      if (!el) return;
      const ok = test(el.value);
      el.classList.toggle('invalid', !ok);
      if (!ok) problems.push({ el, msg });
    });

    return problems;
  }

  if (form) {
    on(form, 'submit', e => {
      e.preventDefault();
      const problems = validateForm();

      if (problems.length) {
        setNote('⚠ ' + problems[0].msg, 'err');
        problems[0].el.focus();
        toast('Periksa kembali form kamu', '#FF4D4D');
        return;
      }

      const name    = fName.value.trim();
      const email   = fEmail.value.trim();
      const phone   = fPhone ? fPhone.value.trim() : '';
      const subject = fSubject.value;
      const message = fMessage.value.trim();

      const body =
        `Halo Ikhsan,\n\n` +
        `Nama    : ${name}\n` +
        `Email   : ${email}\n` +
        (phone ? `Telepon : ${phone}\n` : '') +
        `Subjek  : ${subject}\n\n` +
        `Pesan:\n${message}\n\n` +
        `---\nDikirim dari website portofolio Ikhsan Rasyid Rabbani`;

      const link = `mailto:${MY_EMAIL}` +
        `?subject=${encodeURIComponent('[Portfolio] ' + subject + ' — ' + name)}` +
        `&body=${encodeURIComponent(body)}`;

      const btn = $('.contact-submit', form);
      const original = btn ? btn.innerHTML : '';
      if (btn) {
        btn.innerHTML = '<span>✓ Membuka aplikasi email…</span>';
        btn.style.background = 'linear-gradient(135deg,#10B981,#A3E635)';
      }
      setNote(`✓ Siap dikirim. Terima kasih, ${name}!`, 'ok');
      toast('Aplikasi email dibuka', '#10B981');

      window.location.href = link;

      setTimeout(() => {
        if (btn) { btn.innerHTML = original; btn.style.background = ''; }
        form.reset();
        updateCharCount();
        setNote('', '');
      }, 3400);
    });
  }

  /* ═══════════════ 20. COPY EMAIL (footer) ═══════════════ */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); }
      catch (err) { reject(err); }
      finally { ta.remove(); }
    });
  }

  $$('.footer-contact li').forEach(li => {
    if (!li.textContent.includes('@')) return;
    li.style.cursor = 'pointer';
    li.setAttribute('tabindex', '0');
    li.setAttribute('role', 'button');
    li.title = 'Klik untuk menyalin email';

    const doCopy = () => {
      copyText(MY_EMAIL)
        .then(() => toast('Email disalin ke clipboard', '#A3E635'))
        .catch(() => toast('Gagal menyalin — salin manual ya', '#FFB020'));
    };
    on(li, 'click', doCopy);
    on(li, 'keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); doCopy(); } });
  });

  /* ═══════════════ 21. KEYBOARD, LAZY LOAD, INIT ═══════════════ */
  on(document, 'keydown', e => {
    if (e.key === 'Escape') {
      closeMenu();
      closeThemePanel();
      closeAllFaq();
      return;
    }
    if (isTyping(e.target)) return;

    if (e.key === '/') {
      if (certSearch) {
        e.preventDefault();
        certSearch.focus();
        certSearch.scrollIntoView({ block: 'center', behavior: REDUCED ? 'auto' : 'smooth' });
        toast('Cari sertifikat… ketik kata kunci', '#06B6D4');
      }
    }
    if (e.key.toLowerCase() === 't') {
      e.preventDefault();
      themePanel && themePanel.classList.contains('open') ? closeThemePanel() : openThemePanel();
    }
    if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
    }
  });

  // Lazy load gambar bila memakai data-src
  if (hasIO) {
    const imgIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
        }
        obs.unobserve(img);
      });
    }, { rootMargin: '200px' });
    $$('img[data-src]').forEach(img => imgIO.observe(img));
  }

  // Hindari transisi "melompat" saat resize lintas breakpoint
  let resizeTimer;
  on(window, 'resize', () => {
    document.body.classList.add('resizing');
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => document.body.classList.remove('resizing'), 260);
  });

  function init() {
    scrollEngine();
    reflowCertTimeline();
    if (!hasIO || REDUCED) {
      revealEls.forEach(el => el.classList.add('active'));
      barEls.forEach(fillBar);
      gaugeEls.forEach(g => g.classList.remove('pre'));
      counterEls.forEach(el => { el.textContent = el.dataset.target || '0'; });
    }
    document.body.classList.add('js-ready');
  }

  if (document.readyState === 'loading') on(document, 'DOMContentLoaded', init);
  else init();

  /* ═══════════════ CONSOLE SIGNATURE ═══════════════ */
  const sig = 'background:linear-gradient(120deg,#A855F7,#06B6D4,#A3E635);color:#0A0A14;padding:8px 18px;font-size:15px;font-weight:800;border-radius:6px';
  console.log('%c IKHSAN RASYID RABBANI ', sig);
  console.log('%cPenetration Testing · Network System Administrator · Programmer', 'color:#06B6D4;font-size:12px;font-weight:600');
  console.log('%cSMKN 69 Jakarta — SIJA · 9 sertifikasi · 2× LKS · Juara 3 CTF Nasional', 'color:#A3E635;font-size:11px');
  console.log('%c👀 Buka console? Berarti kamu juga suka ngoprek. Salam etis!', 'color:#FF5C8A;font-size:11px;font-style:italic');
  console.log('%c📧 ikhsanrasyidrabbani@gmail.com  ·  🐙 github.com/Suzumecan', 'color:#94A3B8;font-size:11px');
  console.log('%cShortcut: [ / ] cari sertifikat · [ T ] ganti tema · [ H ] ke atas · [ Esc ] tutup panel', 'color:#FFB020;font-size:11px');

})();