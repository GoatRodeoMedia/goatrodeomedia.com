/* GRM project form. Email buttons open this dialog; if anything here fails, they still open a pre-filled email.
   v27: submits to Web3Forms (Cloudflare move; was Netlify Forms).
   v25: seven steps, one visible at a time. All fields live in one form and submit once, at the end. */
(function () {
  var dlg = document.getElementById('project-dialog');
  var form = document.getElementById('project-form');
  if (!dlg || !form || typeof dlg.showModal !== 'function' || !window.fetch) return;
  var formView = dlg.querySelector('.project-form-view');
  var doneView = dlg.querySelector('.project-done-view');
  var errorEl = dlg.querySelector('.project-error');
  var submitBtn = form.querySelector('button[type=submit]');
  var backBtn = form.querySelector('[data-step-back]');
  var nextBtn = form.querySelector('[data-step-next]');
  var title = document.getElementById('project-dialog-title');
  var eyebrow = formView.querySelector('[data-step-eyebrow]');
  var line = formView.querySelector('.project-lede');
  var countNow = formView.querySelector('[data-step-now]');
  var steps = [].slice.call(form.querySelectorAll('.project-step'));
  var current = 0;
  var opener = null;

  form.noValidate = true; // each step is checked on Continue; hidden steps must not block the browser

  // Phone is optional unless they pick Phone or Text as their preferred contact method.
  var phone = form.querySelector('input[name=phone]');
  function syncPhone() {
    var pick = form.querySelector('input[name=contact_preference]:checked');
    if (phone) phone.required = !!(pick && (pick.value === 'Phone' || pick.value === 'Text'));
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'contact_preference') syncPhone(); });

  function firstName() {
    var el = form.querySelector('input[name=name]');
    return ((el && el.value) || '').trim().split(/\s+/)[0];
  }

  function firstField(step) {
    return step.querySelector('input:checked') || step.querySelector('input:not([type=hidden]), textarea');
  }

  function show(i, focus) {
    current = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    var step = steps[i];
    var t = step.getAttribute('data-title') || '';
    var name = firstName();
    title.textContent = name ? t.replace('{name}', name) : t.replace(', {name}', '');
    var l = step.getAttribute('data-line') || '';
    line.textContent = l;
    line.hidden = !l;
    eyebrow.hidden = i !== 0;
    countNow.textContent = String(i + 1);
    backBtn.hidden = i === 0;
    nextBtn.hidden = i === steps.length - 1;
    submitBtn.hidden = i !== steps.length - 1;
    errorEl.hidden = true;
    dlg.scrollTop = 0;
    if (focus === 'field') { var f = firstField(step); if (f) f.focus(); }
    else if (focus === 'title') title.focus({ preventScroll: true });
  }

  // Native validation messages, one step at a time.
  function stepValid(step) {
    var fields = step.querySelectorAll('input, textarea');
    for (var n = 0; n < fields.length; n++) {
      if (!fields[n].checkValidity()) { fields[n].reportValidity(); return false; }
    }
    return true;
  }

  function next() {
    if (!stepValid(steps[current])) return;
    if (current < steps.length - 1) show(current + 1, 'title');
  }

  nextBtn.addEventListener('click', next);
  backBtn.addEventListener('click', function () { if (current > 0) show(current - 1, 'title'); });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (!a || a.hasAttribute('data-direct') || a.getAttribute('href').indexOf('body=') === -1) return;
    e.preventDefault();
    opener = a;
    formView.hidden = false; doneView.hidden = true;
    dlg.showModal();
    show(current, 'field'); // reopening picks up where they left off
  });

  function close() { dlg.close(); }
  dlg.addEventListener('click', function (e) {
    if (e.target.closest('[data-project-close]')) return close();
    if (e.target === dlg) { // click on the backdrop
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close();
    }
  });
  dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (current < steps.length - 1) return next(); // Enter in a field means Continue
    for (var n = 0; n < steps.length; n++) {
      if (n !== current) {
        var bad = steps[n].querySelector('input:invalid, textarea:invalid');
        if (bad) { show(n); bad.reportValidity(); return; }
      }
    }
    if (!stepValid(steps[current])) return;
    errorEl.hidden = true;
    submitBtn.disabled = true;
    var label = submitBtn.textContent; submitBtn.textContent = 'Sending…';
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var trap = data['bot-field'];
    delete data['bot-field']; delete data['form-name'];
    data.access_key = '67d95908-5822-4bd5-a139-c304aec6bfd3';
    data.subject = 'New project form: ' + (data.name || '').trim();
    data.from_name = 'Goat Rodeo Media website';
    var send = trap ? Promise.resolve() : // a bot filled the hidden field: show "sent", send nothing
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (res) { return res.json().catch(function () { return {}; }).then(function (j) { if (!res.ok || !j.success) throw new Error(res.status); }); });
    send
      .then(function () {
        form.reset();
        syncPhone();
        form.classList.remove('ready');
        show(0);
        formView.hidden = true; doneView.hidden = false; doneView.focus();
      })
      .catch(function () { errorEl.hidden = false; })
      .then(function () { submitBtn.disabled = false; submitBtn.textContent = label; });
  });
})();
