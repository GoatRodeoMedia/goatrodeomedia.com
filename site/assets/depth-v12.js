/* GRM depth layer: pointer tilt, scroll tilt on touch, scroll reveal, slow drift.
   Pure enhancement. If this never runs, the page looks and reads exactly the same. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MAX = 7; // degrees

  function start() {
    // light trace: everything with an edge gets one
    [].slice.call(document.querySelectorAll('.service-card, .price-tile, .btn, .founder-photo, .faq-item, .automation-examples article, .audit-steps li, .nav-contact, .project-dialog')).forEach(function (el) {
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.classList.add('trace');
    });
    [].slice.call(document.querySelectorAll('.service-card')).forEach(function (el, n) { el.style.setProperty('--i', n); });
    [].slice.call(document.querySelectorAll('.reviews, .audit-layout, .pricing-layout, .automation > .wrap, .founder, .faq, .contact')).forEach(function (el) { el.classList.add('lit-section'); });
    // light runs once around each block the first time it arrives
    var lit = [].slice.call(document.querySelectorAll('.lit-section, .price-tile, .faq-item, .automation-examples article, .audit-steps li'));
    if ('IntersectionObserver' in window) {
      var lio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          lio.unobserve(en.target); en.target.setAttribute('data-trace', 'run');
          setTimeout(function () { en.target.removeAttribute('data-trace'); }, 3200);
        });
      }, { threshold: 0.25 });
      lit.forEach(function (el) { lio.observe(el); });
    }
    // hero: first button breathes on load
    var heroBtn = document.querySelector('.scroll-scrub__actions .btn'); if (heroBtn) heroBtn.classList.add('hero-breathe');
    // cursor light
    var light = document.createElement('div'); light.className = 'cursor-light'; light.setAttribute('aria-hidden', 'true'); document.body.appendChild(light);
    if (finePointer) {
      var lraf = 0, lev = null;
      window.addEventListener('pointermove', function (e) {
        lev = e; if (lraf) return;
        lraf = requestAnimationFrame(function () {
          lraf = 0;
          light.style.setProperty('--cx', lev.clientX + 'px'); light.style.setProperty('--cy', lev.clientY + 'px'); light.style.setProperty('--cl', '1');
          var t = lev.target && lev.target.closest ? lev.target.closest('a, button, input, textarea, label, select, summary') : null;
          light.classList.toggle('hot', !!t);
        });
      }, { passive: true });
      document.addEventListener('pointerleave', function () { light.style.setProperty('--cl', '0'); });
    } else {
      light.style.setProperty('--cl', '1');
    }
    // form: send button glows when everything required is filled
    var pf = document.getElementById('project-form');
    if (pf) pf.addEventListener('input', function () { pf.classList.toggle('ready', pf.checkValidity()); });
    // tab title
    var baseTitle = document.title;
    document.addEventListener('visibilitychange', function () { document.title = document.hidden ? 'Come back and pay once \uD83D\uDC10' : baseTitle; });
    var cards = [].slice.call(document.querySelectorAll('.service-card'));
    var stack = document.querySelector('.price-stack');
    var tiles = [].slice.call(document.querySelectorAll('.price-tile'));
    var revealSel = '.problem h2, .section-heading, .service-card, .services-signoff, .reviews > h2, .review-card, .audit-copy, .audit-steps li, .pricing-copy, .automation-intro, .automation-examples article, .engine-intro, .engine-quote, .who-grid > div, .founder-photo, .founder-copy, .faq > h2, .faq-item, .contact > h2, .discovery-copy';
    var reveals = [].slice.call(document.querySelectorAll(revealSel));

    // stagger siblings
    reveals.forEach(function (el) {
      var sibs = [].slice.call(el.parentNode.children).filter(function (c) { return c.matches(revealSel); });
      el.style.setProperty('--i', Math.min(sibs.indexOf(el), 5));
    });

    var vh = window.innerHeight;
    // only hide what is still below the fold, so nothing visible ever flickers
    reveals.forEach(function (el) {
      if (el.getBoundingClientRect().top > vh * 0.92) el.setAttribute('data-reveal', '');
    });
    tiles.forEach(function (t, n) { t.style.setProperty('--i', n); if (t.getBoundingClientRect().top > vh * 0.92) t.setAttribute('data-rise', ''); });
    root.classList.add('depth-on');

    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          io.unobserve(el);
          el.setAttribute('data-reveal', 'in');
          setTimeout(function () { el.setAttribute('data-reveal', 'done'); el.style.removeProperty('--i'); }, 1700);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach(function (el) { if (el.hasAttribute('data-reveal')) io.observe(el); });
      if (stack) {
        var sio = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting) return; sio.disconnect();
          tiles.forEach(function (t) { t.setAttribute('data-rise', 'in'); });
          setTimeout(function () { tiles.forEach(function (t) { t.style.removeProperty('--i'); }); }, 1600);
        }, { threshold: 0.25 });
        sio.observe(stack);
      }
    } else {
      reveals.forEach(function (el) { el.removeAttribute('data-reveal'); });
      tiles.forEach(function (t) { t.removeAttribute('data-rise'); });
    }
    // safety net: never leave content hidden
    setTimeout(function () {
      tiles.forEach(function (t) { if (t.getAttribute('data-rise') === '' && t.getBoundingClientRect().top < window.innerHeight) t.setAttribute('data-rise', 'in'); });
      reveals.forEach(function (el) {
        if (el.getAttribute('data-reveal') === '' && el.getBoundingClientRect().top < window.innerHeight) el.setAttribute('data-reveal', 'in');
      });
    }, 2500);

    // ----- pointer tilt (mouse / trackpad) -----
    if (finePointer) {
      cards.forEach(function (card) {
        var raf = 0, ev = null;
        function apply() {
          raf = 0;
          var r = card.getBoundingClientRect();
          var x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          var px = x * 2 - 1, py = y * 2 - 1;
          card.style.setProperty('--ry', (px * MAX).toFixed(2) + 'deg');
          card.style.setProperty('--rx', (-py * MAX).toFixed(2) + 'deg');
          card.style.setProperty('--px', px.toFixed(3));
          card.style.setProperty('--py', py.toFixed(3));
          card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
          card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
          card.style.setProperty('--lift', '-6px');
        }
        card.addEventListener('pointermove', function (e) {
          ev = e; card.setAttribute('data-tilting', '');
          if (!raf) raf = requestAnimationFrame(apply);
        });
        card.addEventListener('pointerleave', function () {
          if (raf) { cancelAnimationFrame(raf); raf = 0; }
          card.removeAttribute('data-tilting');
          ['--rx', '--ry', '--px', '--py', '--lift'].forEach(function (p) { card.style.removeProperty(p); });
        });
      });
    }

    if (finePointer) {
      var pricing = document.querySelector('.pricing');
      if (pricing && stack) {
        var sraf = 0, sev = null;
        pricing.addEventListener('pointermove', function (e) {
          sev = e; stack.setAttribute('data-tilting', '');
          if (sraf) return;
          sraf = requestAnimationFrame(function () {
            sraf = 0;
            var r = pricing.getBoundingClientRect();
            var px = ((sev.clientX - r.left) / r.width) * 2 - 1, py = ((sev.clientY - r.top) / r.height) * 2 - 1;
            stack.style.setProperty('--sy', (-17 + px * 13).toFixed(2) + 'deg');
            stack.style.setProperty('--sx', (7 - py * 9).toFixed(2) + 'deg');
          });
        });
        pricing.addEventListener('pointerleave', function () {
          stack.removeAttribute('data-tilting'); stack.style.removeProperty('--sx'); stack.style.removeProperty('--sy');
        });
      }
    }

    if (finePointer) {
      var braf = 0, bev = null;
      window.addEventListener('pointermove', function (e) {
        bev = e; if (braf) return;
        braf = requestAnimationFrame(function () {
          braf = 0;
          root.style.setProperty('--mx', ((bev.clientX / window.innerWidth) * 2 - 1).toFixed(3));
          root.style.setProperty('--my', ((bev.clientY / window.innerHeight) * 2 - 1).toFixed(3));
        });
      }, { passive: true });
    }

    // ----- scroll-driven depth: drift layers everywhere, card tilt on touch screens -----
    var drifters = [].slice.call(document.querySelectorAll('.service-card .service-diagram, .approach-goat img, .founder-photo img'));
    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var h = window.innerHeight, mid = h / 2;
        if (!finePointer) light.style.setProperty('--cy', (45 + Math.sin(window.scrollY / 900) * 20).toFixed(1) + '%');
        if (!finePointer && stack) {
          var sr = stack.getBoundingClientRect();
          if (sr.bottom > 0 && sr.top < h) {
            var st = Math.max(-0.5, Math.min(0.5, ((sr.top + sr.height / 2) - mid) / h));
            stack.style.setProperty('--sy', (-9 + st * 16).toFixed(2) + 'deg');
            stack.style.setProperty('--sx', (5 + st * 12).toFixed(2) + 'deg');
          }
        }
        drifters.forEach(function (el) {
          var host = el.closest('.service-card, .approach-goat, .founder-photo') || el;
          var r = host.getBoundingClientRect();
          if (r.bottom < -100 || r.top > h + 100) return;
          var t = ((r.top + r.height / 2) - mid) / h; // -0.5 .. 0.5 while on screen
          var amt = el.closest('.founder-photo') ? 26 : 34;
          el.style.setProperty('--drift', (t * -amt).toFixed(1) + 'px');
          if (el.closest('.founder-photo')) el.style.setProperty('--drift-scale', '1.08');
        });
        if (!finePointer) {
          cards.forEach(function (card) {
            var r = card.getBoundingClientRect();
            if (r.bottom < 0 || r.top > h) return;
            var t = ((r.top + r.height / 2) - mid) / h;
            t = Math.max(-0.5, Math.min(0.5, t));
            card.style.setProperty('--rx', (t * 9).toFixed(2) + 'deg');
            card.style.setProperty('--py', (t * 1.6).toFixed(3));
          });
        }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }

  // wait until the page's own script has finished taking over the markup
  function boot() { setTimeout(start, 350); }
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
