'use strict';

const byId = (id) => document.getElementById(id);
const bangkok = 'Asia/Phnom_Penh';
const dateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: bangkok, year: 'numeric', month: '2-digit', day: '2-digit',
});
const fullDateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('en-GB', { timeZone: bangkok, timeStyle: 'short' });
const codePrefix = 'ELITE-DEMO:';
const outcome = { ok: 'Access granted', expired: 'Membership expired', unknown: 'Not recognized' };

let members;
let visits;
let orders;
let camera = null;
let cameraAttempt = 0;
let animation = 0;
let decoder;
let scanResult;

function dateFromToday(days) {
  const [y, m, d] = dateFormat.format(new Date()).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

function readableDate(iso) {
  return fullDateFormat.format(new Date(iso + 'T00:00:00Z'));
}

function active(member) {
  return member.until >= dateFromToday(0);
}

function memberSelected() {
  return members.find((member) => member.key === byId('demo-member').value);
}

function renderMember() {
  const member = memberSelected();
  const state = byId('member-status');
  state.textContent = (active(member) ? 'Active until ' : 'Expired ') + readableDate(member.until);
  state.className = 'state ' + (active(member) ? 'ok' : 'stop');
  const qr = byId('member-qr');
  qr.src = 'assets/qr-' + member.key + '.png';
  qr.alt = 'Demo QR entry pass for ' + member.name;
}

function entry(message) {
  const item = document.createElement('li');
  const label = document.createElement('span');
  label.textContent = message;
  item.append(label);
  return item;
}

function renderLog() {
  const rows = visits.slice(0, 8);
  for (const id of ['desk-log', 'owner-log']) {
    const items = rows.map(({ at, member, result }) => entry(
      timeFormat.format(at) + ' · ' + (member?.name ?? 'Unknown QR / number') + ' · ' + outcome[result],
    ));
    byId(id).replaceChildren(...(items.length ? items : [entry('No check-ins yet.')]));
  }
}

function addAction(item, label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action);
  item.append(button);
}

function renderOrders() {
  const rows = orders.map((order) => {
    const item = entry(order.member.name + ' · $3 protein shake · ' + (order.ready ? 'Ready for pickup' : 'New'));
    if (!order.ready) addAction(item, 'Mark ready', () => {
      order.ready = true;
      renderOrders();
      renderMetrics();
    });
    return item;
  });
  byId('desk-orders').replaceChildren(...(rows.length ? rows : [entry('No club orders yet.')]));
}

function renderMetrics() {
  const today = dateFromToday(0);
  const approved = visits.filter(({ result, at }) => result === 'ok' && dateFormat.format(at) === today);
  const counts = new Map();
  for (const { at } of approved) {
    const hour = timeFormat.format(at).slice(0, 2) + ':00';
    counts.set(hour, (counts.get(hour) ?? 0) + 1);
  }
  const busiest = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  byId('visits').textContent = String(approved.length);
  byId('active-count').textContent = String(members.filter(active).length);
  byId('pending-count').textContent = String(orders.filter((order) => !order.ready).length);
  byId('peak').textContent = busiest
    ? `Busiest hour today · ${busiest[0]} Cambodia time · ${busiest[1]} check-in(s)`
    : 'Busiest hour appears after the first successful check-in.';
}

function addDays(iso, days) {
  const date = new Date(iso + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function setExpiry(member, until) {
  member.until = until;
  renderMember();
  renderOwnerMembers();
  renderMetrics();
}

function renderOwnerMembers() {
  const search = byId('member-search').value.trim().toLowerCase();
  const matches = members.filter((member) => (member.name + ' ' + member.number).toLowerCase().includes(search));
  const rows = matches.map((member) => {
    const item = entry(`${member.name} · #${member.number} · ${active(member) ? 'Active until' : 'Expired'} ${readableDate(member.until)}`);
    for (const [label, days] of [['Activate for 30 days', 30], ['Expire pass', -1]]) {
      addAction(item, label, () => {
        setExpiry(member, dateFromToday(days));
        byId('owner-feedback').textContent = member.name + '’s pass was updated.';
      });
    }
    return item;
  });
  byId('owner-members').replaceChildren(...(rows.length ? rows : [entry('No matching sample member.')]));
}

function renderResult() {
  const result = byId('scan-result');
  if (!scanResult) {
    result.className = 'state result';
    result.textContent = 'Ready to scan';
    return;
  }
  const { member, result: key } = scanResult;
  result.className = 'state result ' + (key === 'ok' ? 'ok' : 'stop');
  const prefix = key === 'ok' ? '✓ ' : '✕ ';
  const detail = member ? ` · ${member.name} · ${key === 'ok' ? 'Active until' : 'Expired'} ${readableDate(member.until)}` : '';
  result.textContent = prefix + outcome[key] + detail;
}

function checkIn(member) {
  stopCamera();
  byId('scan-help').textContent = '';
  scanResult = { member, result: member ? (active(member) ? 'ok' : 'expired') : 'unknown', at: new Date() };
  visits.unshift(scanResult);
  renderResult();
  renderLog();
  renderMetrics();
  byId('scan-result').scrollIntoView({ block: 'nearest' });
}

function openRole(role) {
  stopCamera();
  for (const tab of document.querySelectorAll('[data-role]')) {
    const selected = tab.dataset.role === role;
    byId(tab.dataset.role).hidden = !selected;
    if (selected) tab.setAttribute('aria-current', 'page');
    else tab.removeAttribute('aria-current');
  }
}

function resetDemo() {
  members = [
    { key: 'active', name: 'Dara Sok', number: '11871', until: dateFromToday(20) },
    { key: 'expired', name: 'Sophea Chan', number: '11872', until: dateFromToday(-12) },
  ];
  visits = [];
  orders = [];
  scanResult = null;
  for (const id of ['member-feedback', 'owner-feedback', 'scan-help']) byId(id).textContent = '';
  for (const id of ['member-number', 'member-search']) byId(id).value = '';
  byId('demo-member').value = 'active';
  renderMember();
  renderOrders();
  renderMetrics();
  renderResult();
  renderLog();
  renderOwnerMembers();
  openRole('member');
}

function loadDecoder() {
  if (!decoder) {
    decoder = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'vendor/jsQR.js';
      script.onload = () => resolve(window.jsQR);
      script.onerror = () => {
        decoder = null;
        reject(new Error('Could not load the QR scanner.'));
      };
      document.head.append(script);
    });
  }
  return decoder;
}

