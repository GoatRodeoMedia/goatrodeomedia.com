/* /portfolio (v1). Video slots show a poster with a play button; the video file is only
   requested on click, then plays with sound. Only one video plays at a time.
   Filled video slot markup:
   <button class="pf-play" type="button" data-src="/assets/portfolio/x.mp4" aria-label="Play …">
     <img src="/assets/portfolio/x-poster.jpg" alt="" width="…" height="…" loading="lazy">
     <span class="pf-play-icon" aria-hidden="true"></span>
   </button> */
(function () {
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = String(new Date().getFullYear());

  function pauseOthers(except) {
    [].forEach.call(document.querySelectorAll('.pf-slot video'), function (v) { if (v !== except) v.pause(); });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.pf-play[data-src]');
    if (!btn) return;
    var slot = btn.parentNode;
    var v = document.createElement('video');
    v.controls = true;
    v.playsInline = true;
    v.setAttribute('playsinline', '');
    var img = btn.querySelector('img');
    if (img) { v.poster = img.currentSrc || img.src; v.width = img.width; v.height = img.height; }
    v.setAttribute('aria-label', btn.getAttribute('aria-label') || 'Video');
    // phones get the lighter 720p file when one exists (data-src-phone); desktop keeps the original
    var phone = btn.getAttribute('data-src-phone');
    v.src = (phone && window.matchMedia('(max-width: 760px)').matches) ? phone : btn.getAttribute('data-src');
    v.addEventListener('play', function () { pauseOthers(v); });
    btn.hidden = true;
    slot.appendChild(v);
    v.focus({ preventScroll: true });
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* refused: the controls are there */ });
  });
})();
