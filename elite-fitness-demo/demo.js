'use strict';

const app = document.getElementById('app');
const roleButtons = [...document.querySelectorAll('[data-role]')];
const embedded = document.documentElement.classList.contains('embedded');
let role = '';
let ticket = 0;

function show(next, intro) {
  role = next;
  ticket += 1;
  roleButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === next)));
  document.querySelectorAll('[data-for]').forEach((d) => { d.hidden = d.dataset.for !== next; });
  // replace() keeps the browser's Back button out of the role switches.
  const url = `${new URL('app/', location.href).pathname}?as=${next}${intro ? '' : '&intro=0'}&n=${ticket}`;
  if (app.contentWindow && app.src) app.contentWindow.location.replace(url);
  else app.src = url;
}

const ready = () => {
  const doc = app.contentDocument;
  return !!app.contentWindow?.eliteScan && /\/scan$/.test(app.contentWindow.location.pathname)
    && /Ready to scan|រង់ចាំស្កេន/i.test(doc?.body?.innerText ?? '');
};

async function scan(which) {
  if (role !== 'staff' || !ready()) show('staff', false);
  const mine = ticket;
  for (let i = 0; i < 100; i += 1) {
    await new Promise((r) => setTimeout(r, i ? 100 : 60));
    if (mine !== ticket) return;
    if (ready()) {
      await new Promise((r) => setTimeout(r, 350));
      if (mine === ticket && ready()) app.contentWindow.eliteScan(which);
      return;
    }
  }
}

roleButtons.forEach((b) => b.addEventListener('click', () => show(b.dataset.role, false)));
document.querySelectorAll('[data-scan]').forEach((b) => b.addEventListener('click', () => void scan(b.dataset.scan)));
document.getElementById('reset').addEventListener('click', () => {
  sessionStorage.removeItem('eliteDemoDb');
  show('member', false);
});

function fit() {
  const wide = document.documentElement.clientWidth;
  const byWidth = (wide - (embedded ? 28 : 40)) / 416;
  const byHeight = embedded ? 0.86 : Math.max(0.6, (window.innerHeight - 190) / 866);
  document.documentElement.style.setProperty('--s', Math.min(1, byWidth, byHeight).toFixed(4));
}
fit();
window.addEventListener('resize', fit);
const clock = document.getElementById('clock');
const tick = () => { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }); };
tick();
setInterval(tick, 20000);

show('member', true);
