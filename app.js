(() => {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // A phone keeps the app in memory for days, so fetch new prices when it is opened again.
  const loaded = Date.now(), day = new Date().toDateString();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !navigator.onLine) return;
    if (Date.now() - loaded > 30 * 60e3 || new Date().toDateString() !== day) location.reload();
  });

  if (standalone) return;
  const get = () => { try { return localStorage.getItem('rb-install') } catch { return null } };
  if (get()) return;
  const box = document.createElement('div');
  box.id = 'install'; box.hidden = true;
  box.innerHTML = '<p></p><button type="button" class="go" hidden>Installér</button><button type="button" class="no">Skjul</button>';
  document.querySelector('main .panel').after(box);
  const text = box.querySelector('p'), go = box.querySelector('.go');
  const hide = () => { box.hidden = true; try { localStorage.setItem('rb-install', '1') } catch {} };
  box.querySelector('.no').addEventListener('click', hide);
  addEventListener('appinstalled', hide);

  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (ios) { text.textContent = 'Få appen på hjemmeskærmen: Tryk på Del i browseren, og vælg "Føj til hjemmeskærm".'; box.hidden = false }
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    text.textContent = 'Få appen på hjemmeskærmen.'; go.hidden = false; box.hidden = false;
    go.onclick = async () => { go.disabled = true; e.prompt(); const { outcome } = await e.userChoice; if (outcome === 'accepted') hide(); else box.hidden = true };
  });
})();
