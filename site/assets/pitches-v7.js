/* Portfolio pitches (v4). Three rows of preview cards on /portfolio. A card opens its part of the pitch in a panel above the page, the way the logo ribbon opens its films. The page underneath never moves.
   Each one runs the project's real screens in frames (assets/decks/*-demo) on sample data that lives in this tab. Nothing in here talks to a server.
   The only real form is the existing project form (form-v9.js), opened by the pitch buttons. */
(function () {
  'use strict';
  var decks = [].slice.call(document.querySelectorAll('article.dk'));
  if (!decks.length) return;
  var A = '/assets/decks/', root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saver = !!(navigator.connection && navigator.connection.saveData);
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (x, a, b) { return Math.min(b == null ? 1 : b, Math.max(a || 0, x)); };
  var ease = function (t) { return t * t * (3 - 2 * t); }, mix = function (a, b, t) { return a + (b - a) * t; };
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); }, usd2 = function (n) { return '$' + n.toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pad = function (n) { return ('00' + n).slice(-3); };
  // Rewrites a panel but keeps the keyboard focus and the scroll position of anything marked data-keep.
  function paint(el, html) {
    var a = document.activeElement, k = a && el.contains(a) && a.getAttribute('data-k'), sel = k && a.type === 'text' ? a.selectionStart : null, was = el.contains(a);
    var tops = {}; $$('[data-keep]', el).forEach(function (n) { tops[n.getAttribute('data-keep')] = [n.scrollTop, n.scrollLeft]; });
    el.innerHTML = html;
    $$('[data-keep]', el).forEach(function (n) { var t = tops[n.getAttribute('data-keep')]; if (t) { n.scrollTop = t[0]; n.scrollLeft = t[1]; } });
    if (was) { var n = (k && el.querySelector('[data-k="' + k + '"]')) || $('[data-first]', el) || $('button:not([disabled])', el); if (n) { n.focus({ preventScroll: true }); if (sel != null && n.setSelectionRange) n.setSelectionRange(sel, sel); } }
  }

  /* ---------- pictures driven by scroll ---------- */
  function fit(cv) { var d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; return true; } return false; }
  function cover(g, im, W, H, fx, fy) { var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, s = Math.max(W / w, H / h); g.drawImage(im, (W - w * s) * (fx == null ? .5 : fx), (H - h * s) * (fy == null ? .5 : fy), w * s, h * s); }
  // One film as numbered stills. Loads a thin pass of the whole film first, then fills in, so any moment can be shown early.
  function Film(cv, list, url, steps, onpic) {
    var g = cv.getContext('2d'), im = [], q = [], seen = {}, last = -1, self = this;
    steps.forEach(function (st) { for (var i = 0; i < list.length; i += st) if (!seen[i]) { seen[i] = 1; q.push(i); } });
    if (!seen[list.length - 1]) q.splice(Math.min(q.length, 12), 0, list.length - 1);
    var started = false;
    function next() { if (!q.length) return; var i = q.shift(), p = new Image(); p.decoding = 'async'; p.onload = function () { im[i] = p; last = -1; if (onpic) onpic(); next(); }; p.onerror = next; p.src = url(list[i]); }
    this.load = function () { if (started) return; started = true; for (var n = 0; n < 6; n++) next(); };
    // Just the opening picture, for a reader who has not started scrolling yet.
    this.peek = function () { if (started || im[0]) return; var p = new Image(); p.onload = function () { if (!im[0]) im[0] = p; last = -1; if (onpic) onpic(); wake(); }; p.src = url(list[0]); };
    this.count = function () { return im.filter(Boolean).length; };
    this.draw = function (x) {
      var sized = fit(cv); x = clamp(x, 0, list.length - 1); if (!sized && Math.abs(x - last) < .004) return; 
      var a = Math.floor(x), b = Math.ceil(x); if (a === b) b = a + 1;
      while (a >= 0 && !im[a]) a--; while (b < list.length && !im[b]) b++;
      if (a < 0 && b >= list.length) return; if (a < 0) a = b; if (b >= list.length) b = a;
      last = x; self.at = a; var W = cv.width, H = cv.height, t = b > a ? (x - a) / (b - a) : 0; g.globalAlpha = 1; cover(g, im[a], W, H);
      if (t > .02 && b > a) { g.globalAlpha = t; cover(g, im[b], W, H); g.globalAlpha = 1; }
    };
  }

  /* CrewFirst: the building film from the CrewFirst site, driven by this deck's scroll. */
  function CrewFilm(cv) {
    var g = cv.getContext('2d', { alpha: false }), pic = {}, part = {}, soft = document.createElement('canvas'), sg = soft.getContext('2d'), W, H, dpr, phone, last = -1;
    var cl = clamp, seg = function (p, a, b) { return cl((p - a) / (b - a)); };
    var F = [[1, -1, -1, '', .44], [2, 1.3, 1.8, 'x', .62], [3, 2.6, 3, 'x', .5], [4, 3.5, 3.9, 'x', .68], [5, 4.2, 4.6, 'x', .68], [6, 4.8, 5.2, 'x', .68], [7, 5.4, 5.8, 'x', .68], [8, 5.95, 6.7, 'y', .68], [11, 10.3, 10.7, '', .68], [12, 10.9, 11.4, 'x', .68]];
    var OUT = [6.75, 8.1], AX = [2.01, .73], B = [-.154, .696];
    var Q = [['panels', [.24219, .6412, .38854, .10185], AX, .17, 8.9, 9.5], ['glass2', [.24219, .52315, .38854, .1287], AX, .13, 9, 9.65, .008], ['glass3', [.24219, .41713, .38854, .18194], AX, .1, 9.12, 9.8, .02], ['glass4', [.24219, .31296, .38854, .23426], AX, .07, 9.24, 9.95, .032], ['glass5', [.24219, .21296, .38854, .28426], AX, .04, 9.36, 10.1, .044], ['end', [.6224, .21111, .09688, .5338], B, .075, 9.1, 9.8], ['roof', [.22474, .05278, .67604, .32731], 0, 0, 9.6, 10.25], ['tower', [.71536, .15, .08828, .59398], B, .185, 9.2, 10]];
    var get = function (u, box, k) { return new Promise(function (r) { var m = new Image(); m.decoding = 'async'; m.onload = function () { box[k] = m; last = -1; r(); }; m.onerror = r; m.src = u; }); };
    var started = false;
    this.load = function () { if (started) return; started = true; var z = innerWidth * Math.min(devicePixelRatio || 1, 2) > 1400 ? 'l' : 's', nm = function (n) { return A + 'crew/' + ('0' + n).slice(-2) + '-' + z + '.webp'; };
      get(nm(1), pic, 1).then(function () { var jobs = F.slice(1, 8).map(function (f) { return [nm(f[0]), pic, f[0]]; }).concat(Q.map(function (q) { return [A + 'crew/part-' + q[0] + '.webp', part, q[0]]; }), F.slice(8).map(function (f) { return [nm(f[0]), pic, f[0]]; })); var run = function () { var j = jobs.shift(); if (j) get(j[0], j[1], j[2]).then(run); }; run(); run(); run(); }); };
    this.count = function () { return Object.keys(pic).length + Object.keys(part).length; };
    function place(fx, z) { z = z || 1; var h = Math.max(H, W * 9 / 16) * z, w = h * 16 / 9; return [(W - w) * (w > W ? fx : .5), z > 1 ? H - h : (H - h) / 2, w, h]; }
    function put(c, n, b) { c.drawImage(pic[n], b[0], b[1], b[2], b[3]); }
    function boxOf(f) { var b = place(f[4], f[0] === 2 && !phone ? 1.22 : 1); if (f[0] === 2 && !phone) b[0] = 0; return b; }
    function explode(p, b) { var o = ease(seg(p, OUT[0], OUT[1])); Q.forEach(function (q) { var m = part[q[0]]; if (!m) return; var x = q[1], v = q[2], d = q[3], home = ease(seg(p, q[4], q[5])), lift = q[6] || 0, out = 1 - home;
      g.globalAlpha = cl(seg(p, OUT[0], OUT[0] + .55)); var bx = [b[0] + x[0] * b[2], b[1] + x[1] * b[3], x[2] * b[2], x[3] * b[3]]; g.save();
      if (v) { var far = phone ? (v === B ? .42 : .7) : 1, s = 1 + d * far * out * (1.1 + .4 * (1 - o)), vx = b[0] + v[0] * b[2], vy = b[1] + v[1] * b[3]; g.translate(vx, vy - lift * b[3] * out * o); g.scale(s, s); g.translate(-vx, -vy); }
      else { var P = [[.227, .362], [.623, .057], [.898, .179]], R = [[.228, .432], [.622, .162], [.898, .274]], up = -.045 * out - .1 * (1 - o) * out;
        var T = P.map(function (k, j) { return [mix(k[0], R[j][0], home), mix(k[1], R[j][1], home) + up]; }), px = function (k) { return [b[0] + k[0] * b[2], b[1] + k[1] * b[3]]; }, u = P.map(px), w = T.map(px);
        var D = (u[1][0] - u[0][0]) * (u[2][1] - u[0][1]) - (u[2][0] - u[0][0]) * (u[1][1] - u[0][1]), c = function (j) { var a1 = w[1][j] - w[0][j], a2 = w[2][j] - w[0][j], X = (a1 * (u[2][1] - u[0][1]) - a2 * (u[1][1] - u[0][1])) / D, Y = (a2 * (u[1][0] - u[0][0]) - a1 * (u[2][0] - u[0][0])) / D; return [X, Y, w[0][j] - X * u[0][0] - Y * u[0][1]]; }, m0 = c(0), m1 = c(1); g.transform(m0[0], m1[0], m0[1], m1[1], m0[2], m1[2]); }
      if (out > .02) { g.shadowColor = 'rgba(8,10,12,' + .45 * cl(out * 2) + ')'; g.shadowBlur = 26 * dpr * out; g.shadowOffsetX = 8 * dpr * out; g.shadowOffsetY = 14 * dpr * out; }
      g.drawImage(m, bx[0], bx[1], bx[2], bx[3]); g.restore(); g.globalAlpha = 1; }); }
    this.draw = function (p) {
      var sized = fit(cv); if (!sized && Math.abs(p - last) < .0015) return; last = p; W = cv.clientWidth; H = cv.clientHeight; dpr = cv.width / W; phone = innerWidth <= innerHeight; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var i = 0; for (var j = 1; j < F.length; j++) if (p >= F[j][1]) i = j; var f = F[i], k = i ? ease(seg(p, f[1], f[2])) : 1, a = i && k < 1 ? i - 1 : i; while (a > 0 && !pic[F[a][0]]) a--; if (!pic[F[a][0]]) return; put(g, F[a][0], boxOf(F[a]));
      if (p > OUT[0] && p < F[8][2] && pic[8]) explode(p, boxOf(F[7]));
      if (a !== i && k > 0 && pic[f[0]]) { var b = boxOf(f); if (!f[3]) { g.globalAlpha = k; put(g, f[0], b); g.globalAlpha = 1; } else { if (soft.width !== cv.width || soft.height !== cv.height) { soft.width = cv.width; soft.height = cv.height; } sg.setTransform(dpr, 0, 0, dpr, 0, 0); sg.globalCompositeOperation = 'copy'; put(sg, f[0], b); sg.globalCompositeOperation = 'destination-in';
        var e = .16, t = k * (1 + e), m = f[3] === 'x' ? sg.createLinearGradient(0, 0, W, 0) : sg.createLinearGradient(0, b[1] + b[3] * .76, 0, b[1]); if (t - e <= 0) m.addColorStop(0, 'rgba(0,0,0,' + cl(t / e) + ')'); else m.addColorStop(cl(t - e), '#000'); m.addColorStop(cl(t), 'rgba(0,0,0,0)'); sg.fillStyle = m; sg.fillRect(0, 0, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(soft, 0, 0); } }
    };
  }

  /* ---------- shared calculator ---------- */
  function Calc(sec, rows, result, words, onval) {
    var box = $('[data-calc]', sec), out = $('[data-sum]', sec), how = $('[data-how]', sec), shown = null, raf = 0, id = box.getAttribute('data-calc');
    box.innerHTML = rows.map(function (r) { return '<label><span>' + r[1] + '</span><output></output><input type="range" name="' + id + '-' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + r[5] + '"></label>'; }).join('');
    var ins = $$('input', box), outs = $$('output', box);
    function run() { var v = {}; ins.forEach(function (e, i) { var r = rows[i], x = +e.value; v[r[0]] = x; e.style.setProperty('--v', (x - r[2]) / (r[3] - r[2]) * 100 + '%'); outs[i].textContent = r[6](x); e.setAttribute('aria-valuetext', r[6](x)); });
      var res = result(v); how.textContent = words(v, res); if (onval) onval(res); cancelAnimationFrame(raf); (function go() { shown = shown == null || still || Math.abs(res - shown) < Math.max(1, res * .002) ? res : shown + (res - shown) * .2; out.textContent = out.hasAttribute('data-plain') ? Math.round(shown).toLocaleString('en-US') : usd(shown); if (shown !== res) raf = requestAnimationFrame(go); })(); }
    box.addEventListener('input', run); run();
  }

  /* ---------- the live stage: real screens in frames, one shared story ---------- */
  // Each frame says which window it is, so a message only reaches the pitch that owns it.
  var ears = []; window.__stage = function (k, x, w) { ears.forEach(function (e) { if (e.owns(w)) e.hear(k, x); }); };
  function Stage(d, C) {
    var sec = $('[data-stage]', d), act = 0, made = {}, playing = null, T = {}, small = function () { return innerWidth <= 900; };
    sec.innerHTML = '<div class="dk-w"><div class="st-tabs" role="group" aria-label="Whose side do you want to see?">' + ['What your customers see', 'What your team can do', 'What you control'].map(function (t, i) { return '<button type="button" data-act="' + i + '"><i>' + (i + 1) + '</i><span>' + t + '</span></button>'; }).join('') + '</div>' +
      '<div class="st-head"><h2 data-h tabindex="-1"></h2><p class="dk-lead" data-p></p></div>' +
      '<div class="st-coach"><p data-say aria-live="polite"></p><div><button type="button" class="st-show" data-show></button><button type="button" class="st-next" data-next></button></div></div>' +
      '<div class="st-body st-body--' + C.key + '">' + C.frames.map(function (f) { return '<figure class="st-fr st-fr--' + f.kind + ' off" data-fr="' + f.id + '">' + (f.kind === 'browser' ? '<figcaption><i></i><i></i><i></i><b>' + f.label + '</b><span role="group" aria-label="Screen size"><button type="button" data-size="desk" aria-pressed="true">Computer</button><button type="button" data-size="phone" aria-pressed="false">Phone</button></span></figcaption>' : '') + '<div class="st-view"><button type="button" class="st-shield"><span>' + (f.tap || 'Tap to use it') + '</span></button></div></figure>'; }).join('') + (C.rail ? '<div class="st-rail" data-rail></div>' : '') + '</div>' +
      '<ul class="st-caps"></ul><p class="dk-hint st-note">' + C.note + ' <button type="button" data-again>Start the demonstration over</button></p></div>';
    var body = $('.st-body', sec), tabs = $('.st-tabs', sec), coachEl = $('.st-coach', sec), say = $('[data-say]', sec), show = $('[data-show]', sec), next = $('[data-next]', sec), caps = $('.st-caps', sec), head = $('.st-head', sec);
    var fig = function (id) { return $('[data-fr="' + id + '"]', body); }, conf = function (id) { return C.frames.filter(function (f) { return f.id === id; })[0]; };
    function ensure(id) { if (made[id]) return made[id]; var f = document.createElement('iframe'); f.title = conf(id).title; f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); f.src = conf(id).src; $('.st-view', fig(id)).prepend(f); made[id] = f; fit(); return f; }
    function fit() { C.frames.forEach(function (f) { var fr = made[f.id]; if (!fr) return; var v = fr.parentNode, w = v.clientWidth, h = v.clientHeight; if (!w) return; var phone = f.kind === 'phone' || fig(f.id).classList.contains('as-phone'), W = small() ? Math.max(340, w) : phone ? 390 : Math.max(f.w, w), s = w / W; fr.style.width = W + 'px'; fr.style.height = Math.ceil(h / s) + 'px'; fr.style.transform = s === 1 ? 'none' : 'scale(' + s + ')'; }); }
    if (window.ResizeObserver) { var ro = new ResizeObserver(fit); $$('.st-view', body).forEach(function (v) { ro.observe(v); }); } addEventListener('resize', fit);
    function ready(id) { var f = ensure(id); return new Promise(function (ok) { var n = 0; (function look() { var w = f.contentWindow; if (w && w.__demo && (!C.wait || w.demoReady)) return ok(w); if (n++ > 200) return ok(null); setTimeout(look, 100); })(); }); }
    function stop() { if (!playing) return; var w = playing.id && made[playing.id] && made[playing.id].contentWindow; if (w && w.__demo) w.__demo.stop(); playing.off = true; playing = null; coach(); }
    // Works the real screen the way a finger would. fn is for things this page does itself.
    async function play(id, name, fn) { stop(); var me = playing = { id: id }; sec.classList.add('playing'); coach(); var w = await ready(id), ok = false; if (w && playing === me) ok = fn ? await fn(w, me) : await w.__demo.auto(name); if (playing === me) playing = null; if (!playing) sec.classList.remove('playing'); coach(); return ok; }
    function set(n, move) {
      act = n; d.act = n; if (d.sync) d.sync(n); var A = C.acts[n]; sec.setAttribute('data-now', n); $$('[data-act]', tabs).forEach(function (b, i) { b.setAttribute('aria-pressed', i === n); });
      $('[data-h]', sec).textContent = A.h; $('[data-p]', sec).textContent = A.p; if (!still && move && head.animate) head.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' });
      caps.innerHTML = A.caps.map(function (c, i) { var t = '<b>' + c[0] + '</b><span>' + c[1] + '</span>'; return '<li>' + (c[2] ? '<button type="button" data-cap-i="' + i + '">' + t + '<i>' + (c[3] || 'Show me') + '</i></button>' : '<div>' + t + '</div>') + '</li>'; }).join('');
      layout(); if (C.enter) C.enter(n, api); rail(); coach(); if (move) aim(); wake();
    }
    function layout() { var A = C.acts[act], on = small() ? [A.one] : A.show; C.frames.forEach(function (f) { fig(f.id).classList.toggle('off', on.indexOf(f.id) < 0); if (started && on.indexOf(f.id) >= 0) ensure(f.id); }); fit(); }
    addEventListener('resize', function () { layout(); });
    function aim() { var bar = $('.dk-bar', d).offsetHeight, y = d.y(coachEl) - bar - (small() ? tabs.offsetHeight + 14 : 14); d.ov.scrollTo({ top: y, behavior: still ? 'auto' : 'smooth' }); }
    function rail() { if (C.rail) { var r = $('[data-rail]', sec), h = C.rail(act, api); r.hidden = !h; body.classList.toggle('wide', !h); if (h && h !== r.was) { r.was = h; paint(r, h); if (C.railed) C.railed(r, act, api); } fit(); } }
    function coach() { var c = C.coach(act, T, api); if (say.textContent !== c.say) { say.textContent = c.say; if (!still && say.animate) say.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); }
      show.hidden = !playing && !c.show; show.textContent = playing ? 'Stop' : c.show ? c.show[0] : ''; show.classList.toggle('stop', !!playing); next.hidden = !!playing || !c.next; next.textContent = c.next ? c.next[0] : ''; api.c = c; }
    var api = { T: T, d: d, sec: sec, set: set, play: play, stop: stop, ready: ready, coach: coach, rail: rail, small: small, aim: aim, get act() { return act; }, made: made, live: function () { sec.classList.add('live'); }, says: function (t) { var p = say.textContent; say.textContent = t; clearTimeout(api.t); api.t = setTimeout(function () { if (say.textContent === t) { say.textContent = p; coach(); } }, 4200); } };
    sec.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-act')) { stop(); set(+b.getAttribute('data-act'), true); }
      else if (b === show) { if (playing) stop(); else if (api.c.show) { aim(); api.c.show[1](api); } }
      else if (b === next) { if (api.c.next) api.c.next[1](api); }
      else if (b.hasAttribute('data-cap-i')) { aim(); C.acts[act].caps[+b.getAttribute('data-cap-i')][2](api); }
      else if (b.classList.contains('st-shield')) { stop(); sec.classList.add('live'); var f = $('iframe', b.parentNode); if (f) { f.focus({ preventScroll: true }); try { f.contentWindow.removeEventListener('keydown', d.esc); f.contentWindow.addEventListener('keydown', d.esc); } catch (x) {} } }
      else if (b.hasAttribute('data-size')) { var g = b.closest('.st-fr'), ph = b.getAttribute('data-size') === 'phone'; g.classList.toggle('as-phone', ph); $$('[data-size]', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); fit(); }
      else if (b.hasAttribute('data-again')) { stop(); for (var k in T) delete T[k]; C.reset(api); for (k in made) made[k].contentWindow.location.reload(); set(0, true); } });
    // Nothing loads until the stage is close, and a frame lets go of the scroll wheel again once it is out of sight.
    var started = false; d.tick.push(function () { if (!body.clientWidth) return false; var r = body.getBoundingClientRect(), H = innerHeight; if (!started && r.top < H * 1.4 && r.bottom > -H) { started = true; layout(); setTimeout(function () { C.frames.forEach(function (f, i) { setTimeout(function () { ensure(f.id); }, i * 700); }); }, 1200); } if (sec.classList.contains('live') && (r.bottom < 60 || r.top > H - 60)) sec.classList.remove('live'); return false; });
    ears.push({ owns: function (w) { for (var k in made) if (made[k].contentWindow === w) return true; return false; }, hear: function (k, x) { if (C.hear) C.hear(k, x, api); } });
    d.setAct = set; d.letGo = function () { stop(); $$('.live', d).forEach(function (e) { e.classList.remove('live'); }); }; set(0); return api;
  }
  // Pick a business, see the same three questions answered for it.
  function Picker(d, K) { var el = $('[data-pick]', d), n = 0; function draw() { var k = K[n]; paint(el, '<div class="chips" role="group" aria-label="Pick your kind of business">' + K.map(function (x, i) { return '<button type="button" data-k="i' + i + '" data-n="' + i + '" aria-pressed="' + (i === n) + '">' + x[0] + '</button>'; }).join('') + '</div><div class="ind" aria-live="polite"><h3>' + k[1] + '</h3><dl>' + ['Your customers see', 'Your team can', 'You control'].map(function (t, i) { return '<div><dt>' + t + '</dt><dd>' + k[2 + i] + '</dd></div>'; }).join('') + '</dl></div>'); }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-n]'); if (b) { n = +b.getAttribute('data-n'); d.industry = K[n][0]; draw(); } }); draw(); }

  /* ---------- Custom Home Journey ---------- */
  var chjList = []; for (var i = 0; i < 163; i++) chjList.push(i);
  function chjUrl(n) { return A + 'chj/' + (innerWidth < innerHeight && innerWidth <= 900 ? 's' : 'l') + '/' + pad(n) + '.webp'; }
  function initChj(d) {
    var pin = $('[data-pin=film]', d), cv = $('[data-film]', d), phone = innerWidth <= 900, film = new Film(cv, chjList, chjUrl, still || saver ? [18, 6] : phone ? [16, 8, 4, 2] : [16, 8, 4, 2, 1]);
    var caps = $$('[data-cap]', pin), stages = $$('[data-f]', pin), MAP = [[0, 0], [.04, 0], [.13, 13], [.21, 27], [.29, 41], [.37, 51], [.58, 97], [.74, 132], [.8, 139], [.9, 153], [.95, 162], [1, 162]], x = 0;
    function along(v, a, b) { for (var i = 1; i < MAP.length; i++) if (v <= MAP[i][a] || i === MAP.length - 1) { var m = MAP[i - 1], n = MAP[i]; return n[a] === m[a] ? n[b] : mix(m[b], n[b], clamp((v - m[a]) / (n[a] - m[a]))); } }
    d.load.push(film.load); d.film = film;
    // MAP: how far down the scroll each picture sits. The film rests on its first and last pictures and lingers in the kitchen.
    d.tick.push(function () { if (!pin.offsetHeight) return false; var want = along(d.prog(pin), 0, 1); x = still ? want : x + (want - x) * .16; if (Math.abs(want - x) < .02) x = want; film.draw(x); d.capSet(caps, x);
      var s = 0; stages.forEach(function (b, n) { if (x >= +b.getAttribute('data-f') - 6) s = n; }); stages.forEach(function (b, n) { b.setAttribute('aria-current', n === s ? 'step' : 'false'); }); return x !== want; });
    stages.forEach(function (b) { b.addEventListener('click', function () { var f = +b.getAttribute('data-f'); d.toPin(pin, f ? along(f, 1, 0) : 0); }); });

    // the light over the blueprint
    var L = $('[data-lens]', d), h = $('.chj-lens-h', L), pos = [.3, .46], touched = false, t0 = 0;
    function lens() { L.style.setProperty('--lx', pos[0] * 100 + '%'); L.style.setProperty('--ly', pos[1] * 100 + '%'); }
    function from(e) { var r = L.getBoundingClientRect(); pos = [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)]; touched = true; lens(); }
    L.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || L.hasPointerCapture(e.pointerId)) from(e); });
    L.addEventListener('pointerdown', function (e) { try { L.setPointerCapture(e.pointerId); } catch (x) {} from(e); });
    h.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.07], ArrowDown: [0, .07] }[e.key]; if (!k) return; e.preventDefault(); touched = true; pos = [clamp(pos[0] + k[0]), clamp(pos[1] + k[1])]; lens(); });
    lens();
    if (!still) d.tick.push(function (now) { if (touched || !d.sees(L)) return false; t0 = t0 || now; var a = (now - t0) / 1500; pos = [.5 + .3 * Math.sin(a - .7), .5 + .14 * Math.sin(a * 1.7)]; lens(); return true; });

    /* the live site, the builder's inbox and the builder's settings */
    var over = {}, leads = [], COL = [['Brass', '#d8b878', '#e4d0a6'], ['Copper', '#dd9d70', '#efc3a3'], ['Sage', '#a9c08f', '#cbdbb8'], ['Lake', '#8fb8d8', '#bdd6ea'], ['Iron', '#c9ccd1', '#e4e6e9']], col = 0, SH = [['comparison', 'Before and after', 'compare'], ['process', 'How we work', 'process'], ['portfolio', 'Our homes', 'work'], ['faq', 'Questions', 'faqs']], off = {}, V = { name: '', headline: 'It starts with a dream.', caption: 'Welcome home.', action: 'Start Your Dream' }, tm = 0;
    var site = function (n) { return function (s) { s.play('site', n); }; }, to = function (id) { return function (s) { s.stop(); s.ready('site').then(function (w) { if (w) w.__demo.go(id); }); }; };
    function push(o, s, where) { for (var k in o) over[k] = o[k]; s.T.changed = 1; clearTimeout(tm); tm = setTimeout(function () { s.ready('site').then(function (w) { if (!w) return; w.demoSet(o); if (where === 'top') w.scrollTo({ top: 0, behavior: 'instant' }); else if (where === 'end') w.demoScene('finished'); else if (where) w.__demo.go(where); s.coach(); }); }, 140); }
    var rebrand = function (s) { s.play('site', '', async function (w, me) { var r = $('[data-rail]', d), put = async function (q, v) { var e = $(q, r); for (var i = 1; i <= v.length; i++) { if (me.off) return; e.value = v.slice(0, i); e.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(function (x) { setTimeout(x, 55); }); } await new Promise(function (x) { setTimeout(x, 500); }); }; await put('[data-f=name]', 'Your Name Homes'); await put('[data-f=headline]', 'Your land. Your home.'); if (!me.off) $$('[data-col]', r)[1].click(); return true; }); };
    var chjS = Stage(d, { key: 'site', wait: 1, rail: function (a) {
        if (a === 0) return ''; if (a === 1) { var m = leads[0]; return '<div class="st-desk' + (m ? ' on' : '') + '" data-keep="desk"><p class="t">' + (m ? 'New inquiry, just now' : 'Your inbox') + '</p><h3>' + (m ? esc(m.name) : 'Quiet, for now.') + '</h3>' + (m ? '<blockquote>' + esc(m.dream) + '</blockquote><dl>' + [['Wants to build', m.location], ['Has land', m.land], ['Wants to start', m.timeframe], ['Phone', m.phone], ['Email', m.email]].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1] || 'Not answered') + '</dd></div>'; }).join('') + '</dl><p class="w">You know the land, the timing and what they’re dreaming about before you dial.</p>' : '<p>Fill in the form on the website. It shows up here the second they press Send.</p>') + '</div>'; }
        return '<div class="st-set"><h3>Your settings</h3><label>Your company<input type="text" data-k="name" data-f="name" maxlength="28" autocomplete="off" placeholder="Type your company name" value="' + esc(V.name) + '"></label><label>Opening line<input type="text" data-k="headline" data-f="headline" maxlength="60" autocomplete="off" value="' + esc(V.headline) + '"></label><label>Last line of the film<input type="text" data-k="caption" data-f="caption" maxlength="50" autocomplete="off" value="' + esc(V.caption) + '"></label><label>Your button says<input type="text" data-k="action" data-f="action" maxlength="24" autocomplete="off" value="' + esc(V.action) + '"></label><div role="group" aria-label="Accent color" class="cols">' + COL.map(function (c, i) { return '<button type="button" data-k="c' + i + '" data-col="' + i + '" aria-pressed="' + (i === col) + '" aria-label="' + c[0] + '" style="--c:' + c[1] + '"></button>'; }).join('') + '</div><div role="group" aria-label="Sections" class="sws">' + SH.map(function (x) { return '<button type="button" data-k="s' + x[0] + '" data-sec="' + x[0] + '" aria-pressed="' + !off[x[0]] + '"><span>' + x[1] + '</span><i></i></button>'; }).join('') + '</div></div>'; },
      note: 'This is the site’s own page code on a demonstration home, with stills standing in for the full film. On the finished site these settings live in one plain file; this panel changes the same settings. Messages reach your inbox once we connect it at setup. Nothing you type here is sent.',
      frames: [{ id: 'site', kind: 'browser', w: 1240, label: 'Your website', src: A + 'chj-demo/index.html', title: 'The Custom Home Journey website', tap: 'Tap to explore' }],
      acts: [
        { h: 'They fall for the home first.', p: 'Before a phone call, before a floor plan, they’ve already stood in the kitchen.', show: ['site'], one: 'site', caps: [
          ['How do I sell a house that doesn’t exist?', 'They scroll it from a napkin to a front door, at their own speed.', site('film')], ['How do I sell the upgrades?', 'One room, two versions. They drag the line and talk themselves into the timber island.', site('kitchen')], ['How do they know I can build it?', 'Your homes, big and quiet, with the reason behind each one.', to('work'), 'Go there'], ['Can it answer the same seven questions for me?', 'Cost, land, plans, timing. Answered before they call, so the call is about their house.', to('faqs'), 'Go there']] },
        { h: 'The first call starts halfway done.', p: 'Be the buyer. Fill in the form. Then read it like a builder.', show: ['site'], one: 'site', caps: [
          ['What do we know before we call?', 'Whether they have land, where they want to build, when they want to start, and what they’re picturing.', site('inquire')], ['How do we keep the junk out?', 'Every message is checked. Forms filled in faster than a person can type are turned away, and so is anyone who keeps sending.'], ['Did it actually arrive?', 'The page only says “sent” after your system confirms it. If it fails, they’re told to try again.'], ['Where does it go?', 'Wherever you already work. We point it at your inbox, your CRM or your phone when we set you up.']] },
        { h: 'Put your name on it.', p: 'Type your company. Change the color. Turn a section off.', show: ['site'], one: 'site', caps: [
          ['Do I need to call you to change a sentence?', 'No. The words in the film, the headline, the buttons and the questions are all yours to edit.', rebrand], ['What happens when the next home is ready to sell?', 'Swap the photos and the captions. The same site sells the next one.', to('work'), 'See the photos'], ['What if I don’t have reviews yet?', 'That section stays hidden until you have a real one. Nothing looks half finished.'], ['Does it work on a phone?', 'It has its own phone layout and its own upright film. <em class="dsk">Use the switch above the page.</em>']] }],
      coach: function (a, T) {
        if (a === 0) return { say: T.film ? 'That’s the feeling. Now see where it goes.' : 'Scroll it like a buyer would, or let it play.', show: ['Play the journey', function (s) { s.play('site', 'film').then(function (ok) { if (ok) { s.T.film = 1; s.coach(); } }); }], next: T.film ? ['See the lead arrive', function (s) { s.set(1, true); }] : null };
        if (a === 1) return T.lead ? { say: 'That’s a buyer, not a phone number on a sticky note.', next: ['Now make it yours', function (s) { s.set(2, true); }] } : { say: 'Fill in the form and press Send. Watch the inbox.', show: ['Fill it in for me', site('inquire')] };
        return T.changed ? { say: 'It’s already on the page. That’s how fast your site changes.', next: ['What’s that worth?', function () { d.go('money'); }], show: ['Do it for me', rebrand] } : { say: 'Type your company name and look at the website.', show: ['Do it for me', rebrand] }; },
      enter: function (a, s) { if (a === 1) to('start')(s); if (a === 2 && s.made.site) s.ready('site').then(function (w) { if (w) w.scrollTo({ top: 0, behavior: 'instant' }); }); },
      hear: function (k, x, s) { if (k === 'lead') { leads.unshift(x); s.T.lead = 1; s.rail(); s.coach(); if (s.small()) setTimeout(function () { var r = $('[data-rail]', d); if (s.act === 1) d.ov.scrollTo({ top: d.y(r) - 140, behavior: still ? 'auto' : 'smooth' }); }, 900); } if (k === 'outside') s.says('That link leaves the demonstration, so it’s switched off here.'); },
      reset: function (s) { over = {}; leads = []; col = 0; off = {}; V = { name: '', headline: 'It starts with a dream.', caption: 'Welcome home.', action: 'Start Your Dream' }; } });
    d.todo = { kitchen: site('kitchen') };
    AppIdea(d);
    $('[data-stage]', d).addEventListener('input', function (e) { var f = e.target.getAttribute('data-f'); if (!f) return; V[f] = e.target.value; var o = {}; o[f] = V[f]; if (f === 'headline' && !V[f].trim()) o[f] = ' '; push(o, chjS, f === 'caption' ? 'end' : 'top'); });
    $('[data-stage]', d).addEventListener('click', function (e) { var b = e.target.closest('[data-col],[data-sec]'); if (!b) return; if (b.hasAttribute('data-col')) { col = +b.getAttribute('data-col'); push({ color: [COL[col][1], COL[col][2]], name: V.name }, chjS); } else { var k = b.getAttribute('data-sec'), o = {}; off[k] = !off[k]; o[k] = !off[k]; push({ show: o }, chjS, off[k] ? null : SH.filter(function (x) { return x[0] === k; })[0][2]); } chjS.rail(); });

    d.S = chjS;
    Calc($('.chj-money', d), [['price', 'Average contract', 200000, 3000000, 25000, 750000, usd], ['margin', 'Your gross margin', 5, 35, 1, 15, function (v) { return v + '%'; }], ['homes', 'Extra homes a year', 1, 6, 1, 1, String]],
      function (v) { return v.price * v.margin / 100 * v.homes; }, function (v) { return 'Gross profit from ' + (v.homes === 1 ? 'one more home' : v.homes + ' more homes') + ' a year at ' + usd(v.price) + ' and ' + v.margin + '%.'; });
    Picker(d, PICK.chj);
  }

  // The design app: an idea, told in six steps. Each one says plainly whether it runs today.
  function AppIdea(d) {
    var el = $('[data-app]', d), n = 0, L = A + 'chj/', K = [
      ['The website', 'They fall for the home', 'The film, the before and after, and the inquiry form bring a buyer to you. You can use all of it on this page.', L + 'l/162.webp', 1],
      ['Sketch and sizes', 'They hand you the napkin', 'A buyer sends a photo of a drawing, then answers simple questions about size, rooms, land and style.', L + 'l/008.webp', 0],
      ['Preliminary plan', 'Their answers become a first plan', 'Something to talk about, mark up and price against. It’s a starting point, not a set to build from.', L + 'l/023.webp', 0],
      ['3D view', 'They see it and change their mind early', 'They look around, swap a finish and save what they like, while changing it still costs nothing to build.', L + 'l/112.webp', 0],
      ['Your desk', 'It all arrives together', 'The drawing, the plan and the choices come in with the inquiry and land in the tools your team already uses.', A + 'chj-demo/img/about-table.jpg', 0],
      ['Professional review', 'Your pros take it from there', 'Your architect and engineer review, correct and approve before anyone builds. The app gets them a better start. It doesn’t replace them.', L + 'l/095.webp', 2]], TAG = ['We can develop this', 'Running today', 'Always a person’s job'];
    function draw() { var k = K[n]; paint(el, '<ol class="app-s">' + K.map(function (x, i) { return '<li><button type="button" data-k="a' + i + '" data-step="' + i + '" aria-pressed="' + (i === n) + '"><i>' + (i + 1) + '</i>' + x[0] + '</button></li>'; }).join('') + '</ol><div class="app-v"><img src="' + k[3] + '" alt="" width="1280" height="720"><div aria-live="polite"><p class="app-t t' + k[4] + '">' + TAG[k[4]] + '</p><h3>' + k[1] + '</h3><p>' + k[2] + '</p>' + (n < K.length - 1 ? '<button type="button" class="dk-ghost" data-k="n" data-step="' + (n + 1) + '">Then what?</button>' : '') + '</div></div>'); }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-step]'); if (b) { n = +b.getAttribute('data-step'); draw(); } });
    d.start.app = draw;
  }

  /* ---------- Buckshot ---------- */
  // The restaurant's own landing page in a window, sharing the same sample kitchen as the rest of the pitch.
  function Front(d, S, src) {
    var sec = $('[data-front]', d), fr = null, busy = false;
    sec.innerHTML = '<div class="dk-w"><div class="st-head"><h2>This is Buckshot’s front door.</h2><p class="dk-lead">Their own landing page, logo and all. Scroll it, open the menu, start an order.</p></div><div class="st-coach"><p>Scroll and watch the buck come off the sign.</p><div><button type="button" class="st-show" data-play>Play it for me</button><button type="button" class="st-next" data-go="stage" data-to="0">Place an order</button></div></div>' +
      '<div class="st-body wide"><figure class="st-fr st-fr--browser" data-fr="site"><figcaption><i></i><i></i><i></i><b>Buckshot Saloon &amp; Grill</b><span role="group" aria-label="Screen size"><button type="button" data-size="desk" aria-pressed="true">Computer</button><button type="button" data-size="phone" aria-pressed="false">Phone</button></span></figcaption><div class="st-view"><button type="button" class="st-shield"><span>Tap to explore</span></button></div></figure></div>' +
      '<ul class="st-caps">' + [['What do people see first?', 'The sign, the buck and two buttons: order, or see the menu.', '/', 'Back to the top'], ['Can they read the menu on a phone?', 'Every section, every price, with photos of the food they’ll actually get.', '/#menu', 'Open the menu'], ['What’s on tonight?', 'Specials and the soup of the day come straight from the dashboard.', '/#specials', 'See the specials'], ['Are you open? Where are you?', 'Hours, directions and what the building looks like from the road.', '/#come-see-us', 'Find the place']].map(function (c) { return '<li><button type="button" data-path="' + c[2] + '"><b>' + c[0] + '</b><span>' + c[1] + '</span><i>' + c[3] + '</i></button></li>'; }).join('') + '</ul>' +
      '<p class="dk-hint st-note">This is the restaurant’s own page on sample data in your browser. Nothing here reaches the restaurant. Dishes without a photograph are shown without one.</p></div>';
    var fig = $('.st-fr', sec), v = $('.st-view', fig), play = $('[data-play]', sec), body = $('.st-body', sec);
    function fit() { if (!fr || !v.clientWidth) return; var w = v.clientWidth, W = innerWidth <= 900 ? Math.max(340, w) : fig.classList.contains('as-phone') ? 390 : Math.max(1240, w), s = w / W; fr.style.width = W + 'px'; fr.style.height = Math.ceil(v.clientHeight / s) + 'px'; fr.style.transform = s === 1 ? 'none' : 'scale(' + s + ')'; }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(v); addEventListener('resize', fit);
    function ensure() { if (!fr) { fr = document.createElement('iframe'); fr.title = 'The Buckshot Saloon & Grill website'; fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); fr.src = src; v.prepend(fr); S.made.site = fr; } fit(); }
    var aim = function () { d.to($('.st-coach', sec), 14); };
    function go(p) { S.stop(); ensure(); S.ready('site').then(function (w) { if (w) w.__demo.go(p); }); }
    function halt() { S.stop(); busy = false; sec.classList.remove('playing'); play.textContent = 'Play it for me'; }
    sec.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return;
      if (b === play) { if (busy) return halt(); busy = true; sec.classList.add('playing'); play.textContent = 'Stop'; aim(); ensure(); S.play('site', 'home').then(function () { if (busy) halt(); }); }
      else if (b.hasAttribute('data-path')) { halt(); aim(); go(b.getAttribute('data-path')); }
      else if (b.classList.contains('st-shield')) { halt(); sec.classList.add('live'); fr.focus({ preventScroll: true }); try { fr.contentWindow.removeEventListener('keydown', d.esc); fr.contentWindow.addEventListener('keydown', d.esc); } catch (x) {} }
      else if (b.hasAttribute('data-size')) { fig.classList.toggle('as-phone', b.getAttribute('data-size') === 'phone'); $$('[data-size]', fig).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); fit(); } });
    d.tick.push(function () { if (sec.classList.contains('live') && body.clientWidth) { var r = body.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) sec.classList.remove('live'); } return false; });
    d.start.site = ensure; return { go: go };
  }
  function initBuck(d) {
    var log = [], B = A + 'buck-demo/?view=', name = 'The order', slip = $('[data-receipt]', d), W = function (id) { return function (n) { return function (s) { return s.play(id, n); }; }; }, phone = W('phone'), kit = W('kitchen'), adm = W('admin');
    var goPhone = function (p) { return function (s) { if (s.small() && s.act) s.set(0, true); s.ready('phone').then(function (w) { if (w) w.__demo.go(p); }); }; };
    var tab = function (t) { return function (s) { s.ready('admin').then(function (w) { if (w) w.dispatchEvent(new w.CustomEvent('demo-tab', { detail: t })); }); }; };
    var order = function (s) { if (s.small()) s.set(0, true); s.play('phone', 'order'); };
    var toKitchen = ['Go to the kitchen', function (s) { s.set(1, true); }], toOwner = ['Now own the place', function (s) { s.set(2, true); }];
    function line(a, b) { log.unshift([a, b]); log = log.slice(0, 9); receipt(); }
    function receipt() { slip.innerHTML = '<p class="r-h">Your shift so far</p>' + (log.length ? '<ul>' + log.map(function (l) { return '<li><b>' + esc(l[0]) + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul>' : '<p>Nothing on the slip yet. Place an order and this fills in with what it saved you.</p><button type="button" class="dk-ghost" data-go="stage" data-to="0">Order something</button>') + '<p class="r-f">Phone calls answered: <b>0</b></p>'; }
    var bus = window.__buck = { set: function (j, k, x) { bus.json = j; for (var i in S.made) { var w = S.made[i].contentWindow; try { w.dispatchEvent(new w.Event('pageshow')); } catch (e) {} } try { x = JSON.parse(x || '{}'); } catch (e) { x = {}; } hearBuck(k, x); }, nav: function (h) { if (/^\/kitchen/.test(h)) S.set(1, true); else if (/^\/admin/.test(h)) S.set(2, true); else goPhone(h)(S); }, note: function () { S.says('That one leaves the demonstration, so it’s switched off here.'); } };
    function hearBuck(k, x) { var T = S.T;
      if (k === 'order') { T.order = 1; T.ack = T.ready = T.out = 0; name = x.name; T.items = x.items; line('Order from ' + x.name + ', ' + usd2(x.cents / 100), 'Taken without anyone picking up a phone.'); }
      if (k === 'got-it') { T.ack = 1; line('Accepted in one tap', 'The ticket is in the customer’s own words. Nobody has to read handwriting.'); }
      if (k === 'ready') { T.ready = 1; } if (k === 'collected') { T.out = 1; line('Order out the door', 'Paid at the counter. The screen clears itself.'); }
      if (k === '86') { T.sold = x.name; line(x.name + ' marked sold out', 'Nobody can order it, so nobody gets an apology.'); if (S.act === 2) spot('/order', x.name); }
      if (k === 'back') line(x.name + ' back on the menu', 'One tap when the truck shows up.');
      if (k === 'special') { T.special = x; line((x.name || 'The special') + (x.price ? ' is now ' + x.price : ' updated'), 'On the website and in the order page. No reprint.'); if (S.act === 2) spot('/order', x.name); }
      if (k === 'pause') line('Online orders paused', 'The kitchen got to breathe. Customers got told why.'); if (k === 'resume') line('Orders back on', 'One tap.');
      if (k === 'estimate') line('Wait time changed to ' + x.low + ' to ' + x.high + ' minutes', 'Customers see it before they order.'); if (k === 'ordering') line('Ordering settings changed', 'Your hours, your limits, live right away.');
      if (k === 'inquiry') { T.lead = 1; line('A request to feed ' + (x.people || 'a crowd'), 'Date, headcount and a phone number, waiting in the dashboard.'); } if (k === 'event') line((x.title || 'An event') + ' on the calendar', 'Everyone who looks at the site knows about it.');
      if (k === 'cancel') line('Order canceled with a reason', 'It goes on the call list so the customer hears from you.'); if (k === 'change-time') line('Pickup time moved', 'The ticket keeps the new time.');
      S.coach(); }
    var S = Stage(d, { key: 'buck', note: 'These are Buckshot’s real ordering, kitchen and admin screens running on sample data in your browser. Nothing here reaches the restaurant.',
      frames: [{ id: 'phone', kind: 'phone', w: 390, src: B + 'order', title: 'The customer’s phone: Buckshot online ordering', tap: 'Tap to order' }, { id: 'kitchen', kind: 'tablet', w: 1000, src: B + 'kitchen', title: 'The kitchen screen', tap: 'Tap to run the kitchen' }, { id: 'admin', kind: 'tablet', w: 1000, src: B + 'admin', title: 'The owner’s dashboard', tap: 'Tap to run the place' }],
      acts: [
        { h: 'You’re hungry. Order dinner.', p: 'Pick a burger, change it up, send it. Watch the kitchen while you do.', show: ['phone', 'kitchen'], one: 'phone', caps: [
          ['What if they get it wrong?', 'They choose every option themselves. Size, side, sauce, cook temperature, notes. Each one priced as they tap.', order], ['What do people call to ask?', 'Hours, specials, what’s in it, how much. It’s all on the page, so they read it and order.', goPhone('/'), 'Open the site'],
          ['Where do the big orders come from?', 'Catering, ranchers, hunters and anglers each get their own page and request form.', phone('catering')], ['Is anything going on Friday?', 'The events calendar answers that at midnight, when you can’t.', goPhone('/calendar'), 'Open the calendar']] },
        { h: 'Now you’re the kitchen.', p: 'The order chimes in with every change spelled out. Accept it, cook it, hand it over.', show: ['phone', 'kitchen'], one: 'kitchen', caps: [
          ['What if nobody sees it?', 'The screen chimes. If nobody accepts the order in a few minutes, it reminds you.'], ['What if we’re slammed?', 'One button pauses new orders. Another tells customers the wait is 45 minutes before they order.', kit('pause'), 'Pause it'],
          ['What about allergies?', 'Notes and allergies print in red at the top of the ticket. No one has to remember what the caller said.'], ['What if something changes?', 'Move the pickup time or cancel with a reason. The customer’s number is right there on the ticket.']] },
        { h: 'Now you own the place.', p: 'Change something here and watch the customer’s phone.', show: ['phone', 'admin'], one: 'admin', caps: [
          ['We ran out. Now what?', 'Tap it. It’s gone from online ordering before the next person can pick it.', adm('sold')], ['Can I change the special myself?', 'Name, description and price, plus cup and bowl for the soup. It goes straight to the website.', adm('price')],
          ['Can I limit how much comes in?', 'Hours for each day, a cap on orders every 15 minutes, how far ahead people can schedule, and an off switch.', tab('ordering'), 'Open it'], ['Who’s following up on the 60-person party?', 'Every request lands in one list with a status and room for staff notes.', tab('inquiries'), 'Open it'], ['How do I fill a slow Tuesday?', 'Put trivia on the calendar and it’s on the website when you hit save.', tab('calendar'), 'Open it']] }],
      coach: function (a, T, s) { var i = T.items;
        if (a === 0) return T.order && !T.out ? { say: esc2(name) + '’s order is in the kitchen. Nobody picked up a phone.', next: T.ack ? toKitchen : toKitchen } : T.sold ? { say: T.sold + ' is off the menu. Go ahead, try to order it.', next: ['Back to the dashboard', function (s) { s.set(2, true); }], show: ['Order for me', order] } : { say: 'Order anything you like. It’s the real menu.', show: ['Order for me', order] };
        if (a === 1) return !T.order ? { say: 'Nothing new yet. Send an order from the phone and it lands here.', show: ['Send one for me', order] } : !T.ack ? { say: 'There it is, changes and all. Accept it.', show: ['Accept it for me', kit('accept')] } : !T.ready ? { say: 'Cooking. Mark it ready when it’s up.', show: ['Mark it ready', kit('ready')] } : !T.out ? { say: 'They’re at the counter. Hand it over.', show: ['Hand it over', kit('collected')] } : { say: 'That’s a whole order. No phone, no handwriting.', next: toOwner };
        return !T.sold ? { say: 'You just ran out of a burger. Take it off the menu.', show: ['Sell out for me', adm('sold')] } : !T.special ? { say: 'Nobody can order the ' + T.sold + ' now. Next, change the price on today’s special.', show: ['Change the price', adm('price')], next: s && s.small() ? ['See the customer’s phone', goPhone('/order')] : null } : { say: 'It’s on the website already. You didn’t call anybody.', next: ['What’s that worth?', function () { d.go('money'); }] }; },
      enter: function (a, s) { if (a === 1 && s.T.order && !s.T.ack) s.ready('kitchen').then(function (w) { var e = w && $('.bk-kds__group.is-new', w.document); if (e) w.scrollTo({ top: Math.max(0, w.scrollY + e.getBoundingClientRect().top - 14), behavior: 'instant' }); }); },
      reset: function () { bus.json = undefined; log = []; receipt(); } });
    function esc2(s) { return String(s || 'Your').split(' (')[0]; }
    function spot(path, name) { S.ready('phone').then(function (w) { if (!w) return; w.__demo.go(path); var n = 0; (function look() { var e = $$('.bk-item__name', w.document).filter(function (x) { return x.textContent.indexOf(name) >= 0; })[0]; if (e) w.scrollTo({ top: w.scrollY + e.getBoundingClientRect().top - w.innerHeight * .4, behavior: still ? 'auto' : 'smooth' }); else if (n++ < 25) setTimeout(look, 120); })(); }); }
    receipt(); d.S = S; var front = Front(d, S, B + 'home');
    d.todo = { menu: function () { front.go('/#menu'); }, catering: function (s) { phone('catering')(s); } };

    // the phone calls that turn into tickets
    var pin = $('[data-pin=calls]', d), box = $('[data-slips]', d), T = [['“Hold on, it’s loud in here.”', 'Flexin’ Texan', 'Tater Tots'], ['“Was that ranch or Buffalo?”', '12 wings', 'Garlic Parmesan'], ['“Can you say that number again?”', '18 oz Ribeye', 'Mashed Potatoes'], ['“Let me go ask the kitchen.”', 'Beach Burger', 'Onion Rings'], ['“How many of those?”', '2 × Indian Taco', 'No onions'], ['“Are you still there?”', 'Fried Pickles', 'Extra ranch']];
    box.innerHTML = T.map(function (t, i) { return '<div class="slip" style="--i:' + i + '"><p class="call">' + t[0] + '</p><div class="tick"><i>#' + (31 + i) + '</i><b>' + t[1] + '</b><span>' + t[2] + '</span></div></div>'; }).join('');
    var sl = $$('.slip', box), mess = [[-34, -13, -9], [29, -20, 7], [-12, 12, 5], [36, 14, -11], [-38, 21, 10], [8, -30, -5]], ha = $('.buck-calls-a', pin), hb = $('.buck-calls-b', pin), hc = $('.buck-calls-c', pin), lp = -1;
    d.tick.push(function () { if (!pin.offsetHeight) return false; var p = still ? (d.prog(pin) > .3 ? 1 : .4) : d.prog(pin); if (p === lp && box.w === box.clientWidth) return false; lp = p; box.w = box.clientWidth; var W = box.clientWidth, H = box.clientHeight, ph = W < 720, cols = ph ? 2 : 3, k = ease(clamp((p - .46) / .3));
      sl.forEach(function (s, i) { var inn = ease(clamp((p - .02 - i * .055) / .1)), sw = s.offsetWidth, sh = s.offsetHeight, m = mess[i], gx = ((i % cols) - (cols - 1) / 2) * (sw + (ph ? 10 : 26)), gy = (Math.floor(i / cols) - (Math.ceil(6 / cols) - 1) / 2) * (sh + (ph ? 10 : 24)), mx = m[0] / 100 * (W - sw * .6) * (ph ? .8 : 1.05), my = m[1] / 100 * H * 1.25, kk = ease(clamp((p - .44 - i * .03) / .2));
        s.style.transform = 'translate(-50%,-50%) translate(' + mix(mx, gx, kk) + 'px,' + (mix(my, gy, kk) + (1 - inn) * 90) + 'px) rotate(' + mix(m[2], 0, kk) + 'deg) scale(' + mix(.7, 1, inn) + ')'; s.style.opacity = inn; s.style.setProperty('--f', kk); });
      ha.style.opacity = 1 - clamp(k * 2); hc.style.opacity = clamp((p - .12) / .1) * (1 - clamp(k * 2)); hb.style.opacity = clamp(k * 2 - 1); hb.setAttribute('aria-hidden', k < .5); return false; });
    var shell = $('[data-spin]', d); if (!still) d.tick.push(function () { shell.style.transform = 'rotate(' + Math.max(0, -d.getBoundingClientRect().top) * .3 + 'deg) translateY(' + Math.max(0, -d.getBoundingClientRect().top) * -.1 + 'px)'; return false; });

    var sum = $('.buck-time [data-sum]', d); sum.setAttribute('data-plain', '');
    Calc($('.buck-time', d), [['calls', 'Phone orders a day', 1, 80, 1, 20, String], ['min', 'Minutes on each call', 1, 10, 1, 4, String], ['days', 'Days open a week', 1, 7, 1, 7, String], ['pay', 'Hourly pay for whoever answers', 8, 35, 1, 15, function (v) { return '$' + v; }]],
      function (v) { return v.calls * v.min * v.days * 52 / 60; }, function (v, r) { return 'hours a year holding a phone. That’s ' + usd(Math.round(r) * v.pay) + ' in pay before anyone cooks a thing.'; });
    Calc($('.buck-extra', d), [['orders', 'Online orders a day', 1, 120, 1, 20, String], ['yes', 'How many out of 10 add something', 1, 10, 1, 3, String], ['add', 'What the add-on costs', 1, 12, 1, 3, function (v) { return '$' + v; }], ['days2', 'Days open a week', 1, 7, 1, 7, String]],
      function (v) { return v.orders * v.yes / 10 * v.add * v.days2 * 52; }, function (v) { return 'a year in sales, if ' + v.yes + ' in 10 orders say yes to a $' + v.add + ' extra. The menu asks every time. It never gets busy and forgets.'; });
    Picker(d, PICK.buck);
  }

  /* ---------- CrewFirst ---------- */
    function initCrew(d) {
    var pin = $('[data-pin=crew]', d), film = new CrewFilm($('[data-crew]', d)), caps = $$('[data-cap]', pin), meter = $('[data-meter]', d), bar = $('.crew-bar i', d), END = 12.2, x = 0; d.load.push(film.load); d.film = film;
    d.tick.push(function () { if (!pin.offsetHeight) return false; var want = d.prog(pin) * END; if (still) want = want < 1.2 ? 1.2 : want < 5 ? 2.2 : 12; x = still ? want : x + (want - x) * .2; if (Math.abs(want - x) < .003) x = want; film.draw(x); d.capSet(caps, x);
      var k = clamp(x / 1.2), stop = x > 1.55; meter.className = 'crew-meter' + (stop ? ' g' : k >= 1 ? ' h' : ''); meter.firstElementChild.textContent = stop ? 'Meter stopped' : k < 1 ? 'Day ' + Math.min(4, 1 + Math.floor(k * 4)) + ' of waiting' : 'Four days of waiting'; meter.lastElementChild.textContent = usd(62868 * k); meter.style.opacity = 1 - clamp((x - 2.5) / .25); bar.style.transform = 'scaleX(' + x / END + ')'; return x !== want; });

    Calc($('.crew-problem', d), [['wk', 'Workers waiting', 1, 200, 1, 30, String], ['rt', 'Hourly cost per worker', 15.39, 150.39, 1, 52.39, usd2], ['hr', 'Hours a day', 4, 12, 1, 10, String], ['dy', 'Days of delay', 1, 30, 1, 4, String]],
      function (v) { return v.wk * v.rt * v.hr * v.dy; }, function (v) { return v.wk + (v.wk === 1 ? ' worker' : ' workers') + ' at ' + usd2(v.rt) + ' an hour, ' + v.hr + ' hours a day, parked for ' + v.dy + (v.dy === 1 ? ' day.' : ' days.'); });

    /* the live site, the crew dashboard and the numbers behind the calculator */
    var ready = 1, total = 5, lead = null, door = 'help', N = [['wk', 'Workers', 1, 200, 30, String], ['rt', 'Hourly cost', 15.39, 150.39, 52.39, usd2], ['hr', 'Hours a day', 4, 12, 10, String], ['dy', 'Days waiting', 1, 30, 4, String]], val = { wk: 30, rt: 52.39, hr: 10, dy: 4 };
    var site = function (n) { return function (s) { s.play('site', n); }; }, to = function (id) { return function (s) { s.stop(); s.ready('site').then(function (w) { if (w) w.__demo.go(id); }); }; }, st = $('[data-stage]', d);
    var S = Stage(d, { key: 'site', wait: 1, rail: function (a) {
        if (a === 0) return ''; if (a === 1) return '<div class="crew-gate" data-gate style="--open:0"><img src="' + A + 'crew/crew-sm.webp" alt="A crew in hard hats and safety vests walks through the open jobsite gate" width="1200" height="675"><i class="gl" aria-hidden="true"></i><i class="gr" aria-hidden="true"></i><p data-gate-t role="status"></p></div>';
        var set = '<div class="st-set"><h3>Your calculator</h3>' + N.map(function (n) { return '<label class="rg"><span>' + n[1] + '</span><output>' + n[5](val[n[0]]) + '</output><input type="range" data-k="' + n[0] + '" data-num="' + n[0] + '" min="' + n[2] + '" max="' + n[3] + '" value="' + val[n[0]] + '" style="--v:' + (val[n[0]] - n[2]) / (n[3] - n[2]) * 100 + '%"></label>'; }).join('') + '<div role="group" aria-label="Who is asking" class="two"><button type="button" data-k="d1" data-door="demo" aria-pressed="' + (door === 'demo') + '">Hiring company</button><button type="button" data-k="d2" data-door="help" aria-pressed="' + (door === 'help') + '">Subcontractor</button></div></div>', desk = '<div class="st-desk' + (lead ? ' on' : '') + '" role="status"><p class="t">' + (lead ? 'New request, just now' : 'Your inbox') + '</p>' + (lead ? '<h3>' + esc(lead.name) + '</h3><dl>' + [['Asked for', lead.want], ['Company', lead.company], ['Reach them at', lead.contact], ['Project starts', lead.start], ['Stuck on', lead.note]].filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '<p>Send the form on the website. It lands here.</p>') + '</div>'; return lead ? desk + set : set + desk; },
      railed: function () { gate(); },
      note: 'This is the CrewFirst website running on made-up companies. The crew platform is a working preview of a product still in development, and the site’s form isn’t connected yet. Nothing you type here is sent.',
      frames: [{ id: 'site', kind: 'browser', w: 1240, label: 'CrewFirst', src: A + 'crew-demo/index.html', title: 'The CrewFirst website', tap: 'Tap to use it' }],
      acts: [
        { h: 'They price their own problem.', p: 'The page shows what waiting looks like, then lets them put a number on it.', show: ['site'], one: 'site', caps: [
          ['Why would anyone read about paperwork?', 'They scroll a stack of forms into a finished building. Nobody has to be told it matters.', site('film')], ['How do I get them to act today?', 'They move the sliders and watch the cost of waiting climb. It’s their crew and their rate.', site('price')], ['I sell to two kinds of customers.', 'Two doors. The company that’s hiring and the crew that’s stuck each get their own words and their own button.', to('who'), 'Go there'], ['Can they try the product?', 'The dashboard is right on the page. They fix a crew before they ever talk to sales.', to('software'), 'Go there']] },
        { h: 'Clear all five crews. Open the gate.', p: 'Pick a company, fix what’s holding it up, and watch the jobsite.', show: ['site'], one: 'site', caps: [
          ['Who can work Monday?', 'Ready, almost or on hold, with a count of what’s done. You see it without opening a folder.'], ['What exactly is missing?', 'It names the document and says why it got kicked back.'], ['So what do I do about it?', 'Every problem has its next step beside it. Book the class. Ask the agent. Send the form.', site('clear')], ['Which one do I fix first?', 'Red means on hold. Yellow means almost there. Start at the top of the red.']] },
        { h: 'Your numbers. Your inbox.', p: 'Move a slider here and the website’s calculator moves with it.', show: ['site'], one: 'site', caps: [
          ['What does waiting cost in my trade?', 'We set the starting numbers for your business. They change them to fit theirs.', to('cost'), 'See the calculator'], ['Who’s asking, and for what?', 'A demo or a rescue. You know which before you call back.', site('inquire')], ['How urgent is it?', 'The form asks when the project starts and what’s holding it up.', to('start'), 'See the form'], ['Does it work on a phone?', 'Yes. Jobsites don’t have desks. <em class="dsk">Use the switch above the page.</em>']] }],
      coach: function (a, T) {
        if (a === 0) return T.price ? { say: 'They just told themselves why to call you.', next: ['See the software', function (s) { s.set(1, true); }], show: ['Move the sliders again', site('price')] } : { say: 'Scroll it, or put a price on a week of waiting.', show: ['Move the sliders', function (s) { s.play('site', 'price').then(function (ok) { if (ok) { s.T.price = 1; s.coach(); } }); }] };
        if (a === 1) return ready === total ? { say: 'Boots on the ground. That was paperwork a minute ago.', next: ['Run the business side', function (s) { s.set(2, true); }] } : { say: ready + ' of ' + total + ' crews can work. Fix the rest.', show: ['Clear them for me', site('clear')] };
        return lead ? { say: 'A name, a start date and the problem. That’s a call worth making.', next: ['What’s that worth?', function () { d.go('money'); }] } : { say: 'Change the numbers, then send yourself a request.', show: ['Send one for me', site('inquire')] }; },
      enter: function (a, s) { if (a === 1) to('app')(s); if (a === 2) to('cost')(s); },
      hear: function (k, x, s) { if (k === 'crews') { var was = ready; ready = x.ready; total = x.total; gate(); s.coach(); if (ready === total && was < total && s.small() && s.act === 1) setTimeout(function () { var g = $('[data-gate]', st); if (g) d.ov.scrollTo({ top: d.y(g) - 160, behavior: still ? 'auto' : 'smooth' }); }, 500); } if (k === 'sum') { ['wk', 'rt', 'hr', 'dy'].forEach(function (i) { val[i] = x[i]; }); var on = document.activeElement; if (s.act === 2 && !(on && on.hasAttribute('data-num'))) s.rail(); } if (k === 'lead') { lead = x; s.rail(); s.coach(); if (s.small() && s.act === 2) setTimeout(function () { var r = $('.st-desk', st); if (r) d.ov.scrollTo({ top: d.y(r) - 140, behavior: still ? 'auto' : 'smooth' }); }, 900); } if (k === 'outside') s.says('That link leaves the demonstration, so it’s switched off here.'); },
      reset: function () { ready = 1; lead = null; door = 'help'; val = { wk: 30, rt: 52.39, hr: 10, dy: 4 }; } });
    d.todo = { who: to('who') }; d.S = S;
    function gate() { var g = $('[data-gate]', st); if (!g) return; g.style.setProperty('--open', ready === total ? 1 : Math.max(0, ready - 1) * .1); g.classList.toggle('open', ready === total); $('[data-gate-t]', g).textContent = ready === total ? 'Boots on the ground.' : ready + ' of ' + total + ' crews cleared'; }
    st.addEventListener('input', function (e) { var k = e.target.getAttribute('data-num'); if (!k) return; var n = N.filter(function (x) { return x[0] === k; })[0], o = {}; val[k] = o[k] = +e.target.value; e.target.style.setProperty('--v', (val[k] - n[2]) / (n[3] - n[2]) * 100 + '%'); e.target.previousElementSibling.textContent = n[5](val[k]); S.ready('site').then(function (w) { if (!w) return; var r = w.document.getElementById('cost').getBoundingClientRect(); if (r.top > w.innerHeight * .6 || r.bottom < 100) w.__demo.go('cost'); w.demoSet(o); }); });
    st.addEventListener('click', function (e) { var b = e.target.closest('[data-door]'); if (!b) return; door = b.getAttribute('data-door'); S.rail(); S.ready('site').then(function (w) { if (w) { w.demoSet({ door: door }); w.__demo.go('start'); } }); });
    Picker(d, PICK.crew);
  }

  /* ---------- what we can build, by industry: [name, line, customers see, team can, you control] ---------- */
  var PICK = {
    buck: [
      ['Restaurant', 'Dinner rush with nobody stuck on the phone.', 'A menu that takes the order, suggests the side and gives an honest wait time.', 'Work from one screen in the kitchen, with every change and allergy spelled out.', 'Prices, hours, sold-out items and specials, from wherever you’re standing.'],
      ['Bar', 'Fill the slow night. Survive the busy one.', 'Tonight’s band, tonight’s special and food they can order from the stool.', 'Pour drinks while food tickets go straight to the kitchen.', 'The events calendar, happy hour and a last-call switch.'],
      ['Food truck', 'Sell out on purpose.', 'Where you’re parked today, what’s left, and a button to order ahead.', 'Hand out names and times instead of facing a crowd.', 'Your location, your menu and a sold-out button for each item.'],
      ['Caterer', 'Quote the party before somebody else does.', 'Packages, open dates and a request form that asks the right questions.', 'See every event in one list with headcount, status and notes.', 'Blocked dates, minimums, packages and deposits.'],
      ['Coffee shop', 'The line moves before they walk in.', 'Yesterday’s drink again in two taps, paid and waiting.', 'Make drinks in order, with every swap spelled out.', 'What’s out, what’s seasonal and how many orders you’ll take at 7:30.'],
      ['Brewery', 'The tap list is always right.', 'What’s pouring now and what’s coming Friday.', 'Keep private parties and club pickups in one list.', 'Change a keg once. The website and the screen on the wall both follow.']],
    chj: [
      ['Custom homes', 'Sell the next one before you finish this one.', 'The house before it exists, on their land, in their light.', 'Keep selections, change orders and progress photos on one page per client.', 'Photos, words, questions and which homes you show.'],
      ['Remodeling', 'Show them the after while they’re still living in the before.', 'Their kind of kitchen, before and after, with a line they can drag.', 'Start every estimate with photos, measurements and a budget already filled in.', 'New project photos, posted from the jobsite.'],
      ['Roofing and siding', 'Be the first call after the storm.', 'A color and material picker, with a price range before they call.', 'Sort storm requests by address, damage and photos.', 'Material prices, changed once and carried into every estimate.'],
      ['Concrete and dirt work', 'Quit driving out to jobs you’d never take.', 'Size and location in, ballpark price out.', 'See yardage, access and site photos before anyone starts a truck.', 'Your minimum, your service area and your open weeks.'],
      ['Land and lots', 'Help them picture a house on it.', 'A map of what’s for sale and what could sit on each lot.', 'Tie every inquiry to the lot they liked.', 'Mark a lot sold once and it’s sold everywhere.'],
      ['Commercial', 'Get on the short list.', 'Your past work, sorted by the kind of building they need.', 'Track bid invitations, documents and deadlines in one place.', 'Licenses, bonding and safety records, always current.']],
    crew: [
      ['Trucking', 'What does a parked truck cost you?', 'A quote request that asks for the lane, the load and the date.', 'See driver files and permits with the expired one on top.', 'Rates, lanes and who gets the alert.'],
      ['Heating and air', 'What does a dead rooftop unit cost your customer?', 'Pick a problem, pick a window, get a confirmation.', 'Work today’s jobs in order, with the history of every unit.', 'Service area, after-hours rates and maintenance reminders.'],
      ['Dental', 'What does an empty chair cost you?', 'Open times they can take right now.', 'Fill a cancellation from the waiting list instead of the phone.', 'Hours, providers and which visits can be booked online.'],
      ['Equipment rental', 'What does a broken loader cost your customer?', 'What’s available, for which days, at what rate.', 'Check machines out and in with photos and hours.', 'Rates, deposits and what’s down for repair.'],
      ['Property', 'What does an empty unit cost you?', 'See it, ask about it, apply for it.', 'Sort maintenance requests by how urgent they are, with photos.', 'Rent, dates and open units, updated once.'],
      ['Manufacturing', 'What does a stopped line cost you?', 'A quote form that asks for the drawing first.', 'See every order, what stage it’s in and what’s holding it.', 'Lead times, minimums and who approves what.']]
  };

  /* ---------- the pitches on the page ---------- */
  var INIT = { chj: initChj, buck: initBuck, crew: initCrew }, raf = 0, quiet = 0;
  var barH = function (d) { return $('.dk-bar', d).offsetHeight; };
  // Everything that does something of its own. A click anywhere else in an open pitch folds it away again.
  var LIVE = 'a,button,input,select,textarea,label,iframe,form,.dk-bar,.dk-f,.st-tabs,.st-coach,.st-body,.st-caps,.dk-calc,.dk-out,.dk-pick,.chj-lens,.chj-stages,.app-s,.app-v';
  decks.forEach(function (d) {
    var ov = d.ov = d.parentNode, home = null, closing = 0, opened = 0, rolled = 0, press = null, key = d.getAttribute('data-deck'), nav = $$('.dk-bar [data-go]', d), parts = $$('[data-part]', d), cards = $$('[data-reel="' + key + '"] [data-card]'), more = $('[data-on]', d), line = $('.dk-line', d), names = nav.map(function (b) { return b.textContent; });
    var row = $('[data-reel="' + key + '"] .rl-t');
    // The panel scrolls, not the page: where an element sits inside the panel.
    var edge = function () { return ov.getBoundingClientRect().top + ov.clientTop; };
    d.y = function (el) { return ov.scrollTop + el.getBoundingClientRect().top - edge(); };
    d.tick = []; d.load = []; d.start = {}; d.at = -1;
    // How far a held film has played: 0 when it settles into place, 1 when the page carries it off again.
    d.prog = function (el) { var st = el.firstElementChild, r = el.getBoundingClientRect(), top = parseFloat(getComputedStyle(st).top) || 0; return clamp((top + edge() - r.top) / Math.max(1, r.height - st.offsetHeight)); };
    d.sees = function (el) { var r = el.getBoundingClientRect(); return r.height > 0 && r.bottom > 0 && r.top < innerHeight; };
    d.toPin = function (el, p) { var st = el.firstElementChild, top = parseFloat(getComputedStyle(st).top) || 0; ov.scrollTo({ top: d.y(el) - top + (el.offsetHeight - st.offsetHeight) * p, behavior: 'instant' }); wake(); };
    d.to = function (el, gap) { ov.scrollTo({ top: Math.max(0, d.y(el) - barH(d) - (gap || 0)), behavior: still ? 'instant' : 'smooth' }); };
    d.capSet = function (caps, x) { var n = 0; caps.forEach(function (c, i) { if (x >= +c.getAttribute('data-cap')) n = i; }); if (d.cap === n) return; d.cap = n; caps.forEach(function (c, i) { c.classList.toggle('on', i === n); c.classList.toggle('was', i < n); }); };
    function has(b, n) { return b.getAttribute('data-go') + (b.hasAttribute('data-to') ? '.' + b.getAttribute('data-to') : '') === n; }
    function mark(i) {
      d.at = i; nav.forEach(function (b, n) { if (n === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); cards.forEach(function (c, n) { c.setAttribute('aria-expanded', n === i); });
      line.hidden = i !== 0; $('b', more).textContent = names[(i + 1) % names.length];
      var ol = $('.dk-bar ol', d); if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: nav[i].parentNode.offsetLeft - ol.clientWidth / 2 + nav[i].offsetWidth / 2, behavior: still ? 'auto' : 'smooth' });
    }
    // The three sides of the live demonstration can be switched inside it; the bar keeps up.
    d.sync = function (n) { if (d.hidden || nav[d.at].getAttribute('data-go') !== 'stage' || has(nav[d.at], 'stage.' + n)) return; for (var i = 0; i < nav.length; i++) if (has(nav[i], 'stage.' + n)) return mark(i); };
    // One part of the pitch at a time. It opens above the page, which stays exactly where it is.
    d.show = function (i, o) {
      if (closing) return;
      var fresh = d.hidden, b = nav[i], part = b.getAttribute('data-go'), act = b.getAttribute('data-to'), todo = b.getAttribute('data-do');
      if (fresh) { home = { y: scrollY, x: row.scrollLeft, el: o }; opened = performance.now(); d.hidden = false; ov.classList.toggle('kb', !!o && !d.byHand); root.classList.add('pitch-open'); ov.showModal(); } else d.letGo();
      parts.forEach(function (p) { p.hidden = p.getAttribute('data-part') !== part; }); mark(i); d.classList.toggle('one', part !== 'story');
      if (part === 'story') d.load.forEach(function (f) { f(); }); if (d.start[part]) d.start[part](); if (act != null && d.act !== +act) d.setAct(+act);
      if (!fresh && !still && d.animate) d.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.16,1,.3,1)' });
      ov.scrollTop = 0; if (fresh) $('.dk-back', d).focus({ preventScroll: true });
      clearTimeout(d.later); if (todo) d.later = setTimeout(function () { if (!d.hidden && d.at === i) d.todo[todo](d.S); }, still ? 60 : 900);
      wake();
    };
    d.go = function (n) { for (var i = 0; i < nav.length; i++) if (has(nav[i], n)) return d.show(i); };
    d.shut = function () { clearTimeout(d.later); d.letGo(); d.hidden = true; home = null; cards.forEach(function (c) { c.setAttribute('aria-expanded', 'false'); }); };
    // Closing plays the opening backwards, then hands back the same spot on the page, the same spot in the row and the same card.
    function done() { if (!home) return; var h = home; clearTimeout(closing); closing = 0; d.shut(); if (ov.open) ov.close(); ov.classList.remove('out'); root.classList.remove('pitch-open');
      if (Math.abs(scrollY - h.y) > .5) scrollTo({ top: h.y, behavior: 'instant' }); if (row.scrollLeft !== h.x) row.scrollTo({ left: h.x, behavior: 'instant' }); if (h.el) h.el.focus({ preventScroll: true }); }
    d.home = function () { if (!home || closing) return; if (still) return done(); ov.classList.add('out'); closing = setTimeout(done, 340); };
    ov.addEventListener('cancel', function (e) { if (e.target !== ov) return; e.preventDefault(); d.home(); });
    ov.addEventListener('close', function (e) { if (e.target === ov) done(); });
    // Escape pressed inside one of the live screens counts too.
    d.esc = function (e) { if (e.key === 'Escape' && !e.defaultPrevented && home && $$('dialog[open]').length === 1) d.home(); };
    // A plain click on the pitch, or beside it, folds it away. Controls, drags, scrolling, selected text and the second half of a double click don't.
    ov.addEventListener('scroll', function () { rolled = performance.now(); wake(); }, { passive: true });
    ov.addEventListener('keydown', function () { ov.classList.add('kb'); });
    function beside(e) { var r = ov.getBoundingClientRect(); return e.target === ov && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); }
    ov.addEventListener('pointerdown', function (e) { press = { x: e.clientX, y: e.clientY, out: beside(e), live: !!e.target.closest(LIVE), sel: String(getSelection()) }; });
    ov.addEventListener('click', function (e) { var t = performance.now(), p = press; press = null;
      if (p && p.out && beside(e) && t - opened > 500) return d.home();
      if (!p || p.live || p.sel || e.target.closest(LIVE) || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8 || t - opened < 500 || t - rolled < 200 || String(getSelection())) return; d.home(); });
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-back],[data-go],[data-cta],[data-on]'); if (!b) return;
      if (b.hasAttribute('data-back')) d.home();
      else if (b.hasAttribute('data-i')) d.show(+b.getAttribute('data-i'));
      else if (b.hasAttribute('data-on')) d.show((d.at + 1) % nav.length);
      else if (b.hasAttribute('data-go')) d.go(b.getAttribute('data-go') + (b.hasAttribute('data-to') ? '.' + b.getAttribute('data-to') : ''));
      else { var f = document.getElementById('project-form'), h = f && (f.elements.portfolio_pitch || f.appendChild(Object.assign(document.createElement('input'), { type: 'hidden', name: 'portfolio_pitch' }))); if (h) h.value = d.getAttribute('data-name') + (d.industry ? ' / ' + d.industry : ''); }
    });
    INIT[d.getAttribute('data-deck')](d);
    var pr = $('.dk-prog', d), dep = still ? [] : $$('[data-depth]', d);
    d.tick.push(function () { var H = innerHeight;
      pr.style.transform = 'scaleX(' + clamp(ov.scrollTop / Math.max(1, ov.scrollHeight - ov.clientHeight)) + ')';
      dep.forEach(function (e) { var q = e.parentNode.getBoundingClientRect(); if (q.bottom < -H || q.top > 2 * H) return; e.style.translate = '0 ' + ((q.top + q.height / 2 - H / 2) * +e.getAttribute('data-depth') * .6).toFixed(1) + 'px'; }); return false; });
    var rise = $$('[data-rise]', d); if (still || !window.IntersectionObserver) rise.forEach(function (e) { e.classList.add('in'); }); else { var io = new IntersectionObserver(function (l) { l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }); rise.forEach(function (e) { io.observe(e); }); }
  });
  // One loop for the page. It only works on pitches near the screen and stops when nothing is moving.
  function wake() { quiet = 0; if (!raf) raf = requestAnimationFrame(loop); }
  function loop(now) {
    raf = 0; var more = false, busy = false, H = innerHeight;
    decks.forEach(function (d) { if (d.hidden) return; var r = d.getBoundingClientRect(); if (r.bottom < -H || r.top > H * 1.6) return;
      d.tick.forEach(function (f) { if (f(now)) more = true; });
      if (d.film && d.film.count() && !d.full) { busy = true; var c = d.film.count(); if (c !== d.c) { d.c = c; quiet = 0; } else if (quiet > 600) d.full = true; } });
    quiet = more ? 0 : quiet + 1; if (quiet < 20 || busy) raf = requestAnimationFrame(loop);
  }
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake); wake();

  /* ---------- the rows of preview cards ---------- */
  $$('[data-reel]').forEach(function (R) {
    var t = $('.rl-t', R), li = $$('li', t), bt = $$('[data-step]', R), at = $('.rl-n b', R), d = document.getElementById('deck-' + R.getAttribute('data-reel')), q = 0, drag = null, moved = false;
    var step = function () { return li[1].offsetLeft - li[0].offsetLeft; }, room = function () { return t.scrollWidth - t.clientWidth; };
    // The card in front moves from the first to the last as the row is scrolled. Its neighbours turn away and sit behind it.
    function lay() { q = 0; var m = room(), x = t.scrollLeft, k = m > 0 ? clamp(x / m) : 0, f = k * (li.length - 1), near = Math.round(f);
      li.forEach(function (e, i) { var o = i - f, a = Math.min(3, Math.abs(o)); e.style.zIndex = 20 - Math.round(a * 4); if (!still) { e.style.setProperty('--ry', clamp(-o * 5, -11, 11).toFixed(2) + 'deg'); e.style.setProperty('--tz', (-a * 16).toFixed(1) + 'px'); } e.style.setProperty('--sh', (a * .09).toFixed(3)); });
      at.textContent = near + 1; bt[0].disabled = x < 4; bt[1].disabled = x > m - 4; }
    function ask() { if (!q) q = requestAnimationFrame(lay); }
    t.addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); lay();
    bt.forEach(function (b) { b.addEventListener('click', function () { t.scrollBy({ left: +b.getAttribute('data-step') * step() * Math.max(1, Math.floor(t.clientWidth / step()) - 1), behavior: still ? 'auto' : 'smooth' }); }); });
    // A mouse can also drag the row. Touch and trackpads scroll it on their own.
    t.addEventListener('pointerdown', function (e) { moved = false; if (e.pointerType === 'mouse' && e.button === 0) drag = [e.clientX, t.scrollLeft]; });
    addEventListener('pointermove', function (e) { if (!drag) return; var x = e.clientX - drag[0]; if (Math.abs(x) > 6) { moved = true; t.classList.add('drag'); } if (moved) t.scrollLeft = drag[1] - x; });
    addEventListener('pointerup', function () { drag = null; setTimeout(function () { t.classList.remove('drag'); moved = false; }, 0); });
    t.addEventListener('click', function (e) { var b = e.target.closest('[data-card]'); if (!b || moved) return; d.byHand = e.detail > 0; d.show(+b.getAttribute('data-card'), b); });
  });
  // The pitches fill in after the page is read, so settle on the address again (…/portfolio#buckshot-saloon).
  var to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to) to.scrollIntoView({ behavior: 'instant' });
})();
