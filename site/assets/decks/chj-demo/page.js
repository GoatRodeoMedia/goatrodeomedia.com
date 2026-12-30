// Builds the page from config.js. No brand content lives here.
(() => {
  const S = window.SITE, F = window.FILM, $ = i => document.getElementById(i);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const link = (t, h, c = '') => `<a${c ? ` class="${c}"` : ''} href="${esc(h)}">${esc(t)}</a>`;
  const pic = (i, x = '') => `<img src="${esc(i.src)}" alt="${esc(i.alt)}" loading="lazy" decoding="async"${x}>`;
  const show = S.show, B = S.about.builder, C = S.contact;
  const visible = { '#process': show.process, '#work': show.portfolio && S.portfolio.items.length, '#about': show.about, '#faqs': show.faq };
  const nav = S.nav.filter(([, h]) => !(h in visible) || visible[h]), logo = `<img src="${esc(S.logo.src)}" width="${S.logo.width}" height="${S.logo.height}" alt="${esc(S.logo.alt)}">`;
  const go = show.inquiry ? '#start' : show.closing ? '#napkin' : '';
  $('nav').innerHTML = `<a class="home" href="#top">${logo}</a><div class="links">${nav.map(([t, h]) => link(t, h)).join('')}</div>${go ? link(S.action, go, 'btn') : ''}<button id="menu" type="button" aria-expanded="false" aria-controls="sheet" aria-label="Menu"><i></i><i></i></button><div id="sheet" hidden>${nav.map(([t, h]) => link(t, h)).join('')}${go ? link(S.action, go) : ''}</div>`;
  const m = $('menu'), sh = $('sheet'), open = on => { sh.hidden = !on; m.setAttribute('aria-expanded', on); };
  m.onclick = () => open(sh.hidden); sh.onclick = e => { if (e.target.closest('a')) open(false); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !sh.hidden) { open(false); m.focus(); } });
  document.addEventListener('click', e => { if (!$('nav').contains(e.target)) open(false); });
  document.addEventListener('focusin', e => { if (!$('nav').contains(e.target)) open(false); });
  // Film text
  const O = S.hero; $('film').setAttribute('aria-label', O.description); F.scenes.forEach(s => s.caption = s.show && O.captions[s.id] || '');
  $('c0').innerHTML = `<h1>${esc(O.headline)}</h1>${O.text.map(t => `<p>${esc(t)}</p>`).join('')}`;
  $('captions').innerHTML = F.scenes.map((s, i) => `<div class="cap${s.aside ? ' aside' : ''}" id="c${i + 1}"><p>${esc(s.caption)}</p>${s.id === O.buttonOn && s.caption && go ? link(S.action, go, 'btn') : ''}</div>`).join('');
  $('cue').innerHTML = `<button id="play" type="button"><i aria-hidden="true"></i><span></span></button><span id="hint" aria-hidden="true"></span>${link(O.skip, '#after')}`;
  const sec = (id, on, html) => { const e = $(id); if (on) e.innerHTML = html; else e.remove(); };
  const X = S.comparison;
  sec('compare', show.comparison, `<div class="in"><div class="t"><h2>${esc(X.title)}</h2><p>${esc(X.text)}</p></div><figure><div id="cmp" aria-busy="true"><img alt="${esc(X.before.alt)}" draggable="false"><img alt="${esc(X.after.alt)}" draggable="false"><span class="wait" role="status">${esc(X.loading)}</span><span class="a" aria-hidden="true">${esc(X.before.label)}</span><span class="b" aria-hidden="true">${esc(X.after.label)}</span><i></i><input id="slide" type="range" min="0" max="100" value="50" aria-label="${esc(X.slider)}"></div><figcaption>${esc(X.hint)}</figcaption></figure></div>`);
  const sl = $('slide'); if (sl) { const f = () => { $('cmp').style.setProperty('--x', sl.value + '%'); sl.setAttribute('aria-valuetext', `${sl.value}% ${X.before.label}, ${100 - sl.value}% ${X.after.label}`); }; sl.oninput = f; f();
    // both pictures are loaded and decoded before either is shown; until then the second would be missing and the first would fill both sides
    const box = $('cmp'), two = [...box.querySelectorAll('img')]; let done = false; const get = async () => { if (done) return; done = true; try { await Promise.all([X.before, X.after].map(async (p, i) => { const im = new Image; im.src = p.src; await im.decode(); two[i].src = p.src; await two[i].decode(); })); box.classList.add('ready'); box.removeAttribute('aria-busy'); } catch { done = false; const w = box.querySelector('.wait'); w.textContent = X.failed; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = X.retry; b.onclick = () => { w.textContent = X.loading; get(); }; w.append(b); } };
    if (self.IntersectionObserver) { const o = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { o.disconnect(); get(); } }, { rootMargin: '1500px 0px' }); o.observe(box); } else get(); }
  sec('process', show.process, `<div class="in"><h2>${esc(S.process.title)}</h2><ol>${S.process.steps.map(([t, p]) => `<li><h3>${esc(t)}</h3><p>${esc(p)}</p></li>`).join('')}</ol></div>`);
  const W = S.portfolio; sec('work', visible['#work'], `<div class="in"><div class="t"><h2>${esc(W.title)}</h2>${W.note ? `<p class="note">${esc(W.note)}</p>` : ''}</div><div class="g">${W.items.map(i => `<figure>${pic(i)}<figcaption><strong>${esc(i.title)}</strong> ${esc(i.text)}</figcaption></figure>`).join('')}</div></div>`);
  const A = S.about, face = B.portrait.src ? B.portrait : A.image, area = B.serviceArea || C.serviceArea;
  sec('about', show.about, `<div class="in">${face.src ? pic(face) : ''}<div><h2>${esc(A.title)}</h2>${A.text ? `<p>${esc(A.text)}</p>` : ''}${B.name ? `<h3>${esc(B.name)}</h3>` : ''}${B.biography ? `<p>${esc(B.biography)}</p>` : ''}${B.credentials.length ? `<ul>${B.credentials.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}${area ? `<p>${esc(area)}</p>` : ''}</div></div>`);
  const T = S.testimonials; sec('voices', show.testimonials && T.items.length, `<div class="in"><h2>${esc(T.title)}</h2><div class="g">${T.items.map(i => `<blockquote><p>${esc(i.quote)}</p><footer>${esc(i.name)}${i.project ? `, ${esc(i.project)}` : ''}</footer></blockquote>`).join('')}</div></div>`);
  sec('faqs', show.faq, `<div class="in"><h2>${esc(S.faq.title)}</h2><div>${S.faq.items.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div>`);
  const N = S.closing; sec('napkin', show.closing, `${pic(N.image)}<div class="in"><h2>${esc(N.title)}</h2><p>${esc(N.text)}</p>${show.inquiry ? link(S.action, '#start', 'btn') : ''}</div>`);
  const Q = S.inquiry, opt = a => a.map(o => `<option>${esc(o)}</option>`).join('');
  sec('start', show.inquiry, `<div class="in"><div class="t"><h2>${esc(Q.title)}</h2><p id="ready" class="note" hidden>${esc(Q.notConnected)}</p></div><form id="form" novalidate>
    <label>Name<input name="name" autocomplete="name" required maxlength="100" aria-describedby="e-name"><span class="err" id="e-name"></span></label><label>Email<input name="email" type="email" autocomplete="email" required maxlength="200" aria-describedby="e-email"><span class="err" id="e-email"></span></label>
    <label>Phone (optional)<input name="phone" type="tel" autocomplete="tel" maxlength="40"></label><label>Where would you like to build?<input name="location" maxlength="200"></label>
    <label>Do you have land?<select name="land"><option value="">Choose one</option>${opt(['Yes', 'Not yet', 'Looking now'])}</select></label><label>When would you like to begin?<select name="timeframe"><option value="">Choose one</option>${opt(['As soon as possible', 'Within a year', 'In one to two years', 'Just dreaming for now'])}</select></label>
    <label class="w">Tell us about your dream home<textarea name="dream" rows="6" required maxlength="4000" aria-describedby="e-dream"></textarea><span class="err" id="e-dream"></span></label><label class="hp" aria-hidden="true">Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label>
    <div class="w"><div id="check"></div><button class="btn" type="submit">${esc(Q.send)}</button><p id="answer" role="status"></p><p class="note">${link('How we use your details', Q.privacy)}</p></div></form></div>`);
  const form = $('form'); if (form) {
    fetch(Q.endpoint).then(r => r.json()).then(r => $('ready').hidden = r.ready === true).catch(() => $('ready').hidden = false);
    const born = Date.now(); let check = null; if (Q.turnstileSiteKey) { const s = document.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.onload = () => { check = turnstile.render('#check', { sitekey: Q.turnstileSiteKey, theme: 'dark' }); }; document.head.append(s); }
    const E = Q.errors, fault = x => x.name === 'email' ? (!x.value.trim() ? E.email : x.checkValidity() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.value.trim()) ? '' : E.emailShape) : x.required && !x.value.trim() ? E[x.name] : '', mark = x => { const t = fault(x), n = $('e-' + x.name); if (n) { n.textContent = t; t ? x.setAttribute('aria-invalid', 'true') : x.removeAttribute('aria-invalid'); } return t; };
    form.addEventListener('input', e => { if (e.target.getAttribute('aria-invalid')) mark(e.target); });
    form.onsubmit = async e => { e.preventDefault(); const say = (t, bad) => { $('answer').textContent = t; $('answer').className = bad ? 'bad' : 'good'; };
      const wrong = [...form.elements].filter(x => x.name && mark(x)); if (wrong.length) { wrong[0].focus(); return say(E.summary, true); }
      const b = form.querySelector('button'); b.disabled = true; say('Sending…');
      try { const r = await fetch(Q.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), elapsed: Date.now() - born, check: check != null ? turnstile.getResponse(check) : '' }) }), j = await r.json().catch(() => ({}));
        if (r.ok && j.sent === true) { form.reset(); say(Q.sent); } else say(j.reason === 'not-connected' ? `Your message was not sent. ${Q.notConnected}` : E[j.reason] || Q.failed, true); if (check != null) turnstile.reset(check); } catch { say(Q.failed, true); } b.disabled = false; }; }
  const con = [C.phone && link(C.phone, 'tel:' + C.phone.replace(/[^+\d]/g, '')), C.email && link(C.email, 'mailto:' + C.email), C.address && esc(C.address), C.serviceArea && esc(C.serviceArea)].filter(Boolean);
  $('foot').innerHTML = `<div class="in"><a class="home" href="#top">${logo}</a><div class="links">${nav.map(([t, h]) => link(t, h)).join('')}</div>${con.length ? `<p>${con.join('<br>')}</p>` : ''}${S.social.length ? `<div class="links">${S.social.map(([t, h]) => link(t, h)).join('')}</div>` : ''}<div class="z"><span>${esc(S.copyright)}</span>${S.legal.map(([t, h]) => link(t, h)).join('')}</div></div>`;
  if (location.hash.length > 1) { const d = $(location.hash.slice(1)); if (d) requestAnimationFrame(() => d.scrollIntoView({ behavior: 'instant' })); }
})();
