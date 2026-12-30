/* /portfolio v62: three working applications that run on the page. Sample data only; nothing here talks to a server.
   1. CrewFirst downtime calculator: the same formula, ranges and starting numbers as the CrewFirst site.
   2. Buckshot operations: drives the same in-browser demo restaurant (window.__buck) that the Buckshot screens use.
   3. Custom Home Journey design software: the lodge film's own frames, stage by stage. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var usd = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); }, usd2 = function (n) { return '$' + n.toFixed(2); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var plural = function (n, w) { return n.toLocaleString('en-US') + ' ' + w + (n === 1 ? '' : 's'); };
  function near(el, fn, m) { if (!('IntersectionObserver' in window)) return fn(); var o = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { o.disconnect(); fn(); } }, { rootMargin: m || '500px 0px' }); o.observe(el); }
  function press(group, on) { $$('button', group).forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); }); }

  /* ---------- 1. downtime calculator ---------- */
  function downtime(el) {
    var rows = [['wk', 'Workers waiting', 1, 200, 30, String], ['rt', 'Hourly cost per worker', 15.39, 150.39, 52.39, usd2], ['hr', 'Hours a day', 4, 12, 10, String], ['dy', 'Days lost', 1, 30, 4, String]];
    el.innerHTML = '<div class="ax-bar"><i></i><b>Downtime Calculator</b><span>Your numbers, live</span><button type="button" data-reset>Reset</button></div><div class="dc"><div class="dc-in">' +
      rows.map(function (r) { return '<label class="ax-r"><span class="ax-l">' + r[1] + '</span><output></output><input type="range" name="dc-' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="1" value="' + r[4] + '"></label>'; }).join('') +
      '</div><div class="dc-out"><p class="ax-l">What waiting costs</p><output class="dc-sum"></output><p class="dc-how"></p><div class="dc-back"><p class="ax-l" id="dc-q">What if they got to work sooner?</p><div class="ax-seg" role="group" aria-labelledby="dc-q"></div><dl class="dc-two"><div><dt>Time saved</dt><dd data-t></dd></div><div><dt>Money back in the job</dt><dd data-m></dd></div></dl></div></div></div>' +
      '<p class="ax-note">Labor only. $52.39 is the average hourly cost of a construction worker with benefits (Bureau of Labor Statistics, September 2026). This is arithmetic, not a promise.</p>';
    var ins = $$('input', el), outs = $$('label output', el), sum = $('.dc-sum', el), seg = $('.ax-seg', el), pick = 'half', shown = null, raf = 0;
    function choices(d) { var a = [[1, '1 day']]; if (d > 3) a.push([Math.round(d / 2), Math.round(d / 2) + ' days', 'half']); if (d > 1) a.push([d, 'All ' + d + ' days', 'all']); return a; }
    function run() {
      var v = {}; ins.forEach(function (e, i) { var r = rows[i]; v[r[0]] = +e.value; e.style.setProperty('--v', (e.value - r[2]) / (r[3] - r[2]) * 100 + '%'); outs[i].textContent = r[5](+e.value); e.setAttribute('aria-valuetext', r[5](+e.value)); });
      var day = v.wk * v.rt * v.hr, total = day * v.dy, c = choices(v.dy), on = c.filter(function (x) { return x[2] === pick; })[0] || c[0], had = seg.contains(document.activeElement);
      seg.innerHTML = c.map(function (x) { return '<button type="button" data-p="' + (x[2] || 'one') + '" aria-pressed="' + (x === on) + '">' + x[1] + '</button>'; }).join('');
      if (had) $('[aria-pressed=true]', seg).focus({ preventScroll: true });
      $('.dc-how', el).textContent = plural(v.wk, 'worker') + ' at ' + usd2(v.rt) + ' an hour, ' + v.hr + ' hours a day, for ' + plural(v.dy, 'day') + '. That’s ' + usd(day) + ' a day.';
      $('[data-t]', el).textContent = (v.wk * v.hr * on[0]).toLocaleString('en-US') + ' crew hours'; $('[data-m]', el).textContent = usd(day * on[0]);
      sum.setAttribute('data-total', Math.round(total)); cancelAnimationFrame(raf);
      (function go() { shown = shown == null || still || Math.abs(total - shown) < Math.max(1, total * .002) ? total : shown + (total - shown) * .24; sum.textContent = usd(shown); if (shown !== total) raf = requestAnimationFrame(go); })();
    }
    el.addEventListener('input', run);
    el.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.hasAttribute('data-reset')) { ins.forEach(function (x, i) { x.value = rows[i][4]; }); pick = 'half'; run(); } else { pick = b.getAttribute('data-p'); run(); } });
    run();
  }

  /* ---------- 2. restaurant operations ---------- */
  function restaurant(el) {
    var Z = 'America/Denver', bus = window.__buck || (window.__buck = {});
    // The demo restaurant always starts at 12:10 PM, then its clock runs normally. Same rule as the Buckshot screens.
    if (bus.off == null) { var p = new Intl.DateTimeFormat('en-US', { timeZone: Z, hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()), g = function (t) { return +p.filter(function (x) { return x.type === t; })[0].value; }; bus.off = ((12 * 60 + 10) * 60 - (g('hour') * 3600 + g('minute') * 60 + g('second'))) * 1000; }
    var now = function () { return Date.now() + bus.off; }, iso = function (m) { return new Date(now() - m * 6e4).toISOString(); };
    var local = function (m) { var t = Math.ceil((now() + m * 6e4) / 3e5) * 3e5, q = {}; new Intl.DateTimeFormat('en-US', { timeZone: Z, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).forEach(function (x) { q[x.type] = x.value; }); return q.year + '-' + q.month + '-' + q.day + ' ' + q.hour + ':' + q.minute; };
    var weekday = function () { return new Date(local(0).slice(0, 10) + 'T12:00:00Z').getUTCDay(); };
    var clock = function (hm, short) { var a = hm.split(':').map(Number); return (a[0] % 12 || 12) + (short && !a[1] ? '' : ':' + ('0' + a[1]).slice(-2)) + (a[0] < 12 ? ' AM' : ' PM'); };
    var item = function (key, name, variant, options, cents, qty) { return { key: key, name: name, variant: variant, options: options, notes: '', qty: qty || 1, unitCents: cents }; };
    var n = 0, code = function () { return 'BK-' + ('00000' + Math.floor(Math.random() * 1048576).toString(16)).slice(-5).toUpperCase() + (n++ % 10); };
    var WINGS = item('appetizers--wings-bone-in-or-boneless', 'Wings (Bone-in or Boneless)', '6 wings', ['Style: Bone-in', 'Sauce: Buffalo', 'Sauce style: Tossed in sauce'], 1099), PICKLES = item('appetizers--fried-pickles', 'Fried Pickles', null, [], 999);
    function order(name, phone, items, est, extra) {
      var sub = items.reduce(function (s, i) { return s + i.unitCents * i.qty; }, 0), tax = Math.round(sub * .06), o = { id: code(), createdAt: iso(0), mode: 'confirm', pickupKind: 'asap', pickupRequested: null, name: name, phone: phone, email: null, contactPref: 'call', smsConsent: false, items: items, notes: '', subtotalCents: sub, taxRatePct: 6, taxCents: tax, totalCents: sub + tax, status: 'accepted', version: 1, acceptedAt: iso(0), prepLow: est.low, prepHigh: est.high, readyFrom: local(est.low), readyTo: local(est.high), timeChanges: 0, offerMinutes: null, offerState: null, callNeeded: false, callReason: '', calledBy: null, calledAt: null, callNote: null, acknowledgedAt: null, escalatedAt: null, closeReason: null, test: false, updatedAt: iso(0) };
      for (var k in extra || {}) o[k] = extra[k]; return o;
    }
    var box = function (on, name, description, price, cup, bowl) { return { on: on, name: name || '', description: description || '', price: price || '', cup: cup || '', bowl: bowl || '' }; };
    function seed() {
      var h = function (a, b) { return [{ open: a, close: b }]; }, est = { low: 15, high: 20 };
      return { ordering: { enabled: true, carryOutEnabled: true, orderAheadEnabled: true, pausedUntil: null, leadMinutes: 20, daysAhead: 7, taxRatePct: 6, lastOrderMinutesBeforeClose: 60, hours: { 0: h('08:00', '20:00'), 1: h('11:00', '20:00'), 2: h('11:00', '20:00'), 3: h('11:00', '20:00'), 4: h('11:00', '23:00'), 5: h('11:00', '23:00'), 6: h('08:00', '23:00') }, manualPause: false, prepOptions: [{ low: 10, high: 15 }, { low: 15, high: 20 }, { low: 20, high: 30 }, { low: 45, high: 45 }], longWaitMinutes: 45, escalateAfterMinutes: 5, maxOrdersPer15: 6, readyText: false, orderingMode: 'confirm', currentEstimate: est, emailVerifiedAt: 'in this demonstration', smsVerifiedAt: null },
        pause: { paused: false, by: null, at: null },
        specials: { v: 2, deals: box(true, '', '4 Smashburgers with Cheese, 4 Chicken Sandwiches with Cheese, Chicken Strip Shareable, or Appetizer Shareable. Each order comes with a free drinks, and side of tots, fries, or onion rings.', 'Only $25 each'), today: box(true, 'Smoked Brisket Plate', 'Sliced brisket, tots and slaw. Sample special for this demonstration.', '$17'), soup: box(true, 'Green Chile', 'Made this morning.', '', '$6', '$10'), extra: box(false, 'Something New') },
        events: [{ id: 'dollar-wing-saturday', title: '$1 Wing Saturday', short: '$1 Wings', blurb: '$1 wings every Saturday at the Buck. Ask your server for details.', kind: 'weekly', weekday: 6, date: null, active: true }], off: [], keys: {},
        orders: [order('Riley P.', '+13075550118', [WINGS, PICKLES], est, { createdAt: iso(9), acknowledgedAt: iso(8), readyFrom: local(5), readyTo: local(10) }), order('Jordan M.', '+13075550163', [item('entrees--18-oz-ribeye', '18 oz Ribeye', null, ['Cook temp: Medium rare'], 5000)], est, { createdAt: iso(24), acknowledgedAt: iso(23), status: 'ready', prepLow: null, prepHigh: null, readyFrom: local(-5), readyTo: local(0) })], inquiries: [{ id: 'INQ-7KTM4W', category: 'ranchers', createdAt: iso(95), updatedAt: iso(95), status: 'New', notes: '', name: 'Casey R. (sample)', phone: '(307) 555-0177', email: '', date: local(12 * 1440).slice(0, 10), endDate: '', datesEstimate: true, people: 22, peopleEstimate: true, location: 'Sample ranch, north of town', plan: 'Branding day. Breakfast burritos early, burgers at noon.', dietary: 'One person can\'t have dairy.' }] };
    }
    var NEXT = [
      ['Avery T.', '+13075550121', function () { return [item('wolf-creek--beach-burger', 'Beach Burger', null, ['Cook temp: Medium', 'Side: Onion Rings (Saloon Side)'], 2300)]; }],
      ['Morgan K.', '+13075550134', function () { return [item('signature-burgers--flexin-texan', 'Flexin\' Texan', null, ['Side: Tater Tots'], 1900), PICKLES]; }],
      ['Quinn D.', '+13075550147', function () { return [item('entrees--indian-taco', 'Indian Taco', null, [], 1700, 2)]; }],
      ['Parker S.', '+13075550156', function () { return [WINGS]; }]], turn = 0;

    el.innerHTML = '<div class="ax-bar"><i></i><b>Restaurant Operations</b><span>Sample orders, sample customers</span><button type="button" data-reset>Reset</button></div><div class="ro"><div class="ro-ctl">' +
      '<button type="button" class="ro-sw" role="switch" data-sw><i aria-hidden="true"></i><span><b>Online takeout</b><small></small></span></button>' +
      '<div><h4>Today’s ordering hours</h4><div class="ro-hrs"><label>Opens<select data-h="open">' + [8, 9, 10, 11, 12, 13, 14, 15, 16].map(function (h) { var v = ('0' + h).slice(-2) + ':00'; return '<option value="' + v + '">' + clock(v) + '</option>'; }).join('') + '</select></label><label>Closes<select data-h="close">' + [17, 18, 19, 20, 21, 22, 23].map(function (h) { return '<option value="' + h + ':00">' + clock(h + ':00') + '</option>'; }).join('') + '</select></label></div></div>' +
      '<div class="ro-pick"><h4>Pickup time customers see</h4><div class="ax-seg" role="group" aria-label="Pickup time">' + [[10, 15], [15, 20], [20, 30], [45, 45]].map(function (e) { return '<button type="button" data-lo="' + e[0] + '" data-hi="' + e[1] + '">' + (e[0] === e[1] ? e[0] : e[0] + '–' + e[1]) + ' min</button>'; }).join('') + '</div></div></div>' +
      '<div class="ro-q"><div class="ro-qh"><h4>Kitchen</h4><button type="button" class="ax-ghost" data-add>Send a sample order</button></div><div class="ro-list" tabindex="0" role="region" aria-label="Kitchen orders"></div><p class="ro-tally"><span>Orders taken without a phone call</span><b></b></p></div>' +
      '<div class="ro-cust"><h4>What customers see</h4><p class="ro-st" role="status"></p><div class="ro-ph"><button type="button"><span>Tap to order</span></button></div></div></div>' +
      '<p class="ax-note">Buckshot’s own ordering page on sample data in your browser. Nothing here reaches the restaurant.</p>';
    var sw = $('[data-sw]', el), list = $('.ro-list', el), st = $('.ro-st', el), ph = $('.ro-ph', el), pick = $('.ro-pick .ax-seg', el), add = $('[data-add]', el), hs = $$('select', el), frame = null, taken = 0, seen = {}, first = true;
    var deck = document.getElementById('deck-buck'), oldSet = bus.set, oldNav = bus.nav;
    function state() { if (!bus.json) { bus.json = JSON.stringify(seed()); } return JSON.parse(bus.json); }
    function ping() { $$('iframe').forEach(function (f) { if (f.src.indexOf('/buck-demo/') < 0) return; try { var w = f.contentWindow; w.dispatchEvent(new w.Event('pageshow')); } catch (e) {} }); }
    // One sample restaurant for the whole page. An open Buckshot showcase keeps its own story going; this app just stays in step.
    bus.set = function (json, kind, x) { bus.json = json; if (deck && !deck.hidden && oldSet) oldSet(json, kind, x); ping(); draw(); };
    bus.nav = function (h) { if (deck && !deck.hidden && oldNav) return oldNav(h); if (frame && frame.contentWindow.__demo && !/^\/(kitchen|admin)/.test(h)) frame.contentWindow.__demo.go(h); };
    var oldNote = bus.note; bus.note = function () { if (deck && !deck.hidden && oldNote) oldNote(); };
    function change(kind, fn) { var s = state(); fn(s); bus.set(JSON.stringify(s), kind, '{}'); }
    function status(s) {
      var o = s.ordering, h = (o.hours[weekday()] || [])[0], t = local(-4.99).slice(11); if (!o.enabled) return [0, 'Ordering is off']; if (s.pause.paused) return [0, 'Ordering is paused'];
      if (o.pausedUntil && o.pausedUntil > local(0)) return [0, 'Ordering is paused']; if (!h) return [0, 'Closed today'];
      if (t < h.open) return [0, 'Opens at ' + clock(h.open, 1)]; var c = h.close.split(':').map(Number), m = c[0] * 60 + c[1] - o.lastOrderMinutesBeforeClose, a = t.split(':').map(Number); if (a[0] * 60 + a[1] > m) return [0, 'Closed for today'];
      var e = o.currentEstimate; return [1, 'Open. Ready in ' + (e.low === e.high ? e.low : e.low + '–' + e.high) + ' min'];
    }
    var step = function (o) { return o.status === 'ready' ? 'ready' : o.acknowledgedAt ? 'cook' : 'new'; }, DO = { new: ['New order', 'Accept', 'got-it'], cook: ['Cooking', 'Mark ready', 'ready'], ready: ['Ready', 'Picked up', 'collected'] };
    function draw() {
      var s = state(), a = status(s), o = s.ordering, h = (o.hours[weekday()] || [{}])[0], open = s.orders.filter(function (x) { return x.status === 'accepted' || x.status === 'ready'; });
      sw.setAttribute('aria-checked', String(o.enabled && !s.pause.paused)); $('small', sw).textContent = o.enabled && !s.pause.paused ? 'On. Orders can come in.' : 'Off. The kitchen gets a break.';
      hs[0].value = h.open || ''; hs[1].value = h.close || ''; $$('button', pick).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-lo') === o.currentEstimate.low && +b.getAttribute('data-hi') === o.currentEstimate.high)); });
      st.textContent = a[1]; st.classList.toggle('off', !a[0]); add.disabled = !a[0]; add.textContent = a[0] ? 'Send a sample order' : 'No new orders';
      var rank = { new: 0, cook: 1, ready: 2 }; open.sort(function (x, y) { return rank[step(x)] - rank[step(y)] || (x.createdAt < y.createdAt ? 1 : -1); });
      var had = list.contains(document.activeElement) && document.activeElement !== list && document.activeElement.closest('[data-id]'); had = had && had.getAttribute('data-id');
      list.innerHTML = open.length ? open.map(function (x) { var k = step(x), d = DO[k], fresh = !first && !seen[x.id]; return '<article class="ro-t' + (fresh ? ' in' : '') + '" data-s="' + k + '" data-id="' + esc(x.id) + '"><header><b>' + esc(x.name) + '</b> ' + d[0] + '<span>' + usd2(x.totalCents / 100) + '</span></header><ul>' + x.items.map(function (i) { var v = [i.variant].concat(i.options.map(function (t) { return t.split(': ').pop().replace(' (Saloon Side)', ''); }), i.notes).filter(Boolean).join(', '); return '<li><b>' + i.qty + ' × ' + esc(i.name.replace(' (Bone-in or Boneless)', '')) + '</b>' + (v ? ' ' + esc(v) : '') + '</li>'; }).join('') + '</ul><footer>Pickup ' + (x.readyFrom ? clock(x.readyFrom.slice(11)) : 'soon') + '<button type="button" data-do="' + d[2] + '" aria-label="' + d[1] + ': ' + esc(x.name) + '">' + d[1] + '</button></footer></article>'; }).join('') : '<p class="ro-none">' + (a[0] ? 'All caught up. Send an order, or place one on the phone.' : 'Quiet kitchen. No orders while takeout is closed.') + '</p>';
      s.orders.forEach(function (x) { if (!seen[x.id]) { seen[x.id] = 1; taken++; } }); first = false; $('.ro-tally b', el).textContent = taken;
      if (had) { var b = $('[data-id="' + had + '"] button', list) || $('button', list) || list; b.focus({ preventScroll: true }); }
    }
    function send() { var s = state(); if (!status(s)[0]) return; var x = NEXT[turn++ % NEXT.length]; change('sample', function (s) { s.orders.unshift(order(x[0], x[1], x[2](), s.ordering.currentEstimate)); }); list.scrollTop = 0; }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b === sw) change('ordering', function (s) { var on = s.ordering.enabled && !s.pause.paused; s.ordering.enabled = !on; if (!on) { s.pause = { paused: false, by: null, at: null }; s.ordering.pausedUntil = null; } });
      else if (b === add) { touched = true; send(); }
      else if (b.hasAttribute('data-lo')) change('estimate', function (s) { s.ordering.currentEstimate = { low: +b.getAttribute('data-lo'), high: +b.getAttribute('data-hi') }; });
      else if (b.hasAttribute('data-do')) { touched = true; var id = b.closest('[data-id]').getAttribute('data-id'), act = b.getAttribute('data-do'); change(act, function (s) { var o = s.orders.filter(function (x) { return x.id === id; })[0]; if (!o) return; if (act === 'got-it') o.acknowledgedAt = iso(0); else o.status = act; o.version++; o.updatedAt = iso(0); }); }
      else if (b.hasAttribute('data-reset')) { taken = 0; seen = {}; first = true; turn = 0; bus.set(JSON.stringify(seed()), 'reset', '{}'); if (frame) frame.contentWindow.location.reload(); rest(); }
      else if (b.parentNode === ph) { load(); ph.classList.add('live'); }
    });
    el.addEventListener('change', function (e) { var k = e.target.getAttribute('data-h'); if (k) change('ordering', function (s) { var d = weekday(), h = (s.ordering.hours[d] || [{ open: '11:00', close: '20:00' }])[0]; h[k] = e.target.value; s.ordering.hours[d] = [h]; }); });
    // The customer's page only takes the finger or the wheel after a tap, and gives it back when you tap away.
    function rest() { ph.classList.remove('live'); }
    document.addEventListener('pointerdown', function (e) { if (!ph.contains(e.target)) rest(); }); 
    if (matchMedia('(hover:hover)').matches) ph.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') rest(); });
    function fit() { if (!frame) return; var w = ph.clientWidth, k = w / 390; frame.style.width = '390px'; frame.style.height = Math.ceil(ph.clientHeight / k) + 'px'; frame.style.transform = 'scale(' + k + ')'; }
    function load() { if (frame) return; frame = document.createElement('iframe'); frame.title = 'Buckshot’s online ordering page, on sample data'; frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms'); frame.src = '/assets/decks/buck-demo/?view=order';
      // A switch flipped while this page is still starting up would be missed, so tell it again once it is listening.
      frame.addEventListener('load', function () { [0, 300, 900, 2000, 4000].forEach(function (t) { setTimeout(ping, t); }); }); ph.prepend(frame); fit(); if (window.ResizeObserver) new ResizeObserver(fit).observe(ph); else addEventListener('resize', fit); }
    if (deck) deck.parentNode.addEventListener('close', function () { ping(); draw(); });
    var touched = false;
    draw(); near(el, load); near(list, function () { setTimeout(function () { if (!touched && taken < 3) send(); }, 2600); }, '-20% 0px');
  }

  /* ---------- 3. design software ---------- */
  function home(el) {
    var F = '/assets/decks/chj/l/', IMG = '/assets/decks/chj-demo/img/', url = function (n) { return F + ('00' + n).slice(-3) + '.webp'; };
    var S = ['Sketch', 'Design', '3D render', 'Blueprint', 'Review'], at = 0, pics = {}, pins = [], result = {}, signed = false, room = 'out';
    var ZONES = [[.0, .27, 'Great room window wall'], [.27, .56, 'Entry and roofline'], [.56, 1, 'Garage wing']];
    el.innerHTML = '<div class="ax-bar"><i></i><b>Home Design Studio</b><span>Demonstration home</span><button type="button" data-reset>Reset</button></div><ol class="hd-steps">' + S.map(function (s, i) { return '<li><button type="button" data-s="' + i + '">' + s + '</button></li>'; }).join('') + '</ol><div data-stage></div><div class="hd-c"></div><p class="ax-note">Demonstration only. Nothing here is an engineering certification. On a real project, a licensed engineer reviews and stamps the plans.</p>';
    var stage = $('[data-stage]', el), ctl = $('.hd-c', el), run = 0;
    function pic(n) { if (!pics[n]) { var i = pics[n] = new Image(); i.decoding = 'async'; i.onload = function () { i.ok = 1; if (paintNow) paintNow(); }; i.src = url(n); } return pics[n]; }
    var paintNow = null;
    // A run of film frames under one slider. You can also drag the picture itself.
    function reel(a, b, start, label, say, auto) {
      stage.innerHTML = '<div class="hd-v grab"><canvas width="1280" height="720" role="img" aria-label="' + say[0] + '"></canvas></div>';
      ctl.innerHTML = '<p><b>' + say[0] + '</b>' + say[1] + '</p><label class="ax-r"><span class="ax-l">' + label + '</span><input type="range" min="0" max="100" value="' + start + '" step="1"></label>' + next();
      var v = $('.hd-v', stage), cv = $('canvas', v), g = cv.getContext('2d'), r = $('input', ctl), x = start, me = ++run;
      for (var i = a; i <= b; i++) pic(i);
      function paint() { if (me !== run) return; var f = a + (b - a) * x / 100, n = Math.floor(f), t = f - n, p = null, k; for (k = n; k >= a && !p; k--) if (pic(k).ok) p = pic(k); for (k = n + 1; k <= b && !p; k++) if (pic(k).ok) p = pic(k); if (!p) return; g.globalAlpha = 1; g.drawImage(p, 0, 0, 1280, 720); if (t > .02 && n + 1 <= b && pic(n + 1).ok && pic(n).ok) { g.globalAlpha = t; g.drawImage(pic(n + 1), 0, 0, 1280, 720); g.globalAlpha = 1; } }
      function set(z) { x = clamp(z, 0, 100); r.value = x; r.style.setProperty('--v', x + '%'); paint(); }
      paintNow = paint; var play = auto && !still, t0 = 0; set(play ? 0 : start);
      r.addEventListener('input', function () { play = false; set(+r.value); });
      drag(v, function (e, d) { play = false; set(d.from + (e.clientX - d.x) / v.clientWidth * 130); }, function () { return x; });
      if (play) near(v, function () { requestAnimationFrame(function go(t) { if (!play || me !== run) return; t0 = t0 || t; var k = clamp((t - t0) / auto, 0, 1); set(100 * k * k * (3 - 2 * k)); if (k < 1) requestAnimationFrame(go); }); }, '-10% 0px');
    }
    // Sideways drags belong to the picture. Up and down still scrolls the page.
    function drag(v, move, from) { var d = null; v.addEventListener('pointerdown', function (e) { if (e.button) return; d = { x: e.clientX, from: from ? from() : 0 }; try { v.setPointerCapture(e.pointerId); } catch (x) {} if (!from) move(e, d); }); v.addEventListener('pointermove', function (e) { if (d) move(e, d); }); ['pointerup', 'pointercancel'].forEach(function (n) { v.addEventListener(n, function () { d = null; }); }); }
    function next() { return '<button type="button" class="ax-btn" data-s="' + (at + 1) + '">Next: ' + S[at + 1] + '</button>'; }
    function compare() {
      run++; paintNow = null; var out = room === 'out', A = out ? url(51) : IMG + 'kitchen-conventional.jpg', B = out ? url(162) : IMG + 'kitchen-yours.jpg';
      stage.innerHTML = '<div class="hd-v hd-cmp grab" style="--x:50%"><img src="' + A + '" alt="' + (out ? 'The empty lot by the lake' : 'A conventional kitchen') + '"><img src="' + B + '" alt="' + (out ? 'Photorealistic rendering of the finished lodge on the same lot' : 'The same kitchen, customized') + '"><div class="hd-line"></div><span class="hd-tag l">' + (out ? 'Your land' : 'Conventional') + '</span><span class="hd-tag r">' + (out ? 'Your home' : 'Yours') + '</span></div>';
      ctl.innerHTML = '<p><b>See it before it exists.</b>Drag across the picture.</p><div class="ax-seg" role="group" aria-label="View"><button type="button" data-room="out" aria-pressed="' + out + '">Outside</button><button type="button" data-room="in" aria-pressed="' + !out + '">Kitchen</button></div><label class="ax-r"><span class="ax-l">Compare</span><input type="range" min="0" max="100" value="50"></label>' + next();
      var v = $('.hd-v', stage), r = $('input', ctl), set = function (x) { x = clamp(x, 0, 100); r.value = x; r.style.setProperty('--v', x + '%'); v.style.setProperty('--x', x + '%'); }; set(50);
      r.addEventListener('input', function () { set(+r.value); }); drag(v, function (e) { var b = v.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100); });
    }
    function dots() { return pins.map(function (p, i) { return '<span class="hd-pin" style="left:' + p.x * 100 + '%;top:' + p.y * 100 + '%">' + (i + 1) + '</span>'; }).join(''); }
    function blueprint() {
      run++; paintNow = null; stage.innerHTML = '<div class="hd-v pin" style="--lx:32%;--ly:52%"><img src="' + url(23) + '" alt="Architectural line drawing of the lodge on blueprint paper"><img class="hd-lit" src="' + url(162) + '" alt=""><div data-dots>' + dots() + '</div></div>';
      function words() { ctl.innerHTML = '<p role="status"><b>Mark it up.</b>' + (pins.length ? plural(pins.length, 'note') + ' will go to review with the plan.' : 'Move across the plan to see the home behind it. Tap to flag a spot for the engineer.') + '</p>' + (pins.length < 3 ? '<button type="button" class="ax-ghost" data-flag>Flag for me</button>' : '') + (pins.length ? '<button type="button" class="ax-ghost" data-clear>Clear notes</button>' : '') + next(); }
      words(); var v = $('.hd-v', stage), from = null, b;
      function pos(e) { b = v.getBoundingClientRect(); return [clamp((e.clientX - b.left) / b.width, .03, .97), clamp((e.clientY - b.top) / b.height, .05, .95)]; }
      function light(e) { var p = pos(e); v.style.setProperty('--lx', p[0] * 100 + '%'); v.style.setProperty('--ly', p[1] * 100 + '%'); return p; }
      v.addEventListener('pointermove', light); v.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; light(e); });
      v.addEventListener('click', function (e) { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8) return; var p = light(e); flag(p[0], p[1]); });
      function flag(x, y) { if (pins.length >= 3) return; pins.push({ x: x, y: y, z: ZONES.filter(function (z) { return x >= z[0] && x < z[1]; })[0][2] }); signed = false; result = {}; $('[data-dots]', v).innerHTML = dots(); words(); }
      blueprint.flag = function () { flag([.3, .43, .74][pins.length], [.5, .38, .62][pins.length]); }; blueprint.clear = function () { pins = []; result = {}; signed = false; $('[data-dots]', v).innerHTML = ''; words(); };
    }
    function review() {
      run++; paintNow = null;
      var L = [['Foundation', 'Footings and slab'], ['Framing', 'Walls, beams and roof loads'], ['Openings', 'Window and door headers']].concat(pins.map(function (p, i) { return ['Note ' + (i + 1), p.z]; }));
      function show() {
        var ok = L.filter(function (l, i) { return result[i] === 'ok'; }).length, chg = L.filter(function (l, i) { return result[i] === 'chg'; }).length, k = document.activeElement, id = k && el.contains(k) && k.getAttribute('data-k');
        stage.innerHTML = '<div class="hd-rev"><div class="hd-th"><img src="' + url(23) + '" alt="The blueprint under review">' + dots() + (signed ? '<div class="hd-stamp">DEMO SIGN-OFF<small>Not an engineering certification</small></div>' : '') + '</div><ul class="hd-list">' + L.map(function (l, i) { return '<li><span>' + l[0] + '<small>' + l[1] + '</small></span><div class="ax-seg" role="group" aria-label="' + l[0] + ', ' + l[1] + '"><button type="button" data-r="ok" data-i="' + i + '" data-k="o' + i + '" aria-pressed="' + (result[i] === 'ok') + '">Approve</button><button type="button" data-r="chg" data-i="' + i + '" data-k="c' + i + '" aria-pressed="' + (result[i] === 'chg') + '">Change</button></div></li>'; }).join('') + '</ul></div>';
        ctl.innerHTML = '<p role="status"><b>' + (signed ? 'Demo complete.' : 'You’re the engineer.') + '</b>' + (signed ? 'Napkin to sign-off, in one place.' : chg ? plural(chg, 'change') + ' requested. It goes back to the designer.' : ok + ' of ' + L.length + ' approved.') + '</p>' + (chg ? '<button type="button" class="ax-ghost" data-k="back" data-s="3">Back to blueprint</button>' : '') + (signed ? '<button type="button" class="ax-ghost" data-k="again" data-reset>Start over</button>' : '<button type="button" class="ax-btn" data-k="sign" data-sign' + (ok === L.length ? '' : ' disabled') + '>Demo sign-off</button>');
        if (id) { var n = $('[data-k="' + id + '"]', el) || $('[data-k=again]', el); if (n) n.focus({ preventScroll: true }); }
      }
      review.show = show; show();
    }
    function go(n) {
      at = n; $$('.hd-steps button', el).forEach(function (b, i) { if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (n === 0) reel(0, 13, 100, 'Draw', ['It starts on a napkin.', 'Drag to draw it.'], 2600);
      else if (n === 1) reel(101, 119, 55, 'Take it apart', ['The sketch becomes a structure.', 'Drag to turn it and lift off the roof, frame and foundation.'], 2400);
      else if (n === 2) compare(); else if (n === 3) blueprint(); else review();
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-reset')) { pins = []; result = {}; signed = false; room = 'out'; go(0); }
      else if (b.hasAttribute('data-s')) { var inCtl = ctl.contains(b); go(+b.getAttribute('data-s')); if (inCtl) $('.hd-steps [aria-current]', el).focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-room')) { room = b.getAttribute('data-room'); compare(); $('[data-room=' + room + ']', ctl).focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-flag')) { blueprint.flag(); ($('[data-flag]', ctl) || $('[data-clear]', ctl)).focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-clear')) { blueprint.clear(); $('[data-flag]', ctl).focus({ preventScroll: true }); }
      else if (b.hasAttribute('data-r')) { result[b.getAttribute('data-i')] = b.getAttribute('data-r'); signed = false; review.show(); }
      else if (b.hasAttribute('data-sign')) { signed = true; review.show(); }
    });
    near(el, function () { go(0); });
  }

  /* ---------- studio: stills open in the same kind of overlay as the films ---------- */
  function pictures() {
    var dlg, opener, y;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-picture]'); if (!b) return;
      if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'px-pic'; dlg.setAttribute('aria-labelledby', 'px-pic-t'); dlg.innerHTML = '<header><h2 id="px-pic-t"></h2><button type="button" aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><img alt="">'; document.body.appendChild(dlg);
        dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('button')) dlg.close(); });
        dlg.addEventListener('close', function () { if (Math.abs(scrollY - y) > .5) scrollTo({ top: y, behavior: 'instant' }); if (opener) opener.focus({ preventScroll: true }); }); }
      opener = b; y = scrollY; var i = $('img', b); $('h2', dlg).textContent = b.getAttribute('data-title'); $('img', dlg).src = b.getAttribute('data-picture'); $('img', dlg).alt = i.alt; dlg.showModal(); $('button', dlg).focus({ preventScroll: true });
    });
    if (matchMedia('(max-width:760px)').matches) $$('.st4 [data-phone]').forEach(function (b) { b.setAttribute('data-collab-video', b.getAttribute('data-phone')); });
  }

  var A = { downtime: downtime, restaurant: restaurant, home: home };
  $$('[data-app-id]').forEach(function (el) { A[el.getAttribute('data-app-id')](el); });
  pictures();
})();