function stopCamera() {
  cameraAttempt += 1;
  cancelAnimationFrame(animation);
  for (const track of camera?.getTracks() ?? []) track.stop();
  camera = null;
  const video = byId('scanner-video');
  video.srcObject = null;
  video.hidden = true;
  byId('camera').textContent = 'Scan with camera';
}

function readQr(decode, image, width, height, canvas) {
  const scale = Math.min(1, 640 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
  return decode(pixels.data, pixels.width, pixels.height)?.data;
}

function checkQr(text) {
  const member = members.find(({ number }) => codePrefix + number === text);
  checkIn(member);
}

async function toggleCamera() {
  const help = byId('scan-help');
  if (camera) {
    stopCamera();
    help.textContent = 'Camera closed.';
    return;
  }
  const attempt = ++cameraAttempt;
  help.textContent = 'Opening camera…';
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera unavailable.');
    const decode = await loadDecoder();
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } } });
    if (attempt !== cameraAttempt) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    camera = stream;
    const video = byId('scanner-video');
    video.srcObject = stream;
    video.hidden = false;
    await video.play();
    if (attempt !== cameraAttempt) return;
    byId('camera').textContent = 'Close camera';
    help.textContent = 'Point the camera at an Elite Fitness demo pass.';
    const canvas = document.createElement('canvas');
    let lastRead = 0;
    const tick = (now) => {
      if (!camera) return;
      if (video.readyState >= 2 && now - lastRead >= 150) {
        lastRead = now;
        const text = readQr(decode, video, video.videoWidth, video.videoHeight, canvas);
        if (text) {
          checkQr(text);
          return;
        }
      }
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
  } catch {
    if (attempt !== cameraAttempt) return;
    stopCamera();
    help.textContent = 'Camera unavailable. Choose a sample pass or scan a QR image.';
  }
}

async function scanFile(event) {
  const file = event.target.files[0];
  if (!file) return;
  stopCamera();
  const url = URL.createObjectURL(file);
  try {
    const decode = await loadDecoder();
    const image = new Image();
    image.src = url;
    await image.decode();
    const text = readQr(decode, image, image.naturalWidth, image.naturalHeight, document.createElement('canvas'));
    if (text) checkQr(text);
    else byId('scan-help').textContent = 'No QR found. Try a clear image of the entry pass.';
  } catch {
    byId('scan-help').textContent = 'Could not read that image. Try a PNG or JPEG.';
  } finally {
    event.target.value = '';
    URL.revokeObjectURL(url);
  }
}

for (const button of document.querySelectorAll('[data-role]')) {
  button.addEventListener('click', () => openRole(button.dataset.role));
}
for (const button of document.querySelectorAll('[data-scan]')) {
  button.addEventListener('click', () => checkIn(members.find(({ key }) => key === button.dataset.scan)));
}
byId('reset').addEventListener('click', resetDemo);
byId('demo-member').addEventListener('change', () => {
  byId('member-feedback').textContent = '';
  renderMember();
});
byId('try-pass').addEventListener('click', () => {
  openRole('desk');
  checkIn(memberSelected());
});
byId('renew').addEventListener('click', () => {
  const member = memberSelected();
  // Renewing early adds to the days already paid for.
  setExpiry(member, addDays(active(member) ? member.until : dateFromToday(0), 30));
  byId('member-feedback').textContent = 'Demo payment confirmed. This pass is now active.';
});
byId('order').addEventListener('click', () => {
  orders.unshift({ member: memberSelected(), ready: false });
  byId('member-feedback').textContent = 'Sample order placed. Switch to Front desk to mark it ready.';
  renderOrders();
  renderMetrics();
});
byId('number-form').addEventListener('submit', (event) => {
  event.preventDefault();
  checkIn(members.find(({ number }) => number === byId('member-number').value.trim()));
});
byId('member-search').addEventListener('input', renderOwnerMembers);
byId('camera').addEventListener('click', toggleCamera);
byId('qr-file').addEventListener('change', scanFile);
window.addEventListener('pagehide', stopCamera);
resetDemo();
