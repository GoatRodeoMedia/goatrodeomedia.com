// Shared by both website demonstrations: stay inside the frame, talk to the page around it, and work the page the way a finger would.
(function () {
  history.scrollRestoration = 'manual';
  var bus = null; try { bus = parent !== window && parent.__stage || null; } catch (e) {}
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches, run = 0, dot = null;
  window.tell = function (kind, data) { if (bus) bus(kind, data || {}, window); };
  Element.prototype.scrollIntoView = function (o) { var n = document.querySelector('nav'), y = this.getBoundingClientRect().top + scrollY - (n ? n.offsetHeight : 0); window.scrollTo({ top: Math.max(0, y), behavior: o && o.behavior || 'auto' }); };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a'); if (!a) return; e.preventDefault(); var h = a.getAttribute('href') || '', t = h.length > 1 && h[0] === '#' && document.getElementById(h.slice(1)); if (t) t.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); else tell('outside'); }, false);
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function stop() { run++; if (dot) dot.remove(); dot = null; }
  addEventListener('pointerdown', function (e) { if (e.isTrusted) stop(); }, true);
  addEventListener('wheel', function (e) { if (e.isTrusted) stop(); }, { capture: true, passive: true });
  function Tools(me) {
    var T = { wait: async function (ms) { await wait(ms); T.ok(); }, ok: function () { if (me !== run) throw new Error('stopped'); } };
    T.scroll = async function (y, ms) { y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)); if (still) { scrollTo(0, y); return T.wait(200); } var a = scrollY, t = performance.now(); ms = ms || 900; for (;;) { T.ok(); var k = Math.min(1, (performance.now() - t) / ms); scrollTo({ top: a + (y - a) * (ms > 2500 ? k : k * k * (3 - 2 * k)), behavior: 'instant' }); if (k === 1) break; await new Promise(function (r) { setTimeout(r, 16); }); } };
    T.reach = async function (e) { var r = e.getBoundingClientRect(); if (r.top < 110 || r.bottom > innerHeight - 90) await T.scroll(scrollY + r.top + r.height / 2 - innerHeight * .5, 700);
      if (!dot) { dot = document.createElement('i'); dot.style.cssText = 'position:fixed;z-index:99;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;background:#fff9;border:2px solid #111;box-shadow:0 0 0 2px #fff,0 6px 18px #0009;pointer-events:none;transition:translate .4s cubic-bezier(.3,.7,.2,1),scale .12s'; dot.style.translate = innerWidth / 2 + 'px ' + innerHeight * .8 + 'px'; document.body.append(dot); dot.getBoundingClientRect(); }
      var b = e.getBoundingClientRect(); dot.style.translate = b.left + Math.min(b.width / 2, 120) + 'px ' + (b.top + b.height / 2) + 'px'; await T.wait(still ? 50 : 430); };
    T.tap = async function (e) { await T.reach(e); dot.style.scale = '.7'; await T.wait(120); e.click(); dot.style.scale = '1'; await T.wait(220); };
    T.type = async function (e, v) { await T.reach(e); if (e.tagName === 'SELECT' || e.type === 'date' || still) e.value = v; else for (var i = 1; i <= v.length; i++) { e.value = v.slice(0, i); e.dispatchEvent(new Event('input', { bubbles: true })); await T.wait(v.length > 40 ? 14 : 32); } e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); await T.wait(130); };
    T.slide = async function (e, v) { await T.reach(e); var a = +e.value; for (var i = 1; i <= 26; i++) { e.value = a + (v - a) * i / 26; e.dispatchEvent(new Event('input', { bubbles: true })); await T.wait(still ? 1 : 26); } };
    return T;
  }
  var acts = window.demoActs = {};
  window.__demo = { stop: stop, go: function (id) { stop(); var e = document.getElementById(id); if (id === 'top') scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); else if (e) e.scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); return !!e; },
    auto: async function (n) { stop(); var me = run; try { await acts[n](Tools(me)); return true; } catch (e) { if (e.message !== 'stopped') console.warn('demo', n, e.message); return false; } finally { if (me === run) stop(); } } };
})();
(function () {
  var $ = function (i) { return document.getElementById(i); };
  addEventListener('DOMContentLoaded', function () { setTimeout(function () {
    // report what the real page is showing: how many crews are ready, what the calculator says, what the form was given
    var crews = function () { var b = [].slice.call(document.querySelectorAll('#subs button')); tell('crews', { ready: b.filter(function (x) { return x.querySelector('.st.d'); }).length, total: b.length, names: b.filter(function (x) { return x.querySelector('.st.d'); }).map(function (x) { return x.firstElementChild.textContent; }) }); };
    new MutationObserver(crews).observe($('subs'), { childList: true, subtree: true }); crews();
    var sum = function () { var v = {}; ['wk', 'rt', 'hr', 'dy'].forEach(function (i) { v[i] = +$(i).value; }); v.sum = v.wk * v.rt * v.hr * v.dy; tell('sum', v); }; $('sl').addEventListener('input', sum); sum();
    $('f').addEventListener('submit', function () { tell('lead', { want: $('w-help').checked ? 'Get my crew cleared' : 'Request a demo', name: $('nm').value, company: $('co').value, contact: $('ct').value, start: $('sd').value, note: $('rq').value }); });
    window.demoReady = true; tell('ready');
  }, 0); });
  window.demoSet = function (o) { for (var k in o) if ($(k)) { $(k).value = o[k]; $(k).dispatchEvent(new Event('input', { bubbles: true })); } if (o.door) { $('w-' + o.door).checked = true; $('w-' + o.door).dispatchEvent(new Event('change', { bubbles: true })); } };
  demoActs.film = async function (T) { scrollTo(0, 0); await T.wait(500); await T.scroll($('story').offsetHeight - innerHeight, 11000); };
  demoActs.price = async function (T) { $('cost').scrollIntoView(); await T.wait(500); await T.slide($('wk'), 55); await T.slide($('dy'), 7); };
  demoActs.clear = async function (T) { $('app').scrollIntoView(); await T.wait(400); for (var n = 0; n < 5; n++) { var b = $('subs').children[n]; if (b.querySelector('.st.d')) continue; await T.tap(b); for (var x; (x = $('det').querySelector('li button'));) await T.tap(x); } };
  demoActs.inquire = async function (T) { $('start').scrollIntoView(); await T.wait(400); await T.type($('nm'), 'Lee (demo)'); await T.type($('co'), 'Demo Steel'); await T.type($('ct'), '307 555 0131'); await T.type($('sd'), new Date(Date.now() + 12 * 864e5).toISOString().slice(0, 10)); await T.type($('rq'), 'Two guys with expired fall cards. We start in twelve days.'); await T.tap($('go2')); await T.wait(400); };
})();
