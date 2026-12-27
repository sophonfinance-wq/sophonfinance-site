'use strict';
// Sample data for the public demo. The app runs unchanged; every request it makes is answered here,
// on this device. Nothing is sent anywhere and no real member data is used.
(() => {
  const API = 'https://demo.invalid';
  const STORE = 'eliteDemoDb';
  const params = new URLSearchParams(location.search);
  const DAY = 86400000;
  const iso = (ms) => new Date(ms).toISOString();
  const day = (ms = Date.now()) => iso(ms + 7 * 3600000).slice(0, 10); // Phnom Penh is UTC+7 all year
  const plus = (n) => day(Date.now() + n * DAY);
  const hex = (n) => n.toString(16).padStart(12, '0');
  const uid = (n) => `00000000-0000-4000-8000-${hex(n)}`;
  // The same on every device, so one phone can scan the pass shown on another.
  const token = (n) => `e117ef17-0000-4000-8000-${hex(n)}b7c0de00-0000-4000-9000-${hex(n * 7919)}`;

  function seed() {
    const people = [
      ['Lim Sokha', 28], ['Sok Dara', 44], ['Kim Visal', 3], ['Ly Sovann', 90], ['Meas Bopha', 5], ['Phan Rithy', -4],
      ['Seng Malis', 61], ['Nou Kunthea', 17], ['Chan Sreyneang', 33], ['Heng Piseth', 120], ['Keo Chanthy', 52], ['Pich Ratana', 75],
      ['Ros Samnang', 41], ['Sam Sreymom', 24], ['Tep Vuthy', 88], ['Touch Leakena', 19], ['Uk Sopheap', 64], ['Va Monika', 37],
      ['Yim Kosal', 29], ['Chea Davy', 55], ['Chhim Borey', 101], ['Doung Thida', 46], ['Eang Makara', 13], ['Hor Sreyleak', 71],
      ['Khun Phalla', 22], ['Long Veasna', 83], ['Mao Sothea', 59], ['Neang Pisey', 31], ['Oum Rachana', 94], ['Prak Sambath', 48],
      ['San Kimheng', 26], ['Suon Chenda', 67], ['Thach Narong', 39], ['Ung Sreypov', 15], ['Yos Vannak', 110], ['Chhay Molika', 50],
    ];
    const members = people.map(([name, d], i) => ({
      id: uid(100 + i), name, phone: `012 555 ${201 + i}`, member_number: String(20001 + i), role: 'member',
      active_until: plus(d), qr_token: token(i + 1), has_login: i === 0, created_at: iso(Date.now() - 90 * DAY),
    }));
    for (const [id, name, role] of [[uid(1), 'Elite Owner', 'owner'], [uid(2), 'Front Desk', 'staff']]) {
      members.push({ id, name, phone: '', member_number: null, role, active_until: null, qr_token: token(900 + members.length), has_login: true, created_at: iso(Date.now() - 90 * DAY) });
    }
    const checkins = [];
    const midnight = Date.parse(`${day()}T00:00:00+07:00`);
    const visit = (m, at) => {
      if (at < Date.now() - 60000) checkins.push({ id: uid(5000 + checkins.length), member_id: m.id, scanned_at: iso(at), result: 'ok', member_name: m.name, active_until_at_scan: m.active_until, by_user: uid(2) });
    };
    const active = members.filter((m) => m.role === 'member' && m.active_until >= day());
    const minutes = [304, 311, 318, 326, 333, 341, 352, 362, 365, 369, 373, 377, 381, 385, 389, 393, 397, 402, 407, 413, 421, 428, 435, 442, 450, 458, 467, 476, 484, 493, 1020, 1034, 1049, 1063];
    minutes.forEach((min, i) => visit(active[(i + 1) % (active.length - 2)], midnight + min * 60000));
    active.slice(0, -2).forEach((m, i) => visit(m, midnight - DAY + minutes[i % minutes.length] * 60000));
    [3, 5, 6, 8, 10, 12, 13].forEach((d, i) => visit(members[0], midnight - d * DAY + (366 + i * 5) * 60000));
    // A made-up timetable, so the Classes screens have something to show.
    const timetable = [
      ['Morning HIIT', 'Dara', '06:00', 45, [1, 3, 5]], ['Yoga Flow', 'Sophea', '07:00', 60, [2, 4, 6]],
      ['Strength Circuit', 'Vuthy', '12:15', 45, [1, 2, 3, 4, 5]], ['Boxing Fitness', 'Rithy', '17:30', 60, [1, 3, 5]],
      ['Spin', 'Malis', '18:30', 45, [2, 4]], ['Dance Cardio', 'Kunthea', '18:30', 60, [1, 3, 6]],
      ['Core & Stretch', 'Sophea', '09:00', 45, [6, 7]],
    ];
    const classes = timetable.flatMap(([title, coach, starts, minutes, days]) => days.map((weekday) => ({ title, coach, weekday, starts: `${starts}:00`, minutes })))
      .map((c, i) => ({ id: uid(7000 + i), ...c }));
    const ask = (i, m, goal, preferred, status, hoursAgo) => ({ id: uid(8000 + i), member_id: m.id, member_name: m.name, goal, preferred, status, created_at: iso(Date.now() - hoursAgo * 3600000) });
    const training = [
      ask(0, members[1], 'Lose 5 kg and get fitter', 'Mon, Wed, Fri after 6 pm', 'requested', 2),
      ask(1, members[4], 'Build strength, first time lifting', 'Weekend mornings', 'requested', 20),
      ask(2, members[7], 'Train for a 10 km run', 'Tue and Thu, 6 am', 'contacted', 70),
    ];
    return { day: day(), members, checkins, classes, training, codes: {} };
  }

  let db;
  try { db = JSON.parse(sessionStorage.getItem(STORE)); } catch { db = null; }
  if (!db || db.day !== day() || !db.codes) db = seed();
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(db)); } catch { /* private mode: keep in memory */ } };
  save();

  const b64 = (o) => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const ids = { member: uid(100), staff: uid(2), owner: uid(1) };
  function session(role) {
    const id = ids[role] ?? role; // a role, or the account id of a phone linked with a gym code
    const exp = Math.floor(Date.now() / 1000) + 30 * 86400;
    return {
      access_token: `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ sub: id, exp, role: 'authenticated' })}.demo`,
      token_type: 'bearer', expires_in: 30 * 86400, expires_at: exp, refresh_token: `demo-${role}`,
      user: { id, aud: 'authenticated', role: 'authenticated', email: `${role}@demo.invalid`, is_anonymous: !ids[role], app_metadata: {}, user_metadata: {}, created_at: iso(Date.now()) },
    };
  }
  const as = params.get('as');
  if (ids[as]) localStorage.setItem('sb-demo-auth-token', JSON.stringify(session(as)));
  if (params.get('intro') === '0') {
    // Switching roles skips the launch animation by using the app's own reduced-motion path.
    const match = window.matchMedia.bind(window);
    window.matchMedia = (q) => (/prefers-reduced-motion/.test(q)
      ? { matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true } : match(q));
  }

  const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.id < b.id ? -1 : 1);
  const newest = (a, b) => (a.scanned_at < b.scanned_at ? 1 : a.scanned_at > b.scanned_at ? -1 : a.id < b.id ? 1 : -1);
  const isOn = (m) => !!m.active_until && m.active_until >= day();
  const brief = ({ id, name, active_until }) => ({ id, name, active_until });

  const stepNow = () => Math.floor(Date.now() / 20000);
  async function passCode(m, step) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${m.qr_token}:${step}`));
    return `ef2-${m.id}-${step}-${[...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32)}`;
  }
  function checkIn(m, stale, id, who) {
    let row = db.checkins.find((c) => c.id === id);
    if (!row) {
      row = { id, member_id: m?.id ?? null, scanned_at: iso(Date.now()), result: !m ? 'unknown' : stale ? 'stale' : isOn(m) ? 'ok' : 'expired', member_name: m?.name ?? null, active_until_at_scan: m?.active_until ?? null, by_user: who };
      db.checkins.push(row);
    }
    return [{ result: row.result, name: row.member_name, active_until: row.active_until_at_scan }];
  }

  const rpc = {
    // Same rules as the database: a member with the app needs a live code, and each code works once.
    async record_scan({ p_token, p_scan_id }, who) {
      if (db.checkins.some((c) => c.id === p_scan_id)) return checkIn(null, false, p_scan_id, who);
      let m = null;
      let stale = false;
      const part = /^ef2-([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})-(\d{1,12})-[0-9a-f]{32}$/.exec(p_token ?? '');
      if (p_token?.length === 72) {
        m = db.members.find((x) => x.qr_token === p_token) ?? null;
        stale = !!m?.has_login;
      } else if (part) {
        const step = Number(part[2]);
        m = db.members.find((x) => x.id === part[1]) ?? null;
        if (m && (await passCode(m, step)) !== p_token) m = null;
        else if (m) {
          stale = Math.abs(step - stepNow()) > 1 || step <= (m.pass_step ?? 0);
          if (!stale) m.pass_step = step;
        }
      }
      return checkIn(m, stale, p_scan_id, who);
    },
    record_member_number({ p_member_number, p_scan_id }, who) {
      const m = db.members.find((x) => x.member_number && x.member_number === p_member_number.trim());
      return checkIn(m ?? null, false, p_scan_id, who);
    },
    pass_clock() { return Math.floor(Date.now() / 1000); },
    today_checkins({ p_before, p_before_id }) {
      return db.checkins.filter((c) => day(Date.parse(c.scanned_at)) === day()
        && (!p_before || c.scanned_at < p_before || (c.scanned_at === p_before && c.id < p_before_id))).sort(newest).slice(0, 40);
    },
    owner_members({ p_query = '', p_after_name, p_after_id }) {
      const q = p_query.trim().toLowerCase();
      return db.members.filter((m) => (!q || m.name.toLowerCase().includes(q) || m.phone.includes(q) || (m.member_number ?? '').includes(q.replace(/^#+/, '') || '\n'))
        && (!p_after_name || m.name > p_after_name || (m.name === p_after_name && m.id > p_after_id))).sort(byName).slice(0, 40);
    },
    owner_dashboard({ p_lapse_days, p_expiry_days }) {
      const active = db.members.filter((m) => m.role === 'member' && isOn(m));
      const good = db.checkins.filter((c) => c.result === 'ok');
      const today = good.filter((c) => day(Date.parse(c.scanned_at)) === day());
      const hours = Array(24).fill(0);
      today.forEach((c) => { hours[new Date(Date.parse(c.scanned_at) + 7 * 3600000).getUTCHours()] += 1; });
      const since = iso(Date.now() - p_lapse_days * DAY);
      const seen = new Set(good.filter((c) => c.scanned_at >= since).map((c) => c.member_id));
      return {
        today_count: today.length, active_count: active.length, hours,
        lapsing: active.filter((m) => !seen.has(m.id)).sort(byName).map(brief),
        expiring: active.filter((m) => m.active_until <= plus(p_expiry_days)).sort((a, b) => (a.active_until < b.active_until ? -1 : 1)).map(brief),
      };
    },
    request_training({ p_id, p_goal, p_preferred = '' }, who) {
      const m = db.members.find((x) => x.id === who);
      if (m && !db.training.some((t) => t.id === p_id)) db.training.push({ id: p_id, member_id: m.id, member_name: m.name, goal: p_goal.trim(), preferred: p_preferred.trim(), status: 'requested', created_at: iso(Date.now()) });
      return p_id;
    },
    issue_phone_code({ p_member }) {
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 100000000).padStart(8, '0');
      db.codes[p_member] = code;
      return code;
    },
    link_phone({ p_member_number, p_code }, who) {
      const mine = db.members.find((x) => x.id === who);
      if (mine) return !!mine.phone_login && mine.member_number === p_member_number;
      const m = db.members.find((x) => x.member_number === p_member_number);
      if (!m || db.codes[m.id] !== p_code) return false;
      delete db.codes[m.id];
      for (const row of [...db.checkins, ...db.training]) if (row.member_id === m.id) row.member_id = who;
      Object.assign(m, { id: who, has_login: true, phone_login: true, pass_step: 0, qr_token: `${crypto.randomUUID()}${crypto.randomUUID()}` });
      return true;
    },
    add_member({ p_id, p_name, p_member_number, p_phone = '', p_active_until = null }) {
      if (db.members.some((m) => m.member_number === p_member_number && m.id !== p_id)) return taken;
      if (!db.members.some((m) => m.id === p_id)) {
        db.members.push({ id: p_id, name: p_name.trim(), phone: p_phone.trim(), member_number: p_member_number, role: 'member', active_until: p_active_until, qr_token: `${crypto.randomUUID()}${crypto.randomUUID()}`, has_login: false, created_at: iso(Date.now()) });
      }
      return p_id;
    },
  };
  const taken = { failed: 409, code: '23505', message: 'That number is already in use.' };

  function answer(url, method, body, headers) {
    const path = url.pathname;
    let who = null;
    try { who = JSON.parse(atob((headers.get('authorization') || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch { /* signed out */ }
    if (path === '/auth/v1/signup') return session(crypto.randomUUID());
    if (path === '/auth/v1/token') {
      const linked = /^demo-([0-9a-f-]{36})$/.exec(body.refresh_token ?? '');
      if (linked) return session(linked[1]);
      const text = `${body.email ?? ''}${body.refresh_token ?? ''}`.toLowerCase();
      return session(/owner/.test(text) ? 'owner' : /staff|desk/.test(text) ? 'staff' : 'member');
    }
    if (path === '/auth/v1/logout') return {};
    if (path === '/auth/v1/user') return session(Object.keys(ids).find((r) => ids[r] === who) ?? who ?? 'member').user;
    const call = /^\/rest\/v1\/rpc\/(\w+)$/.exec(path);
    if (call && rpc[call[1]]) return rpc[call[1]](body, who);
    const eq = (k) => url.searchParams.get(k)?.replace(/^eq\./, '');
    if (path === '/rest/v1/members' && url.searchParams.get('id')?.startsWith('in.')) {
      const wanted = url.searchParams.get('id').slice(4, -1).split(',');
      return db.members.filter((x) => wanted.includes(x.id)).map(({ id, phone }) => ({ id, phone }));
    }
    if (path === '/rest/v1/members') {
      const m = db.members.find((x) => x.id === eq('id'));
      if (method === 'PATCH' && m) {
        if (body.member_number && db.members.some((x) => x !== m && x.member_number === body.member_number)) return taken;
        Object.assign(m, body);
      }
      return m ? [m] : [];
    }
    if (path === '/rest/v1/checkins') {
      const before = /scanned_at\.lt\.([^,]+),.*id\.lt\.([^)]+)\)/.exec(url.searchParams.get('or') ?? '');
      const from = Date.parse(url.searchParams.get('scanned_at')?.replace(/^gte\./, '') ?? '') || 0;
      return db.checkins.filter((c) => (!eq('member_id') || c.member_id === eq('member_id')) && (!eq('result') || c.result === eq('result'))
        && Date.parse(c.scanned_at) >= from
        && (!before || c.scanned_at < before[1] || (c.scanned_at === before[1] && c.id < before[2])))
        .sort(newest).slice(0, Number(url.searchParams.get('limit') ?? 40));
    }
    if (path === '/rest/v1/gym_classes') {
      if (method === 'POST') db.classes.push({ id: crypto.randomUUID(), ...body });
      if (method === 'DELETE') db.classes = db.classes.filter((c) => c.id !== eq('id'));
      if (method !== 'GET') return [];
      return [...db.classes].sort((a, b) => a.weekday - b.weekday || (a.starts < b.starts ? -1 : a.starts > b.starts ? 1 : a.id < b.id ? -1 : 1));
    }
    if (path === '/rest/v1/training_requests') {
      if (method === 'PATCH') { Object.assign(db.training.find((t) => t.id === eq('id')) ?? {}, body); return []; }
      return db.training.filter((t) => (!eq('member_id') || t.member_id === eq('member_id')) && (!eq('status') || t.status === eq('status')))
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1)).slice(0, 40);
    }
    return { failed: 400, code: 'demo', message: 'Not part of this demo.' };
  }

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const href = typeof input === 'string' ? input : input.url ?? String(input);
    if (!href.startsWith(API)) return realFetch(input, init);
    const request = new Request(input, init);
    const text = request.method === 'GET' ? '' : await request.text();
    await new Promise((r) => setTimeout(r, 120));
    if (init?.signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    let out = await answer(new URL(href), request.method, text ? JSON.parse(text) : {}, request.headers);
    save();
    const failed = out?.failed;
    if (!failed && Array.isArray(out) && /pgrst\.object/.test(request.headers.get('accept') ?? '')) out = out[0] ?? null;
    return new Response(JSON.stringify(out), { status: failed ?? 200, headers: { 'Content-Type': 'application/json' } });
  };

  // Lets the demo controls act as the USB scanner on the front desk: it types the code, then Enter.
  // "active" is the code on the member's phone right now; "copied" is a screenshot of it from two minutes ago.
  const passes = { expired: token(6), unknown: 'x'.repeat(72) };
  window.eliteScan = async (which) => {
    const sokha = db.members.find((m) => m.id === ids.member);
    // Each press of the demo button stands for a new code on the phone, so the last one never blocks it.
    if (which === 'active') { sokha.pass_step = Math.min(sokha.pass_step ?? 0, stepNow() - 1); save(); }
    const code = which === 'active' ? await passCode(sokha, stepNow()) : which === 'copied' ? await passCode(sokha, stepNow() - 6) : passes[which];
    const key = (c) => window.dispatchEvent(new KeyboardEvent('keydown', { code: c, bubbles: true, cancelable: true }));
    for (const c of code) key(c === '-' ? 'Minus' : /\d/.test(c) ? `Digit${c}` : `Key${c.toUpperCase()}`);
    key('Enter');
  };
  window.eliteReset = () => sessionStorage.removeItem(STORE);
})();
