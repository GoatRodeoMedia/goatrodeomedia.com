/* GRM collaborations: coverflow depth. Cards turn and recede as they cross the stage. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function start() {
    var marquee = document.querySelector('.client-banner--3d .client-marquee');
    if (!marquee) return;
    var cards = [].slice.call(marquee.querySelectorAll('.client-logo'));
    var visible = false, raf = 0;
    function frame() {
      raf = 0; if (!visible) return;
      var vw = window.innerWidth, half = vw / 2, deep = vw < 760 ? 0.7 : 1;
      for (var i = 0; i < cards.length; i++) {
        var r = cards[i].getBoundingClientRect();
        if (r.right < -200 || r.left > vw + 200) continue;
        var d = Math.max(-1.3, Math.min(1.3, (r.left + r.width / 2 - half) / half)), a = Math.abs(d), s = cards[i].style;
        s.setProperty('--cf-ry', (-d * 40 * deep).toFixed(2) + 'deg');
        s.setProperty('--cf-z', ((1 - a) * 90 - 50).toFixed(1) + 'px');
        s.setProperty('--cf-shade', Math.min(0.6, a * 0.5).toFixed(3));
        s.setProperty('--cf-sheen', (50 - d * 55).toFixed(1) + '%');
      }
      raf = requestAnimationFrame(frame);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      }, { rootMargin: '100px' }).observe(marquee);
    } else { visible = true; frame(); }
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
