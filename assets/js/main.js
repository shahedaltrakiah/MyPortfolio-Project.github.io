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
  /* Follows the device setting; a manual switch lasts for this visit only. */
  var darkMq = window.matchMedia('(prefers-color-scheme: dark)');
  function setTheme(t, remember) {
    root.setAttribute('data-theme', t);
    if (remember) sessionStorage.setItem('theme', t);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#000000' : '#fbfbfd');
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }
  setTheme(root.getAttribute('data-theme') || 'light');
  themeBtn.addEventListener('click', function () {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });
  var onScheme = function (e) { if (!sessionStorage.getItem('theme')) setTheme(e.matches ? 'dark' : 'light'); };
  if (darkMq.addEventListener) darkMq.addEventListener('change', onScheme); else darkMq.addListener(onScheme);

  /* ---------- Mobile menu ---------- */
  var menuBtn = $('#menu-toggle');
  var nav = $('#nav');
  var scrim = $('.nav-scrim');
  function closeMenu() {
    nav.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-label', 'Open menu');
  }
  menuBtn.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  if (scrim) scrim.addEventListener('click', closeMenu);
  window.addEventListener('resize', function () { if (window.innerWidth > 834 && nav.classList.contains('is-open')) closeMenu(); });

  /* "Your project" card always shows the next number in the list */
  var nextNum = $('.next-num');
  if (nextNum) nextNum.textContent = String($$('.plist > li').length + 1);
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

  /* ---------- Experience timeline ---------- */
  var timeline = $('.timeline');
  var jobItems = $$('.job');

  /* ---------- Back to top ---------- */
  var toTop = $('.to-top');
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    var first = $('.brand') || $('a');
    if (first) first.focus({ preventScroll: true });
  });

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
    if (toTop) {
      toTop.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      toTop.classList.toggle('is-shown', y > vh * 0.9);
    }

    if (reduceMotion) { ticking = false; return; }

    // hero gently recedes as you scroll away
    if (heroContent && y < vh) {
      var h = y / vh;
      heroContent.style.transform = 'translateY(' + (h * 80) + 'px) scale(' + (1 - h * 0.06) + ')';
      heroContent.style.opacity = String(1 - h * 1.1);
    }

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
      var lastOn = -1;
      stepItems.forEach(function (s, i) {
        var on = s.getBoundingClientRect().top < vh * 0.6;
        s.classList.toggle('is-on', on);
        if (on) lastOn = i;
      });
      stepItems.forEach(function (s, i) { s.classList.toggle('is-current', i === lastOn); });
    }

    // experience: grow the line and light up each job as it passes
    if (timeline) {
      var tr = timeline.getBoundingClientRect();
      timeline.style.setProperty('--fill', clamp((vh * 0.65 - tr.top) / tr.height, 0, 1).toFixed(4));
      jobItems.forEach(function (jb) { jb.classList.toggle('is-on', jb.getBoundingClientRect().top + 30 < vh * 0.65); });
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

  /* ---------- Work list: select a project to preview it ---------- */
  var pls = $$('.pl');
  var pv = $('.pv-inner');
  var wide = window.matchMedia('(min-width: 981px)');
  function showProject(li, toggle) {
    var already = li.classList.contains('is-active');
    if (toggle && already && !wide.matches) {
      li.classList.remove('is-active');
      $('.pl-row', li).setAttribute('aria-expanded', 'false');
      return;
    }
    pls.forEach(function (x) {
      var on = x === li;
      x.classList.toggle('is-active', on);
      $('.pl-row', x).setAttribute('aria-expanded', String(on));
    });
    if (pv && (!already || !pv.firstChild)) {
      // SVG ids must be unique: the source copy sits inside a hidden element
      pv.innerHTML = $('.pl-detail-inner', li).innerHTML.replace(/id="clip-/g, 'id="pv-clip-').replace(/url\(#clip-/g, 'url(#pv-clip-');
      $$('img', pv).forEach(function (im) { im.loading = 'eager'; });
      pv.classList.remove('swap'); void pv.offsetWidth; pv.classList.add('swap');
    }
  }
  if (pls.length) {
    pls.forEach(function (li) {
      var row = $('.pl-row', li);
      row.addEventListener('click', function () { showProject(li, true); });
      if (finePointer) row.addEventListener('pointerenter', function () { if (wide.matches) showProject(li); });
      row.addEventListener('focus', function () { if (wide.matches) showProject(li); });
    });
    showProject($('.pl.is-active') || pls[0]);
    // the panel is decorative for screen readers; keyboard users get the row + panel link via the list
  }

  /* ---------- Screenshot galleries: cycle while visible, pause on hover ---------- */
  if (!reduceMotion) {
    setInterval(function () {
      $$('.gallery').forEach(function (g) {
        if (!g.offsetParent || g.matches(':hover')) return;
        var r = g.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        var imgs = $$('img', g), dots = $$('.gallery-dots i', g);
        var cur = imgs.findIndex(function (im) { return im.classList.contains('is-on'); });
        var next = (cur + 1) % imgs.length;
        imgs.forEach(function (im) { im.classList.remove('is-out'); });
        if (cur > -1) { imgs[cur].classList.remove('is-on'); imgs[cur].classList.add('is-out'); }
        imgs[next].classList.add('is-on');
        dots.forEach(function (d, i) { d.classList.toggle('is-on', i === next); });
      });
    }, 2600);
  }

  /* ---------- Services light up one by one while in view ---------- */
  var services = $$('.service');
  if (services.length && !reduceMotion && 'IntersectionObserver' in window) {
    var lit = -1, litTimer = null, paused = false;
    var step = function () {
      if (paused) return;
      services.forEach(function (s) { s.classList.remove('is-lit'); });
      lit = (lit + 1) % services.length;
      services[lit].classList.add('is-lit');
    };
    services.forEach(function (s) {
      s.addEventListener('pointerenter', function () { paused = true; services.forEach(function (x) { x.classList.remove('is-lit'); }); });
      s.addEventListener('pointerleave', function () { paused = false; });
    });
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && !litTimer) { step(); litTimer = setInterval(step, 1600); }
        else if (!e.isIntersecting && litTimer) {
          clearInterval(litTimer); litTimer = null; lit = -1;
          services.forEach(function (s) { s.classList.remove('is-lit'); });
        }
      });
    }, { threshold: 0.35 }).observe($('.services'));
  }

  /* ---------- Education & training replay every time they come into view ---------- */
  var eduCards = $$('.edu-card, .training');
  if (eduCards.length && 'IntersectionObserver' in window) {
    var eduIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.intersectionRatio >= 0.35) e.target.classList.add('play');
        else if (!e.isIntersecting) e.target.classList.remove('play');
      });
    }, { threshold: [0, 0.35] });
    eduCards.forEach(function (el) { eduIO.observe(el); });
  } else {
    eduCards.forEach(function (el) { el.classList.add('play'); });
  }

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

    /* Success scene: a paper plane flies its trail, lands as a check, sparks burst. */
    var showSent = function (who) {
      var prev = form.querySelector('.sent'); if (prev) prev.remove();
      var sparks = '';
      for (var i = 0; i < 16; i++) {
        sparks += '<i style="--a:' + (i * 22.5 + (i % 2 ? 8 : 0)) + 'deg;--d:' + (i % 2 ? 62 : 92) + 'px;--c:' + ['#0071e3', '#8e5cff', '#ff6a3d', '#30d158'][i % 4] + '"></i>';
      }
      var trail = 'M18 132 C 62 128, 70 46, 116 58 S 196 104, 222 26';
      var box = document.createElement('div');
      box.className = 'sent';
      box.setAttribute('role', 'status');
      box.innerHTML =
        '<div class="sent-stage" aria-hidden="true">' +
          '<svg class="sent-art" viewBox="0 0 240 160">' +
            '<defs><linearGradient id="sent-g" x1="0" x2="1"><stop offset="0" stop-color="#0071e3"/><stop offset=".5" stop-color="#8e5cff"/><stop offset="1" stop-color="#ff6a3d"/></linearGradient></defs>' +
            '<path class="sent-trail" pathLength="1" d="' + trail + '"/>' +
            '<g class="sent-plane"><g transform="translate(-13 -11)"><path d="M0 10 L26 0 L18 22 L12 14 Z" fill="url(#sent-g)"/><path d="M12 14 L26 0 L8 12 Z" fill="#fff" opacity=".55"/></g>' +
              '<animateMotion dur="1.15s" begin="indefinite" fill="freeze" rotate="auto" calcMode="spline" keyTimes="0;1" keySplines=".45 0 .25 1" path="' + trail + '"/></g>' +
            '<circle class="sent-ring" cx="120" cy="80" r="34" pathLength="1"/>' +
            '<path class="sent-check" pathLength="1" d="M104 81 l11 11 22 -24"/>' +
          '</svg>' +
          '<div class="sent-sparks">' + sparks + '</div>' +
        '</div>' +
        '<h3 class="sent-title">Message sent<span>.</span></h3>' +
        '<p class="sent-text">' + (who ? 'Thanks, ' + who.replace(/[<>&"]/g, '') + ' — ' : 'Thank you — ') + 'it’s in my inbox. I’ll reply within a day with next steps.</p>' +
        '<button type="button" class="sent-again">Send another message</button>';
      form.appendChild(box);
      form.classList.add('is-sent');
      var motion = box.querySelector('animateMotion');
      requestAnimationFrame(function () {
        box.classList.add('go');
        if (motion && motion.beginElement && !reduceMotion) motion.beginElement();
      });
      var again = box.querySelector('.sent-again');
      again.addEventListener('click', function () {
        form.classList.remove('is-sent');
        box.classList.add('bye');
        setTimeout(function () { box.remove(); }, 450);
        form.elements.name.focus();
      });
      setTimeout(function () { again.focus({ preventScroll: true }); }, 1900);
    };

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
          var who = (form.elements.name.value || '').trim().split(/\s+/)[0];
          form.reset();
          status.className = 'form-status';
          status.textContent = '';
          showSent(who);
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
