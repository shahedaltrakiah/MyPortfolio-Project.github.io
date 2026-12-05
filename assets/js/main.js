/* Shahed Altarakieh — Portfolio (vanilla JS, no dependencies) */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Theme toggle ---------- */
  var themeBtn = $('#theme-toggle');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#000000' : '#fbfbfd');
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  setTheme(root.getAttribute('data-theme') || 'light');
  themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-toggle');
  var nav = $('#nav');
  function closeMenu() {
    nav.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { closeMenu(); menuBtn.focus(); }
  });

  /* ---------- Active nav link ---------- */
  var links = $$('a[href^="#"]', nav);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          var on = l.getAttribute('href') === '#' + entry.target.id;
          l.classList.toggle('is-active', on);
          if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) spy.observe(s); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    // stagger siblings that share a parent
    reveals.forEach(function (el) {
      var sibs = $$(':scope > .reveal', el.parentElement);
      var i = sibs.indexOf(el);
      if (i > 0) el.style.transitionDelay = Math.min(i * 70, 350) + 'ms';
      io.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Rotating word in hero ---------- */
  var rotator = $('.rotator');
  if (rotator) {
    var track = $('.rotator-track', rotator);
    var items = $$('span', track);
    var idx = 0;
    var fit = function () { if (items[idx]) rotator.style.width = items[idx].offsetWidth + 'px'; };
    fit();
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if (!reduceMotion) {
      setInterval(function () {
        idx++;
        track.style.transition = '';
        track.style.transform = 'translateY(' + (-idx * 100 / items.length) + '%)';
        fit();
        if (idx === items.length - 1) {
          // last item duplicates the first: jump back silently
          setTimeout(function () {
            track.style.transition = 'none';
            idx = 0;
            track.style.transform = 'translateY(0)';
          }, 750);
        }
      }, 2400);
    }
  }

  /* ---------- Scroll-scrubbed About text ---------- */
  var scrub = $('.scrub-text');
  var scrubWords = [];
  if (scrub) {
    var words = scrub.textContent.trim().split(/\s+/);
    scrub.setAttribute('aria-label', words.join(' '));
    scrub.innerHTML = words.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    scrubWords = $$('.w', scrub);
  }

  /* ---------- Process line ---------- */
  var steps = $('.steps');
  var stepItems = $$('.step');

  /* ---------- Featured screenshots tilt-in ---------- */
  var browsers = $$('.feature .browser, .shots .browser');

  /* ---------- Hero showcase: fan out, follow the pointer, lift on scroll ---------- */
  var showcase = $('.showcase');
  var stage = $('.showcase-stage');
  if (showcase) {
    var openShowcase = function () { showcase.classList.add('is-open'); };
    if (reduceMotion) openShowcase(); else setTimeout(openShowcase, 900);
    if (finePointer && !reduceMotion) {
      var hero = $('.hero');
      hero.addEventListener('pointermove', function (e) {
        var px = e.clientX / window.innerWidth - 0.5;
        var py = e.clientY / window.innerHeight - 0.5;
        stage.style.setProperty('--ty', (px * 10).toFixed(2) + 'deg');
        stage.style.setProperty('--tx', (-py * 8).toFixed(2) + 'deg');
      });
      hero.addEventListener('pointerleave', function () {
        stage.style.setProperty('--ty', '0deg');
        stage.style.setProperty('--tx', '0deg');
      });
    }
  }

  /* ---------- One rAF-throttled scroll handler for all scroll effects ---------- */
  var header = $('.site-header');
  var progress = $('.scroll-progress');
  var heroContent = $('.hero-content');
  var ticking = false;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  function onScroll() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;

    header.classList.toggle('is-scrolled', y > 8);
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    if (reduceMotion) { ticking = false; return; }

    // hero gently recedes as you scroll away
    if (heroContent && y < vh) {
      var h = y / vh;
      heroContent.style.transform = 'translateY(' + (h * 80) + 'px) scale(' + (1 - h * 0.06) + ')';
      heroContent.style.opacity = String(1 - h * 1.1);
    }
    if (stage && y < vh * 1.5) stage.style.setProperty('--lift', (-y * 0.06).toFixed(1) + 'px');

    // about: words light up as the paragraph crosses the viewport
    if (scrubWords.length) {
      var r = scrub.getBoundingClientRect();
      var p = clamp((vh * 0.85 - r.top) / (r.height + vh * 0.35), 0, 1);
      var lit = Math.round(p * scrubWords.length);
      for (var i = 0; i < scrubWords.length; i++) scrubWords[i].classList.toggle('on', i < lit);
    }

    // process: fill the line and light up steps
    if (steps) {
      var sr = steps.getBoundingClientRect();
      var f = clamp((vh * 0.6 - sr.top) / sr.height, 0, 1);
      steps.style.setProperty('--fill', f.toFixed(4));
      stepItems.forEach(function (s) {
        s.classList.toggle('is-on', s.getBoundingClientRect().top < vh * 0.6);
      });
    }

    // screenshots: tilt + scale up into place
    browsers.forEach(function (b) {
      var br = b.getBoundingClientRect();
      var t = clamp((vh - br.top) / (vh * 0.75), 0, 1);
      b.style.setProperty('--s', (0.88 + t * 0.12).toFixed(4));
      b.style.setProperty('--rx', ((1 - t) * 14).toFixed(2) + 'deg');
    });

    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- "Start a project" jumps to the form and focuses it ---------- */
  $$('.js-start').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var target = $('#contact');
      var field = $('#cf-name');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (history.replaceState) history.replaceState(null, '', '#contact');
      if (field) setTimeout(function () { field.focus({ preventScroll: true }); }, reduceMotion ? 0 : 700);
    });
  });

  /* ---------- Spotlight hover on cards ---------- */
  if (finePointer) {
    $$('.spotlight').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.25;
        var y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- Project filters with sliding pill ---------- */
  var filterWrap = $('.filters');
  if (filterWrap) {
    var filters = $$('.filter', filterWrap);
    var projects = $$('.project');
    var pill = document.createElement('span');
    pill.className = 'filter-pill';
    pill.setAttribute('aria-hidden', 'true');
    filterWrap.prepend(pill);
    var movePill = function (btn) {
      pill.style.width = btn.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
    };
    movePill($('.filter.is-active', filterWrap));
    window.addEventListener('resize', function () { movePill($('.filter.is-active', filterWrap)); });

    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filters.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        movePill(btn);
        projects.forEach(function (p) {
          var show = f === 'all' || p.getAttribute('data-cat') === f;
          p.hidden = !show;
          p.classList.remove('pop');
          if (show) {
            p.classList.add('is-visible');
            void p.offsetWidth; // restart animation
            if (!reduceMotion) p.classList.add('pop');
          }
        });
      });
    });
  }

  /* ---------- Contact form (FormSubmit: emails each submission, no backend needed) ---------- */
  var form = $('#contact-form');
  if (form) {
    var status = $('#form-status');
    var submitBtn = $('button[type=submit]', form);
    var rules = {
      name: function (v) { return v ? '' : 'Please enter your name.'; },
      email: function (v) {
        if (!v) return 'Please enter your email.';
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'That email doesn’t look right — e.g. name@example.com.';
      },
      service: function (v) { return v ? '' : 'Please choose what you need.'; },
      message: function (v) { return v ? '' : 'Please tell me a little about the project.'; }
    };
    var validate = function (el) {
      var msg = rules[el.name]((el.value || '').trim());
      var err = document.getElementById(el.id + '-err');
      err.textContent = msg;
      el.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (msg) el.setAttribute('aria-describedby', err.id); else el.removeAttribute('aria-describedby');
      return !msg;
    };
    Object.keys(rules).forEach(function (n) {
      var el = form.elements[n];
      el.addEventListener('blur', function () { if (el.value) validate(el); });
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () {
        if (el.getAttribute('aria-invalid') === 'true' || el.tagName === 'SELECT') validate(el);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(rules).forEach(function (n) { if (!validate(form.elements[n]) && !firstBad) firstBad = form.elements[n]; });
      if (firstBad) { firstBad.focus(); return; }

      status.className = 'form-status';
      status.textContent = 'Sending…';
      submitBtn.disabled = true;

      fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: new FormData(form)
      })
        .then(function (r) { return r.json().then(function (d) { if (!r.ok || String(d.success) !== 'true') throw new Error(d.message || 'Failed'); }); })
        .then(function () {
          form.reset();
          status.className = 'form-status ok';
          status.textContent = 'Thank you! Your message is on its way — I’ll get back to you soon.';
        })
        .catch(function () {
          status.className = 'form-status err';
          status.innerHTML = 'Something went wrong. Please email me directly at <a href="mailto:shahedaltrakiah@gmail.com">shahedaltrakiah@gmail.com</a>.';
        })
        .then(function () { submitBtn.disabled = false; });
    });
  }

  /* ---------- Footer year ---------- */
  var yr = $('#year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
