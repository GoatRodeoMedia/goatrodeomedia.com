/* Phones: draw the hero animation from still frames on a canvas, driven by scroll.
   No video decoding, no autoplay rules, works with Low Power Mode and Reduce Motion. */
(function () {
  var mobile = window.matchMedia('(hover: none) and (pointer: coarse)').matches || window.matchMedia('(max-width: 860px)').matches;
  if (!mobile) return;
  var N = 75, base = window.__GRM_FRAMES || null;
  function src(i) { var n = ('00' + (i + 1)).slice(-3); return base ? base[i] : '/assets/world/frames/f' + n + '.jpg'; }
  // keep the library from fetching the phone video at all
  if (window.fetch) {
    var f = window.fetch;
    window.fetch = function (u) { var s = typeof u === 'string' ? u : (u && u.url) || ''; if (s.indexOf('scene-01') !== -1 && s.indexOf('.mp4') !== -1 || s.indexOf('data:video') === 0) return Promise.reject(new Error('frames')); return f.apply(this, arguments); };
  }
  var imgs = new Array(N), cur = -1, canvas, ctx, layer, band;
  function load(i) { if (imgs[i]) return imgs[i]; var im = new Image(); im.decoding = 'async'; im.src = src(i); im.onload = function () { if (i === want()) draw(true); }; imgs[i] = im; return im; }
  function progress() {
    var j = document.querySelector('.grm-journey'), p = j ? parseFloat(getComputedStyle(j).getPropertyValue('--ss-progress')) : NaN;
    if (isNaN(p) || !band) { var h = band ? band.offsetHeight : window.innerHeight * 3.9; p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, h - window.innerHeight)))*0.74; }
    return p;
  }
  function want() { return Math.min(N - 1, Math.max(0, Math.round(progress() / 0.46 * (N - 1)))); }
  function size() { var r = layer.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(r.width * d); canvas.height = Math.round(r.height * d); cur = -1; draw(true); }
  function draw(force) {
    var i = want(); if (!force && i === cur) return;
    var im = load(i); if (!im.complete || !im.naturalWidth) { for (var k = i - 1; k >= 0; k--) if (imgs[k] && imgs[k].complete && imgs[k].naturalWidth) { im = imgs[k]; break; } if (!im.naturalWidth) return; } else cur = i;
    var cw = canvas.width, ch = canvas.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    layer.setAttribute('data-video-painted', 'true');
  }
  function mount() {
    layer = document.querySelector('.scroll-scrub__layer--scene'); band = document.getElementById('built-to-finish');
    if (!layer) return setTimeout(mount, 150);
    if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'grm-hero-frames'; canvas.setAttribute('aria-hidden', 'true'); ctx = canvas.getContext('2d'); }
    if (!canvas.isConnected) layer.appendChild(canvas);
    layer.style.opacity = '1';
    load(0); size();
    for (var i = 1; i < N; i++) (function (i) { setTimeout(function () { load(i); }, 40 * i); })(i);
  }
  var ticking = false;
  function onScroll() { if (ticking) return; ticking = true; requestAnimationFrame(function () { ticking = false; if (canvas && !canvas.isConnected) mount(); if (canvas) draw(false); }); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { if (canvas) size(); });
  setInterval(function () { if (canvas && !canvas.isConnected) mount(); }, 700);
  var go = function () { setTimeout(mount, 300); };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();
