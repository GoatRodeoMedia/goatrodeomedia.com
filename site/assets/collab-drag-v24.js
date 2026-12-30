/* GRM collaborations: script-driven drift so the strip can pause on hover and be dragged or swiped.
   Replaces the CSS drift animation only when this script runs; logos, order, styling and 3D effects are untouched.
   A drag never opens a video: only a clean click/tap reaches collab-video-v23.js. */
(function () {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return; // static grid stays as is

  function start() {
    var marquee = document.querySelector('.client-banner--3d .client-marquee');
    var track = marquee && marquee.querySelector('.client-track');
    if (!marquee || !track) return;

    var DRAG_THRESHOLD = 6;      // px of movement before a press becomes a drag
    var TOUCH_RESUME_MS = 1500;  // after a touch, wait before drifting again
    var loop = 0, speed = 0, offset = 0, last = 0, raf = 0, visible = true;
    var hovering = false, focused = false, holdUntil = 0;
    var press = null, dragging = false, suppressClick = false;

    // Pick up exactly where the CSS animation currently is, so there is no jump.
    var m = getComputedStyle(track).transform;
    if (m && m !== 'none') { var parts = m.match(/matrix(3d)?\(([^)]+)\)/); if (parts) { var v = parts[2].split(','); offset = -parseFloat(v[parts[1] ? 12 : 4]) || 0; } }
    marquee.classList.add('is-driven');

    function measure() {
      loop = track.scrollWidth / 2; // two identical groups; one group = one lap
      var dur = parseFloat(getComputedStyle(track).getPropertyValue('--client-duration')) || 35;
      speed = loop / dur;
      wrap();
    }
    function wrap() { if (loop > 0) { offset %= loop; if (offset < 0) offset += loop; } }
    function paint() { track.style.transform = 'translate3d(' + (-offset).toFixed(2) + 'px,0,0)'; }
    function paused() {
      return dragging || hovering || focused || marquee.getAttribute('data-paused') === 'true' || performance.now() < holdUntil;
    }
    function frame(now) {
      raf = 0;
      var dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      if (!paused()) { offset += speed * dt; wrap(); }
      paint();
      if (visible && !document.hidden) raf = requestAnimationFrame(frame); else last = 0;
    }
    function kick() { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

    // Hover pause (mouse/pen only; touch has no hover).
    marquee.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') hovering = true; });
    marquee.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'touch') hovering = false; });

    // Drag / swipe.
    marquee.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, offset: offset, type: e.pointerType };
      dragging = false;
      if (e.pointerType === 'touch') holdUntil = Infinity; // hold still while a finger is down
    });
    marquee.addEventListener('pointermove', function (e) {
      if (!press || e.pointerId !== press.id) return;
      var dx = e.clientX - press.x;
      if (!dragging) {
        if (Math.abs(dx) < DRAG_THRESHOLD) return;
        if (press.type === 'touch' && Math.abs(e.clientY - press.y) > Math.abs(dx)) { endPress(); return; } // vertical: let the page scroll
        dragging = true;
        marquee.classList.add('is-dragging');
        try { marquee.setPointerCapture(e.pointerId); } catch (_) {}
      }
      offset = press.offset - dx;
      wrap();
      paint();
    });
    function endPress(e) {
      if (!press || (e && e.pointerId !== press.id)) return;
      if (dragging) {
        suppressClick = true;
        setTimeout(function () { suppressClick = false; }, 0); // only swallow the click that ends this drag
        marquee.classList.remove('is-dragging');
        try { marquee.releasePointerCapture(press.id); } catch (_) {}
      }
      if (press.type === 'touch') holdUntil = performance.now() + TOUCH_RESUME_MS;
      press = null;
      dragging = false;
    }
    marquee.addEventListener('pointerup', endPress);
    marquee.addEventListener('pointercancel', endPress);
    marquee.addEventListener('lostpointercapture', function (e) { if (dragging && e.target === marquee) endPress(e); }); // ignore the logo's implicit touch capture handing over to the strip

    // A drag that ends over a logo must not open its video.
    marquee.addEventListener('click', function (e) {
      if (suppressClick) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
    }, true);
    marquee.addEventListener('dragstart', function (e) { e.preventDefault(); }); // no ghost-image dragging of logos

    // Keyboard: pause while a logo has focus and keep the focused logo on screen.
    var keyboardNav = false;
    document.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key.indexOf('Arrow') === 0) keyboardNav = true; }, true);
    document.addEventListener('pointerdown', function () { keyboardNav = false; }, true);
    marquee.addEventListener('focusin', function (e) {
      if (!keyboardNav) return;
      focused = true;
      marquee.scrollLeft = 0; // undo the browser's own scroll-into-view inside the clipped strip
      var card = e.target.closest && e.target.closest('.client-logo');
      if (!card) return;
      var r = card.getBoundingClientRect(), b = marquee.getBoundingClientRect();
      // Shift without wrapping: wrapping would swap in the duplicate copy and leave the focused logo off screen.
      if (r.left < b.left + 24 || r.right > b.right - 24) { offset = Math.max(0, Math.min(loop, offset + (r.left + r.width / 2) - (b.left + b.width / 2))); paint(); }
    });
    marquee.addEventListener('focusout', function () { setTimeout(function () { focused = marquee.contains(document.activeElement); }, 0); });

    // Only run while the strip is on screen and the tab is visible.
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) kick(); }, { rootMargin: '200px' }).observe(marquee);
    }
    document.addEventListener('visibilitychange', kick);
    window.addEventListener('resize', measure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    measure();
    paint();
    kick();
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
