/* Call requests stay on goatrodeomedia.com. Any [data-call] link opens this small form; without JavaScript the link still dials.
   Sends through the same service and address as the project form (form-v9.js). */
(function () {
  if (typeof HTMLDialogElement !== 'function' || !window.fetch) return;
  var dlg, form, opener, known = {};
  function chip(n, v) { return '<label><input type="radio" name="' + n + '" value="' + v + '" required><span>' + v + '</span></label>'; }
  function build() {
    dlg = document.createElement('dialog'); dlg.className = 'project-dialog'; dlg.id = 'call-dialog'; dlg.setAttribute('aria-labelledby', 'call-title');
    dlg.innerHTML = '<button class="project-close" type="button" aria-label="Close" data-x>&times;</button><div data-ask><h2 id="call-title">I’ll call you.</h2><p class="project-lede">Fifteen minutes, no slides. Tell me when.</p>' +
      '<form style="display:grid;gap:18px;margin-top:28px"><p class="project-hp"><label>Leave this empty: <input name="bot-field" tabindex="-1" autocomplete="off"></label></p><div class="project-row"><label class="project-field"><span>Your name</span><input type="text" name="name" autocomplete="name" required></label><label class="project-field"><span>Phone</span><input type="tel" name="phone" autocomplete="tel" required minlength="7"></label></div>' +
      '<fieldset class="project-field project-needs"><legend>Best time to reach you</legend>' + ['Morning', 'Midday', 'Afternoon', 'Any time'].map(function (v) { return chip('best_time', v); }).join('') + '</fieldset><label class="project-field"><span>What should we talk about? (optional)</span><textarea name="about" rows="3"></textarea></label>' +
      '<p class="project-error" role="alert" hidden>That didn’t send. Try again, or call <a href="tel:+13076208578">307.620.8578</a>.</p><div class="project-actions"><button class="btn" type="submit">Call me</button></div></form></div>' +
      '<div data-done hidden tabindex="-1" style="outline:0"><h2>Got it.</h2><p class="project-lede">I’ll call you. If you’d rather not wait, it’s <a href="tel:+13076208578" style="color:var(--text)">307.620.8578</a>.</p><div class="project-actions" style="margin-top:30px"><button class="btn btn-outline" type="button" data-x>Back to the site</button></div></div>';
    document.body.appendChild(dlg); form = dlg.querySelector('form');
    dlg.addEventListener('click', function (e) { if (e.target.closest('[data-x]')) return dlg.close(); if (e.target === dlg) { var r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); } });
    dlg.addEventListener('close', function () { if (opener && opener.isConnected) opener.focus({ preventScroll: true }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var b = form.querySelector('[type=submit]'), er = form.querySelector('.project-error'), d = {}; new FormData(form).forEach(function (v, k) { d[k] = v; }); var trap = d['bot-field']; delete d['bot-field'];
      d.access_key = '67d95908-5822-4bd5-a139-c304aec6bfd3'; d.subject = 'Call request: ' + d.name.trim(); d.from_name = 'Goat Rodeo Media website'; d.page = location.pathname + location.hash; er.hidden = true; b.disabled = true; b.textContent = 'Sending…';
      (trap ? Promise.resolve() : fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(d) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.success) throw new Error(r.status); }); }))
        .then(function () { form.reset(); dlg.querySelector('[data-ask]').hidden = true; var o = dlg.querySelector('[data-done]'); o.hidden = false; o.focus(); }).catch(function () { er.hidden = false; }).then(function () { b.disabled = false; b.textContent = 'Call me'; });
    });
  }
  // Someone who just sent the project form doesn't have to type their name again.
  document.addEventListener('submit', function (e) { if (e.target.id === 'project-form') ['name', 'phone'].forEach(function (k) { var f = e.target.elements[k]; if (f && f.value) known[k] = f.value; }); }, true);
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-call]'); if (!a) return; e.preventDefault(); if (!dlg) build(); opener = a; var p = document.getElementById('project-dialog'); if (p && p.open) { p.close(); opener = null; }
    dlg.querySelector('[data-ask]').hidden = false; dlg.querySelector('[data-done]').hidden = true; for (var k in known) if (!form.elements[k].value) form.elements[k].value = known[k]; dlg.showModal(); form.elements.name.focus(); });
})();
