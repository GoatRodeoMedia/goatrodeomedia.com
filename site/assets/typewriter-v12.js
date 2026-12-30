/* GRM hero typewriter. Re-queries the node each tick so React hydration can't strand it. */
(function () {
  var words = ['business owners', 'ranchers & ag operators', 'real estate brokers', 'attorneys', 'contractors', 'CEOs', 'entrepreneurs'];
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var w = 0, c = words[0].length, deleting = true, hold = 1800;
  function el() { return document.querySelector('.hero-sub .typewriter'); }
  function tick() {
    var node = el(), word = words[w], delay = deleting ? 45 : 85;
    if (node) {
      if (deleting) { c--; if (c <= 0) { c = 0; deleting = false; w = (w + 1) % words.length; delay = 350; } }
      else { c++; if (c >= words[w].length) { c = words[w].length; deleting = true; delay = hold; } }
      node.textContent = words[deleting && c === 0 ? w : w].slice(0, c) || '\u200B';
    }
    setTimeout(tick, delay);
  }
  function start() { setTimeout(tick, 2200); }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
