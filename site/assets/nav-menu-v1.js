/* Mobile menu (v1): open/close for .nav-toggle + #site-menu.
   Delegated listeners, so it keeps working even if React re-renders the header. */
(function () {
  var html = document.documentElement;
  var mq = window.matchMedia('(max-width: 760px)');

  function btn() { return document.querySelector('.site-nav .nav-toggle'); }
  function isOpen() { return html.classList.contains('nav-open'); }

  function set(open, focusToggle) {
    if (open && !mq.matches) open = false;
    html.classList.toggle('nav-open', open);
    var b = btn();
    if (!b) return;
    b.setAttribute('aria-expanded', open ? 'true' : 'false');
    b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (focusToggle) b.focus();
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    if (t.closest('.site-nav .nav-toggle')) { set(!isOpen()); return; }
    // any header link closes the menu first, so the page can scroll to the section
    if (isOpen() && t.closest('.site-nav a')) set(false);
  });

  document.addEventListener('keydown', function (e) {
    if (!isOpen()) return;
    if (e.key === 'Escape') { set(false, true); return; }
    if (e.key !== 'Tab') return;
    // keep keyboard focus inside the open menu
    var items = [].slice.call(document.querySelectorAll('.site-nav .brand, .site-nav .nav-toggle, #site-menu a'));
    if (!items.length) return;
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // rotating / widening past the phone breakpoint never leaves the page locked
  var onChange = function (e) { if (!e.matches && isOpen()) set(false); };
  if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);

  // coming back with the browser Back button always shows a closed menu
  window.addEventListener('pageshow', function () { if (isOpen()) set(false); });
})();
