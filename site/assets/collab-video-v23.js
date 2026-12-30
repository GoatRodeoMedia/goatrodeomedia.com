/* GRM collaborations: each logo opens its video in a modal. The video is only fetched when its modal opens. */
(function () {
  var RATIO = {
    '/assets/collabs/red-tree.mp4': 1,
    '/assets/collabs/coastal-vine-v28.mp4': 16 / 9, '/assets/collabs/liquidsky.mp4': 16 / 9,
    '/assets/collabs/noname.mp4': 16 / 9, '/assets/collabs/trim-concepts.mp4': 16 / 9,
    '/assets/collabs/velocity-v28.mp4': 16 / 9, '/assets/collabs/wyarno.mp4': 16 / 9,
    '/assets/collabs/crewfirst-v51.mp4': 1774 / 888,
    '/assets/collabs/custom-home-journey-v56.mp4': 16 / 9
  };
  var dlg, video, title, opener = null;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'collab-dialog';
    dlg.setAttribute('aria-labelledby', 'collab-dialog-title');
    dlg.innerHTML =
      '<div class="collab-dialog__bar"><h2 id="collab-dialog-title" class="collab-dialog__title"></h2>' +
      '<button type="button" class="collab-dialog__close" aria-label="Close video">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button></div>' +
      '<video class="collab-dialog__video" controls playsinline preload="none"></video>';
    document.body.appendChild(dlg);
    video = dlg.querySelector('video');
    title = dlg.querySelector('.collab-dialog__title');

    dlg.querySelector('.collab-dialog__close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) {
      if (e.target !== dlg) return; // clicks inside the panel land on its children
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
    video.addEventListener('loadedmetadata', function () {
      if (video.videoWidth && video.videoHeight) setRatio(video.videoWidth / video.videoHeight);
    });
    dlg.addEventListener('close', function () {
      // Stop picture, sound, and any further downloading.
      video.pause();
      video.removeAttribute('src');
      video.load();
      var m = document.querySelector('.client-banner--3d .client-marquee');
      if (m) m.removeAttribute('data-paused');
      document.documentElement.classList.remove('collab-modal-open');
      if (opener && opener.isConnected && opener.focus) opener.focus({ preventScroll: true });
      opener = null;
    });
  }

  function setRatio(r) { dlg.style.setProperty('--collab-ratio', String(r)); }

  function open(btn) {
    var src = btn.getAttribute('data-collab-video');
    if (!src) return;
    if (!dlg) build();
    if (typeof dlg.showModal !== 'function') { window.location.href = src; return; }
    opener = btn;
    title.textContent = btn.getAttribute('data-collab-title') || 'Collaboration';
    setRatio(RATIO[src] || 16 / 9);
    var m = document.querySelector('.client-banner--3d .client-marquee');
    if (m) m.setAttribute('data-paused', 'true');
    document.documentElement.classList.add('collab-modal-open');
    video.src = src;
    dlg.showModal();
    dlg.querySelector('.collab-dialog__close').focus({ preventScroll: true });
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* autoplay refused: controls are there */ });
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.client-play[data-collab-video]');
    if (!btn) return;
    e.preventDefault();
    open(btn);
  });
})();
