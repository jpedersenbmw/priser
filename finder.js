// "Find butik": nearest branches of a store within 40 km. The position never leaves the phone.
(() => {
  const KM = 40, STEP = 20;
  const ONLINE = ['nemlig', 'wolt market', 'bevco', 'maxgaming', 'bodystore'];
  const NOTE = { 'ok plus': 'Listen viser OK-tankstationer. Ikke alle har en OK Plus-butik.', shell: 'Ikke alle tankstationer har en butik.', 'circle k': 'Ikke alle tankstationer har en butik.' };
  const list = document.getElementById('list');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e };
  const num = n => n.toLocaleString('da-DK', { maximumFractionDigits: n < 10 ? 1 : 0 });

  const decorate = () => {
    for (const li of list.children) {
      const h = li.querySelector('h3'), name = h.textContent;
      if (li.querySelector('.find') || ONLINE.includes(name.toLowerCase())) continue;
      const b = el('button', 'find', 'Find butik');
      b.type = 'button'; b.dataset.store = name; b.setAttribute('aria-label', 'Find ' + name + ' i nærheden');
      h.parentElement.append(b); h.classList.add('tap');
    }
  };
  new MutationObserver(decorate).observe(list, { childList: true });
  decorate();

  const dlg = el('dialog', 'finder');
  dlg.setAttribute('aria-labelledby', 'fh');
  dlg.innerHTML = '<div class="fbar"><h2 id="fh"></h2><button type="button" class="fx">Luk</button></div><p class="fs" role="status"></p><form class="fp" novalidate><label>Postnummer<input inputmode="numeric" maxlength="5" autocomplete="postal-code"></label><button>Søg</button><button type="button" class="fg">Brug min placering</button></form><ol></ol><button type="button" class="fm" hidden>Vis flere</button><p class="fn"></p><p class="fc">Afstande er i luftlinje. Adresser: Overture Maps Foundation, december 2026. Butikker kan være flyttet eller lukket.</p>';
  document.body.append(dlg);
  const $ = s => dlg.querySelector(s), out = $('ol'), say = t => { $('.fs').textContent = t };

  let data, pos = null, store = '', land = 'dk', shown = STEP, turn = 0;
  const load = () => data ||= fetch('stores.json').then(r => { if (!r.ok) throw 0; return r.json() }).catch(e => { data = null; throw e });
  const km = (a, b, c, d) => { const p = Math.PI / 180; return 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2)) };
  const maps = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const link = (text, href) => { const a = el('a', 'fr', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a };

  const locate = () => new Promise((ok, no) => {
    if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(p => ok({ a: p.coords.latitude, o: p.coords.longitude, from: 'dig', at: Date.now() }), no, { timeout: 12000, maximumAge: 600000 });
  });

  async function render() {
    const me = ++turn;
    out.textContent = ''; $('.fm').hidden = true;
    let all;
    try { all = await load() } catch { if (me === turn) say('Butikkerne kunne ikke hentes. Tjek din forbindelse, og prøv igen.'); return }
    if (me !== turn) return;
    const rows = all[land + '|' + store.toLowerCase()];
    if (!rows) {
      say('Jeg har ingen adresser på ' + store + '. Søg i stedet i Google Maps.');
      const li = el('li'); li.append(link('Søg efter ' + store, maps(store))); out.append(li); return;
    }
    if (!pos) return;
    const near = rows.map(r => ({ d: km(pos.a, pos.o, r[0], r[1]), t: r[2] })).filter(r => r.d <= KM).sort((x, y) => x.d - y.d);
    const where = pos.from === 'dig' ? 'dig' : pos.from;
    if (!near.length) {
      const next = Math.min(...rows.map(r => km(pos.a, pos.o, r[0], r[1])));
      say('Ingen ' + store + ' inden for ' + KM + ' km fra ' + where + '. Den nærmeste på listen er ca. ' + num(next) + ' km væk.'); return;
    }
    say(near.length + (near.length === 1 ? ' butik' : ' butikker') + ' inden for ' + KM + ' km fra ' + where + ', nærmeste først.');
    for (const r of near.slice(0, shown)) {
      const li = el('li'), box = el('div');
      box.append(el('b', '', r.t), el('span', '', num(r.d) + ' km'));
      const a = link('Vis på kort', maps(store + ', ' + r.t)); a.setAttribute('aria-label', 'Vis ' + r.t + ' på kort');
      li.append(box, a); out.append(li);
    }
    $('.fm').hidden = near.length <= shown;
  }

  async function useGps() {
    const me = ++turn;
    out.textContent = ''; $('.fm').hidden = true; say('Finder din placering …');
    try { const p = await locate(); if (me !== turn) return; pos = p; shown = STEP; render() }
    catch { if (me === turn) { pos = null; say('Jeg kan ikke se din placering. Giv tilladelse i telefonens indstillinger, eller skriv dit postnummer.'); $('.fp input').focus() } }
  }

  $('.fp').addEventListener('submit', async e => {
    e.preventDefault();
    const z = $('.fp input').value.trim(); let all;
    if (!/^\d{4,5}$/.test(z)) return say('Skriv et postnummer med 4 cifre i Danmark eller 5 i Tyskland.');
    const me = ++turn;
    try { all = await load() } catch { return say('Butikkerne kunne ikke hentes. Tjek din forbindelse, og prøv igen.') }
    if (me !== turn) return;
    const side = z.length === 4 ? 'dk|' : 'de|', hit = Object.keys(all).filter(k => k.startsWith(side)).flatMap(k => all[k]).filter(r => r[3] === z);
    if (!hit.length) return say('Jeg kender ikke postnummer ' + z + '. Prøv et i nærheden.');
    const mid = i => hit.map(r => r[i]).sort((x, y) => x - y)[hit.length >> 1];
    pos = { a: mid(0), o: mid(1), from: z, at: Date.now() }; shown = STEP; $('.fp input').blur(); render();
  });
  $('.fg').addEventListener('click', useGps);
  $('.fm').addEventListener('click', () => { shown += STEP; render() });
  $('.fx').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close() });
  dlg.addEventListener('close', () => { turn++ });

  list.addEventListener('click', async e => {
    const hit = e.target.closest('.find,h3.tap'); if (!hit) return;
    store = hit.closest('li').querySelector('h3').textContent; shown = STEP;
    land = document.querySelector('#land [aria-pressed=true]')?.dataset.v || 'dk';
    $('#fh').textContent = store; $('.fn').textContent = NOTE[store.toLowerCase()] || ''; say(''); out.textContent = '';
    dlg.showModal(); dlg.scrollTop = 0;
    const me = ++turn, known = await load().then(d => !!d[land + '|' + store.toLowerCase()], () => false);
    if (me !== turn) return;
    if (!known || pos && (pos.from !== 'dig' || Date.now() - pos.at < 600000)) render(); else useGps();
  });
})();
