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
  var S = window.SITE, real = JSON.parse(JSON.stringify(S)), root = document.getElementById('root'), blank = root.innerHTML, page = '', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The form's own address, answered here instead of by a server. The message goes to the sample inbox around this frame.
  var net = window.fetch; window.fetch = function (u, o) { if (u !== S.inquiry.endpoint) return net.apply(window, arguments); var b = { ready: true }; if (o && o.method === 'POST') { var m = JSON.parse(o.body); delete m.elapsed; delete m.check; delete m.website; tell('lead', m); b = { sent: true }; } return Promise.resolve(new Response(JSON.stringify(b), { headers: { 'Content-Type': 'application/json' } })); };
  var F = [['', 0], ['napkin', 8], ['blueprints', 23], ['rendering', 36], ['land', 45], ['ground', 62], ['framing', 95], ['exploded', 112], ['kitchen', 146], ['finished', 162]], shown = [];
  window.FILM.scenes = window.FILM.scenes.filter(function (s) { return F.some(function (f) { return f[0] === s.id; }); });
  function film() { var H = document.getElementById('journey-film'); if (!H) return; var st = document.getElementById('stage'), k = Math.max(0, Math.min(1, -H.getBoundingClientRect().top / Math.max(1, H.offsetHeight - st.offsetHeight))) * (F.length - 1), i = Math.min(F.length - 1, Math.floor(k)), t = Math.max(0, Math.min(1, (k - i - .62) / .38)); if (still) { i = Math.round(k); t = 0; }
    shown.forEach(function (im, n) { im.style.opacity = n === i ? 1 : n === i + 1 ? t : 0; im.style.zIndex = n === i + 1 ? 1 : 0; });
    var n = t > .5 ? i + 1 : i; st.style.setProperty('--open', n ? 0 : 1); st.style.setProperty('--cap', n ? 1 : 0); document.getElementById('c0').style.opacity = n ? 0 : 1; document.getElementById('c0').style.visibility = n ? 'hidden' : 'visible';
    F.forEach(function (f, j) { var c = j && document.getElementById('c' + j); if (c) { c.style.opacity = j === n ? 1 : 0; c.style.visibility = j === n ? 'visible' : 'hidden'; } }); }
  function draw() {
    var y = scrollY, keep = {}; [].forEach.call(document.querySelectorAll('#form [name]'), function (e) { keep[e.name] = e.value; });
    root.innerHTML = blank; for (var k in S.colors) document.documentElement.style.setProperty('--' + k, S.colors[k]); for (k in S.fonts) document.documentElement.style.setProperty('--' + k, S.fonts[k]);
    var s = document.createElement('script'); s.textContent = page; document.body.append(s); s.remove();
    var tall = innerWidth <= 900 && innerWidth < innerHeight, box = document.getElementById('stills'); box.innerHTML = F.map(function (f) { return '<img alt="" decoding="async" src="../chj/' + (tall ? 's/' : 'l/') + ('00' + f[1]).slice(-3) + '.webp">'; }).join(''); shown = [].slice.call(box.children);
    [].forEach.call(document.querySelectorAll('#form [name]'), function (e) { if (keep[e.name]) e.value = keep[e.name]; });
    scrollTo({ top: y, behavior: 'instant' }); film();
  }
  // Settings from the panel beside this frame are written into the same config the builder's site reads, and the page is drawn again from it.
  var letters = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  window.demoSet = function (o) {
    if (o.name != null) { if (o.name.trim()) { var w = Math.max(320, o.name.trim().length * 46); S.name = o.name.trim(); S.logo = { src: 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' 110" width="' + w + '" height="110"><text x="4" y="76" textLength="' + (w - 8) + '" font-family="Georgia,serif" font-size="66" fill="' + S.colors.champagne + '">' + letters(S.name) + '</text></svg>'), width: w, height: 110, alt: S.name }; } else { S.name = real.name; S.logo = real.logo; } S.copyright = '© 2026 ' + S.name; }
    if (o.headline != null) S.hero.headline = o.headline; if (o.caption != null) S.hero.captions.finished = o.caption; if (o.action != null) S.action = o.action || real.action;
    if (o.color) { S.colors.gold = o.color[0]; S.colors.champagne = o.color[1]; } if (o.show) for (var k in o.show) S.show[k] = o.show[k]; if (o.steps != null) S.process.title = o.steps;
    draw(); };
  window.demoScene = function (id) { var H = document.getElementById('journey-film'), n = F.map(function (f) { return f[0]; }).indexOf(id); if (n >= 0) scrollTo({ top: H.offsetTop + (H.offsetHeight - innerHeight) * (n + .25) / (F.length - 1), behavior: 'instant' }); };
  addEventListener('scroll', film, { passive: true }); addEventListener('resize', film);
  demoActs.film = async function (T) { scrollTo(0, 0); await T.wait(500); var H = document.getElementById('journey-film'); await T.scroll(H.offsetHeight - innerHeight, 11000); };
  demoActs.kitchen = async function (T) { document.getElementById('compare').scrollIntoView(); await T.wait(700); var s = document.getElementById('slide'); await T.slide(s, 88); await T.slide(s, 12); await T.slide(s, 50); };
  demoActs.inquire = async function (T) { var f = document.getElementById('form'), v = { name: 'Dana (demo)', email: 'dana@example.com', phone: '307 555 0174', location: 'Above the lake, if we can', land: 'Looking now', timeframe: 'Within a year', dream: 'Coffee on the deck with the mountains. A kitchen big enough for everybody at Thanksgiving.' }; document.getElementById('start').scrollIntoView(); await T.wait(400); for (var k in v) await T.type(f.elements[k], v[k]); await T.tap(f.querySelector('button[type=submit]')); await T.wait(500); };
  fetch('page.js').then(function (r) { return r.text(); }).then(function (t) { page = t; draw(); window.demoReady = true; tell('ready'); });
})();
