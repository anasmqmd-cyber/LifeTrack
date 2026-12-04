'use strict';
(() => {
// ───────── setup ─────────
const C = window.CFG || {};
const sb = window.supabase && C.SUPABASE_URL ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
const TB = ['goals', 'tasks', 'task_events', 'checkins', 'journal', 'reviews', 'goal_history', 'routines', 'events'];
const LV = ['daily', 'weekly', 'monthly', 'quarterly', 'annual'];
const LN = { daily: 'Daily Goals & Tasks', weekly: 'Weekly Goals', monthly: 'Monthly Goals', quarterly: 'Quarterly Goals', annual: 'Annual Goals' };
const CATS = ['Medical / Career', 'Learning', 'Fitness / Health', 'Personal', 'Financial', 'Other'];
const MET = [['complete', 'Complete / Incomplete'], ['percentage', 'Percentage'], ['steps', 'Steps (tasks)'], ['numbers', 'Numbers'], ['pages', 'Pages'], ['sessions', 'Sessions']];
const DN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const PRI = [[1, 'Low'], [2, 'Medium'], [3, 'High']];
const LC = { daily: '#22b866', weekly: '#8b5cf6', monthly: '#2f80ff', quarterly: '#f59e0b', annual: '#a855f7' };
const IC = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5" stroke-width="2.8"/>', plus: '<path d="M12 5v14M5 12h14" stroke-width="2.6"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><circle cx="9" cy="14.5" r=".9"/><circle cx="12" cy="14.5" r=".9"/><circle cx="15" cy="14.5" r=".9"/>',
  cal2: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><circle cx="8.5" cy="13.5" r=".9"/><circle cx="12" cy="13.5" r=".9"/><circle cx="15.5" cy="13.5" r=".9"/><circle cx="8.5" cy="17" r=".9"/><circle cx="12" cy="17" r=".9"/>',
  cal3: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16M4 15h16M10 10v10M15 10v10"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5.5a2.5 2.5 0 0 0 2.8 3.6M16 6h2.5a2.5 2.5 0 0 1-2.8 3.6M12 13v4M9 20h6M10 17h4"/>',
  bars: '<path d="M6 20v-7M12 20V6M18 20v-11" stroke-width="3"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z" fill="currentColor"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="currentColor"/>',
  bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21.5h4"/>',
  home: '<path class="f" d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6zM12 6v13"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  chev: '<path d="M9 5l7 7-7 7" stroke-width="2.4"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const ico = (n, c = '') => `<svg class="si ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const LOGO = '<svg class="lgo" viewBox="0 0 24 24" fill="none"><rect x="3" y="14" width="4.2" height="7" rx="1.3" fill="#3b4bd8"/><rect x="9.8" y="10" width="4.2" height="11" rx="1.3" fill="#3b4bd8"/><rect x="16.6" y="12" width="4.2" height="9" rx="1.3" fill="#3b4bd8"/><path d="M4 9.5l5-4 3.5 2.3L19 3.5M15 3.3h4.2v4.2" stroke="#3b4bd8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MTN = '<svg class="mt" viewBox="0 0 320 200" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="mk" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#93a8dc"/><stop offset="1" stop-color="#5a72ab"/></linearGradient><linearGradient id="ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fde3d0" stop-opacity=".7"/></linearGradient></defs><rect width="320" height="200" fill="url(#ms)"/><path d="M0 150L55 108 98 136 150 92 205 140 262 108 320 148V200H0z" fill="#b9c7e9" opacity=".8"/><path d="M105 200L216 50 320 200z" fill="url(#mk)"/><path d="M216 50L320 200H236L228 124z" fill="#f0a77f" opacity=".7"/><path d="M205 72L216 50 227 76 219 70 212 79z" fill="#fff" opacity=".75"/><path d="M216 50V26" stroke="#6b5b7b" stroke-width="1.8"/><path d="M216 26l18 5-18 6z" fill="#f08a5d"/><path d="M0 200v-36q70-26 140 6t180-14v44z" fill="#7d9c6a"/><path d="M258 172l8-27 8 27zM279 174l7-22 7 22zM299 170l8-29 8 29z" fill="#3f6b4a"/></svg>';
const LI = { weekly: '📅', monthly: '🌙', quarterly: '🎯', annual: '🏆' };
const CC = { 'Medical / Career': ['🩺', '#ff453a'], 'Learning': ['📚', '#0a84ff'], 'Fitness / Health': ['💪', '#30d158'], 'Personal': ['✨', '#bf5af2'], 'Financial': ['💰', '#ff9f0a'], 'Other': ['🔹', '#8e8e93'] };
const cc = c => CC[c] || CC.Other;
let S = JSON.parse(localStorage.getItem('gt') || 'null') || { d: {}, dirty: {}, pulled: {}, conf: [], uid: null };
TB.forEach(t => { S.d[t] = S.d[t] || {}; S.dirty[t] = S.dirty[t] || {}; S.pulled[t] = S.pulled[t] || null; });
S.conf = S.conf || [];
const U = { gf: 'active' };
const save = () => { try { localStorage.setItem('gt', JSON.stringify(S)); } catch (e) { toast('Storage full — export a backup'); } };

// ───────── utils ─────────
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [a, b, c] = s.split('-'); return new Date(+a, b - 1, +c); };
const today = () => ds(new Date());
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const wk = s => { const x = pd(s); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return ds(x); };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pct = (a, b) => b > 0 ? Math.max(0, Math.min(100, Math.round(a / b * 100))) : 0;
const toLocal = iso => { if (!iso) return ''; const d = new Date(iso); return `${ds(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const bar = (p, c = '', col = '') => `<div class="bar ${c}"${col ? ` style="--c:${col}"` : ''}><i style="width:${p}%"></i></div>`;
function hid(str) { // deterministic uuid-shaped id (same goal+day => same row on every device)
  let o = '';
  for (let i = 0; o.length < 32; i++) {
    let h1 = 0xdeadbeef ^ i, h2 = 0x41c6ce57 ^ i;
    for (let k = 0; k < str.length; k++) { const c = str.charCodeAt(k); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    o += (h1 >>> 0).toString(16).padStart(8, '0');
  }
  return `${o.slice(0, 8)}-${o.slice(8, 12)}-4${o.slice(13, 16)}-8${o.slice(17, 20)}-${o.slice(20, 32)}`;
}
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2800); }

// ───────── data layer (local-first, synced to Supabase) ─────────
const all = t => Object.values(S.d[t]);
const live = t => all(t).filter(r => !r.deleted_at);
const gl = () => live('goals').filter(g => !g.habit); // real goals (habit goals only feed the streaks page)
const get = (t, id) => S.d[t][id];
let st = t => { const e = $('#st'); if (e) { e.title = t; e.className = /Synced/.test(t) ? 'ok' : /error/i.test(t) ? 'bad' : /Syncing/.test(t) ? 'sy' : ''; } };
function put(t, r) { r.updated_at = new Date().toISOString(); S.d[t][r.id] = r; S.dirty[t][r.id] = 1; save(); sync(); }
function mk(t, o) { const r = { id: crypto.randomUUID(), user_id: S.uid, created_at: new Date().toISOString(), deleted_at: null, ...o }; put(t, r); return r; }
let syncing = false, again = false;
async function sync() {
  if (!sb || !S.uid || S.uid === 'local') return st('Local');
  if (!navigator.onLine) return st('Offline');
  if (syncing) { again = true; return; }
  syncing = true; st('Syncing…'); let pulled = 0;
  try {
    for (const t of TB) {
      const ids = Object.keys(S.dirty[t]);
      for (let i = 0; i < ids.length; i += 100) {
        const chunk = ids.slice(i, i + 100);
        const { data: srv, error: e0 } = await sb.from(t).select('id,updated_at').in('id', chunk);
        if (e0) throw e0;
        const sm = Object.fromEntries(srv.map(r => [r.id, r.updated_at]));
        const push = [];
        for (const id of chunk) {
          const r = S.d[t][id];
          if (sm[id] && new Date(sm[id]) > new Date(r.updated_at)) { S.conf.push({ t, row: r, at: new Date().toISOString() }); delete S.dirty[t][id]; } // server copy is newer: keep my version in Conflicts
          else push.push(r);
        }
        if (push.length) { const { error } = await sb.from(t).upsert(push); if (error) throw error; push.forEach(r => delete S.dirty[t][r.id]); }
      }
      const since = S.pulled[t] ? new Date(new Date(S.pulled[t]) - 60000).toISOString() : '1970-01-01T00:00:00Z';
      for (let from = 0; ; from += 1000) {
        const { data, error } = await sb.from(t).select('*').gt('updated_at', since).order('updated_at').range(from, from + 999);
        if (error) throw error;
        for (const r of data) {
          const l = S.d[t][r.id];
          if (l && S.dirty[t][r.id]) { if (new Date(l.updated_at) >= new Date(r.updated_at)) continue; S.conf.push({ t, row: l, at: new Date().toISOString() }); delete S.dirty[t][r.id]; }
          if (!l || new Date(l.updated_at) - new Date(r.updated_at) !== 0) pulled++;
          S.d[t][r.id] = r;
          if (!S.pulled[t] || r.updated_at > S.pulled[t]) S.pulled[t] = r.updated_at;
        }
        if (data.length < 1000) break;
      }
    }
    save(); st('Synced ✓');
  } catch (e) { console.warn(e); st('Sync error'); }
  syncing = false;
  if (pulled && !$('.ov')) { carry(); genRoutines(); render(true); }
  if (again) { again = false; sync(); }
}

// ───────── goals / tasks logic ─────────
const kidsOf = id => live('goals').filter(k => k.parent_id === id);
const desc = id => kidsOf(id).flatMap(k => [k.id, ...desc(k.id)]);
function prog(g, seen = new Set()) {
  if (seen.has(g.id)) return 0; seen.add(g.id);
  if (g.status === 'done') return 100;
  const kids = kidsOf(g.id).filter(k => k.status !== 'archived');
  if (kids.length) { const w = kids.reduce((a, k) => a + (+k.weight || 1), 0); return Math.round(kids.reduce((a, k) => a + prog(k, seen) * (+k.weight || 1), 0) / w); }
  const ts = live('tasks').filter(t => t.goal_id === g.id && t.status !== 'cancelled'), dn = ts.filter(t => t.status === 'done').length;
  switch (g.metric) {
    case 'percentage': return Math.min(100, Math.max(0, Math.round(+g.current || 0)));
    case 'complete': return ts.length ? pct(dn, ts.length) : 0;
    case 'steps': return ts.length ? pct(dn, ts.length) : pct(+g.current || 0, +g.target || 0);
    default: return pct(+g.current || 0, +g.target || 0);
  }
}
function carry() { // unfinished tasks roll to today; never counted as done, original date kept
  const t0 = today(); let n = 0;
  live('tasks').forEach(t => {
    if (t.status === 'open' && t.due_date < t0 && !(t.routine_id && get('routines', t.routine_id)?.kind === 'days')) {
      const from = t.due_date; t.due_date = t0; t.carried_count = (t.carried_count || 0) + 1; put('tasks', t);
      mk('task_events', { task_id: t.id, kind: 'carried', from_date: from, to_date: t0, day: t0 }); n++;
    }
  });
  return n;
}
function setCheck(gid, day, on) {
  const id = hid(gid + day), r = get('checkins', id);
  if (on) { if (r) { r.deleted_at = null; r.value = 1; put('checkins', r); } else mk('checkins', { id, goal_id: gid, day, value: 1 }); }
  else if (r && !r.deleted_at) { r.deleted_at = new Date().toISOString(); put('checkins', r); }
}
function setDone(t, date) {
  const g = t.goal_id && get('goals', t.goal_id), day = date || today();
  t.status = 'done'; t.completed_at = new Date().toISOString(); t.completed_date = day; put('tasks', t);
  mk('task_events', { task_id: t.id, kind: 'completed', day, to_date: day });
  if (g) {
    if (+t.amount && ['numbers', 'pages', 'sessions'].includes(g.metric)) { g.current = (+g.current || 0) + +t.amount; put('goals', g); }
    if (g.track) setCheck(g.id, day, true);
  }
}
function undo(t) {
  const g = t.goal_id && get('goals', t.goal_id), day = t.completed_date;
  t.status = 'open'; t.completed_at = null; t.completed_date = null; put('tasks', t);
  mk('task_events', { task_id: t.id, kind: 'reopened', day: today() });
  if (g) {
    if (+t.amount && ['numbers', 'pages', 'sessions'].includes(g.metric)) { g.current = Math.max(0, (+g.current || 0) - +t.amount); put('goals', g); }
    if (g.track && !live('tasks').some(x => x.goal_id === g.id && x.completed_date === day)) setCheck(g.id, day, false);
  }
}
function delGoal(id) {
  const ts = new Date().toISOString(), ids = [id, ...desc(id)];
  live('tasks').filter(t => ids.includes(t.goal_id)).forEach(t => { t.deleted_at = ts; put('tasks', t); });
  ids.forEach(i => { const g = get('goals', i); g.deleted_at = ts; put('goals', g); });
}
function restore(t, id) {
  const ts = get(t, id).deleted_at;
  ['goals', 'tasks'].forEach(k => all(k).filter(r => r.deleted_at === ts).forEach(r => { r.deleted_at = null; put(k, r); }));
}
function reorder(id, dir) {
  const g = get('goals', id), sib = live('goals').filter(x => x.parent_id === g.parent_id && x.level === g.level).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  sib.forEach((x, i) => x.sort = i);
  const i = sib.findIndex(x => x.id === id), j = i + dir; if (j < 0 || j >= sib.length) return;
  [sib[i].sort, sib[j].sort] = [sib[j].sort, sib[i].sort]; sib.forEach(x => put('goals', x));
}

function genRoutines() { // creates today's tasks for repeating routines (same id on every device => no duplicates)
  const t0 = today(), dow = pd(t0).getDay(), w0 = wk(t0); let n = 0;
  live('routines').filter(r => r.status === 'active' && (!r.start_date || r.start_date <= t0)).forEach(r => {
    const inst = live('tasks').filter(t => t.routine_id === r.id), id = hid('rt' + r.id + t0);
    const make = () => { if (S.d.tasks[id]) return; mk('tasks', { id, title: r.title, goal_id: r.goal_id || null, routine_id: r.id, due_date: t0, original_date: t0, priority: r.priority || 2, status: 'open', carried_count: 0, is_eod: !!r.is_eod }); n++; };
    if (r.kind === 'days') { if ((r.days || []).includes(dow)) make(); return; }
    inst.filter(t => t.status === 'open' && wk(t.original_date) !== w0).forEach(t => { t.status = 'cancelled'; put('tasks', t); mk('task_events', { task_id: t.id, kind: 'cancelled', day: t0 }); }); // last week's unfinished slot expires
    const openNow = inst.some(t => t.status === 'open' && wk(t.original_date) === w0), done = inst.filter(t => t.status === 'done' && t.completed_date && wk(t.completed_date) === w0).length;
    if (!openNow && done < (r.freq || 1)) make();
  });
  return n;
}
// ───────── consistency / streaks ─────────
const isRest = (g, d) => (g.rest_days || []).includes(pd(d).getDay());
function stats(g) {
  const set = new Set(live('checkins').filter(c => c.goal_id === g.id).map(c => c.day)), arr = [...set].sort(), t0 = today();
  let cur = 0, best = 0;
  if (g.track_mode === 'weekly') {
    const cnt = {}; arr.forEach(d => cnt[wk(d)] = (cnt[wk(d)] || 0) + 1);
    const f = g.freq || 1, w0 = wk(t0); let run = 0;
    if (arr.length) for (let w = wk(arr[0]); w <= w0; w = addD(w, 7)) { if ((cnt[w] || 0) >= f) { run++; best = Math.max(best, run); } else if (w !== w0) run = 0; }
    cur = run;
  } else if (arr.length) {
    let run = 0; for (let d = arr[0]; d <= t0; d = addD(d, 1)) { if (set.has(d)) { run++; best = Math.max(best, run); } else if (!isRest(g, d) && d !== t0) run = 0; }
    cur = run;
  }
  const ym = t0.slice(0, 7), inMonth = arr.filter(d => d.startsWith(ym)).length, el = +t0.slice(8);
  let plan = 0;
  if (g.track_mode === 'weekly') plan = (g.freq || 1) * Math.ceil(el / 7);
  else for (let i = 1; i <= el; i++) if (!isRest(g, `${ym}-${pad(i)}`)) plan++;
  const startD = g.start_date || g.created_at.slice(0, 10), missed = [];
  if (g.track_mode !== 'weekly') for (let d = addD(t0, -1), n = 0; n < 30; d = addD(d, -1), n++) if (d >= startD && !set.has(d) && !isRest(g, d)) missed.push(d);
  return { cur, best, inMonth, pct: pct(inMonth, plan), missed, set };
}

// ───────── UI helpers ─────────
function fld(f, v) {
  const id = 'f_' + f.k, req = f.r ? ' required' : '';
  if (f.t === 'chk') return `<label class="chk"><input type="checkbox" id="${id}"${v ? ' checked' : ''}> ${esc(f.l)}</label>`;
  let i;
  if (f.t === 'area') i = `<textarea id="${id}" rows="${f.rows || 3}"${req}>${esc(v)}</textarea>`;
  else if (f.t === 'sel') i = `<select id="${id}">${f.o.map(o => { o = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(o[0])}"${String(o[0]) === String(v ?? '') ? ' selected' : ''}>${esc(o[1])}</option>`; }).join('')}</select>`;
  else { const ty = { text: 'text', date: 'date', num: 'number', dt: 'datetime-local', time: 'time' }[f.t || 'text']; i = `<input id="${id}" type="${ty}"${ty === 'number' ? ' step="any" inputmode="decimal"' : ''} value="${esc(f.t === 'dt' ? toLocal(v) : v)}"${req}>`; }
  return `<label>${esc(f.l)}${i}</label>`;
}
function val(f, el) {
  if (f.t === 'chk') return el.checked; const x = el.value;
  if (f.t === 'num') return x === '' ? null : +x; if (f.t === 'sel') return f.n ? +x : (x || null);
  if (f.t === 'dt') return x ? new Date(x).toISOString() : null; if (f.t === 'date' || f.t === 'time') return x || null; return x.trim();
}
function sheet(title, fields, init, cb, note) {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>${esc(title)}</h3>${note ? `<p class="m">${esc(note)}</p>` : ''}${fields.filter(f => !f.adv).map(f => fld(f, init[f.k])).join('')}${fields.some(f => f.adv) ? `<details class="adv"><summary>Advanced</summary>${fields.filter(f => f.adv).map(f => fld(f, init[f.k])).join('')}</details>` : ''}<div class="rw"><button type="button" class="b2">Cancel</button><button class="b1">Save</button></div></form>`;
  document.body.append(o); const cl = () => o.remove();
  $('.b2', o).onclick = cl; o.onclick = e => { if (e.target === o) cl(); };
  $('form', o).onsubmit = e => { e.preventDefault(); const v = {}; fields.forEach(f => v[f.k] = val(f, $('#f_' + f.k, o))); cl(); cb(v); };
}
function menu(title, items) {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<div class="sh"><h3>${esc(title)}</h3>${items.map((it, i) => `<button class="mi ${it[2] || ''}" data-i="${i}">${esc(it[0])}</button>`).join('')}<div class="rw"><button class="b2">Close</button></div></div>`;
  document.body.append(o); const cl = () => o.remove();
  o.onclick = e => { if (e.target === o || e.target.classList.contains('b2')) cl(); const b = e.target.closest('[data-i]'); if (b) { cl(); items[b.dataset.i][1](); } };
}

// ───────── forms ─────────
function taskForm(t, pre = {}) {
  const gs = gl().filter(g => g.status !== 'archived' && g.status !== 'done').map(g => [g.id, `${g.title} (${g.level})`]);
  sheet(t ? 'Edit task' : 'New task', [
    { k: 'title', l: 'Task', r: 1 }, { k: 'goal_id', l: 'Linked goal', t: 'sel', o: [['', '— none —'], ...gs] },
    { k: 'due_date', l: 'Date', t: 'date', r: 1 }, { k: 'priority', l: 'Priority', t: 'sel', n: 1, o: PRI },
    { k: 'is_eod', l: 'End-of-Day Review item', t: 'chk' }, { k: 'amount', l: 'Adds to goal progress when done (pages / sessions / number)', t: 'num' },
    { k: 'remind_at', l: 'Reminder', t: 'dt' }, { k: 'notes', l: 'Notes', t: 'area' }
  ], t || { due_date: today(), priority: 2, ...pre }, v => {
    if (t) { if (v.due_date !== t.due_date) mk('task_events', { task_id: t.id, kind: 'rescheduled', from_date: t.due_date, to_date: v.due_date, day: today() }); Object.assign(t, v); put('tasks', t); }
    else mk('tasks', { ...v, original_date: v.due_date, status: 'open', carried_count: 0 });
    render(true);
  });
}
function goalForm(g, pre = {}) {
  const lvl = g ? g.level : (pre.level || 'weekly'), ex = g ? [g.id, ...desc(g.id)] : [];
  const parents = gl().filter(x => !ex.includes(x.id) && x.status !== 'archived').map(x => [x.id, `${x.title} (${x.level})`]);
  const init = g ? { ...g, rest_text: (g.rest_days || []).map(i => DN[i]).join(', ') } : { level: lvl, priority: 2, metric: 'complete', weight: 1, category: 'Personal', track_mode: 'daily', freq: 1, ...pre };
  sheet(g ? 'Edit goal' : 'New goal', [
    { k: 'title', l: 'Goal', r: 1 }, { k: 'level', l: 'Period', t: 'sel', o: LV.map(l => [l, LN[l]]) },
    { k: 'end_date', l: 'Finish by (optional)', t: 'date' }, { k: 'priority', l: 'Priority', t: 'sel', n: 1, o: PRI },
    { k: 'parent_id', l: 'Part of (parent goal)', t: 'sel', o: [['', '— independent —'], ...parents], adv: 1 },
    { k: 'category', l: 'Category', t: 'sel', o: CATS, adv: 1 }, { k: 'start_date', l: 'Start', t: 'date', adv: 1 },
    { k: 'metric', l: 'Measure progress by', t: 'sel', o: MET, adv: 1 }, { k: 'target', l: 'Target (numbers / pages / sessions)', t: 'num', adv: 1 },
    { k: 'weight', l: 'Weight inside parent', t: 'num', adv: 1 }, { k: 'depends_on', l: 'Depends on', t: 'sel', o: [['', '— nothing —'], ...parents], adv: 1 },
    { k: 'track', l: 'Track consistency (streaks page)', t: 'chk', adv: 1 }, { k: 'track_mode', l: 'Streak type', t: 'sel', o: [['daily', 'Every day'], ['weekly', 'Times per week']], adv: 1 },
    { k: 'freq', l: 'Times per week (weekly type)', t: 'num', adv: 1 }, { k: 'rest_text', l: 'Planned rest days (e.g. fri, sat)', t: 'text', adv: 1 },
    { k: 'remind_at', l: 'Reminder', t: 'dt', adv: 1 }, { k: 'description', l: 'Description / notes', t: 'area', adv: 1 }
  ], init, v => {
    v.rest_days = (v.rest_text || '').toLowerCase().split(/[\s,]+/).map(x => DN.indexOf(x.slice(0, 3))).filter(i => i >= 0); delete v.rest_text;
    v.weight = v.weight || 1; v.freq = Math.max(1, Math.round(v.freq || 1));
    if (g) { mk('goal_history', { goal_id: g.id, snapshot: { ...g } }); Object.assign(g, v); put('goals', g); }
    else { const n = mk('goals', { ...v, status: 'active', current: 0, sort: live('goals').length }); mk('goal_history', { goal_id: n.id, snapshot: { ...n } }); }
    render(true);
  });
}
function splitForm(g) {
  const next = LV[Math.max(0, LV.indexOf(g.level) - 1)];
  sheet('Split into parts', [{ k: 'lines', l: `One ${next} sub-goal per line`, t: 'area', rows: 6 }], {}, v => {
    v.lines.split('\n').map(x => x.trim()).filter(Boolean).forEach((x, i) => { const n = mk('goals', { parent_id: g.id, level: next, title: x, category: g.category, priority: g.priority, metric: 'complete', weight: 1, status: 'active', current: 0, sort: i, track: false, track_mode: 'daily', freq: 1, rest_days: [] }); mk('goal_history', { goal_id: n.id, snapshot: { ...n } }); });
    render(true);
  }, 'Equal weights are used; change a weight by editing the part.');
}
function taskMenu(t) {
  const t0 = today(), it = [];
  if (t.status === 'open') {
    if (t.due_date !== t0) it.push(['Move to today', () => { mk('task_events', { task_id: t.id, kind: 'moved', from_date: t.due_date, to_date: t0, day: t0 }); t.due_date = t0; put('tasks', t); render(true); }]);
    it.push(['Postpone to date…', () => sheet('Postpone', [{ k: 'd', l: 'New date', t: 'date', r: 1 }], { d: addD(t0, 1) }, v => { mk('task_events', { task_id: t.id, kind: 'postponed', from_date: t.due_date, to_date: v.d, day: t0 }); t.due_date = v.d; put('tasks', t); render(true); })]);
    it.push(['Complete on a past date…', () => sheet('Completed on', [{ k: 'd', l: 'Actual date', t: 'date', r: 1 }], { d: addD(t0, -1) }, v => { setDone(t, v.d); render(true); })]);
  }
  it.push(['Edit', () => taskForm(t)]);
  if (t.status !== 'cancelled') it.push(['Cancel task (keep record)', () => { t.status = 'cancelled'; put('tasks', t); mk('task_events', { task_id: t.id, kind: 'cancelled', day: t0 }); render(true); }]);
  else it.push(['Reopen', () => { t.status = 'open'; put('tasks', t); render(true); }]);
  it.push(['Move to Trash', () => { t.deleted_at = new Date().toISOString(); put('tasks', t); render(true); }, 'd']);
  menu(t.title, it);
}

// ───────── views ─────────
const gRow = g => { const p = prog(g), [em, col] = cc(g.category); return `<a class="row" href="#goal/${g.id}" style="--c:${col}"><span class="bd">${em}</span><div class="gt"><b>${esc(g.title)}</b><span class="m">${LN[g.level].replace(' Goals', '')}${g.end_date ? ' · due ' + g.end_date : ''}${g.status !== 'active' ? ' · ' + g.status : ''}</span>${bar(p, p >= 100 ? 'ok' : '', col)}</div><span class="pc">${p}%</span></a>`; };
function tRow(t) {
  const g = t.goal_id && get('goals', t.goal_id), dn = t.status === 'done';
  return `<div class="sw"><div class="swb"><span>${ico('check')}Done</span><span>Options ⋯</span></div><div class="row ${dn ? 'dn' : ''} ${t.status === 'cancelled' ? 'cn' : ''} ${t.priority == 3 && !dn ? 'hi' : ''}" data-sw="${t.id}"><button class="ck${U.pop === t.id ? ' pop' : ''}" style="--c:${g ? cc(g.category)[1] : '#0a84ff'}" data-a="tg" data-id="${t.id}" aria-label="Toggle done">${dn ? '✓' : ''}</button><div class="tt" data-a="tm" data-id="${t.id}"><b>${esc(t.title)}</b><span class="m">${t.routine_id ? '🔁 ' : ''}${t.carried_count && !dn ? `<em class="tag">Carried over ×${t.carried_count}</em> ` : ''}${g && !g.habit ? esc(g.title) + ' ' : ''}${t.priority == 3 ? '· High ' : ''}${t.is_eod ? '· End of day ' : ''}${dn && t.completed_date !== t.due_date ? '· done ' + t.completed_date + ' ' : ''}${t.remind_at ? '· ⏰ ' + toLocal(t.remind_at).slice(11) : ''}</span></div></div></div>`;
}
const byPri = (a, b) => (b.priority || 2) - (a.priority || 2);
const dayTasks = d => live('tasks').filter(t => t.status !== 'cancelled' && (t.due_date === d || t.completed_date === d));

const ring = (p, sz, txt = true, col = '') => { const r = sz / 2 - 5, c = 2 * Math.PI * r; return `<svg class="rg" width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" class="rb"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" class="rf${p >= 100 ? ' full' : ''}" style="--c:${c};stroke-dasharray:${c};stroke-dashoffset:${c * (1 - p / 100)}${col && p < 100 ? ';stroke:' + col : ''}" transform="rotate(-90 ${sz / 2} ${sz / 2})"/>${txt ? `<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" class="rt" style="font-size:${Math.round(sz / 4.6)}px">${p}%</text>` : ''}</svg>`; };
const buzz = n => { try { navigator.vibrate && navigator.vibrate(n); } catch (_) { } };
function burst() {
  const o = document.createElement('div'); o.className = 'bst';
  for (let i = 0; i < 26; i++) { const e = document.createElement('i'), a = Math.random() * 6.28, d = 90 + Math.random() * 150; e.style.cssText = `--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d - 70}px;background:hsl(${Math.round(Math.random() * 360)} 85% 60%);animation-delay:${Math.random() * .12}s`; o.append(e); }
  document.body.append(o); setTimeout(() => o.remove(), 1500);
}
const LQ = [['weekly', 'Week'], ['monthly', 'Month'], ['quarterly', 'Quarter'], ['annual', 'Year']];
function endOf(l) { const n = new Date(), y = n.getFullYear(), m = n.getMonth(); let d; if (l === 'weekly') { d = new Date(n); d.setDate(n.getDate() + ((7 - n.getDay()) % 7)); } else if (l === 'monthly') d = new Date(y, m + 1, 0); else if (l === 'quarterly') d = new Date(y, Math.floor(m / 3) * 3 + 3, 0); else d = new Date(y, 11, 31); return ds(d); }
function quickGoal(pre = {}) { // one field + a period; everything else is optional
  let lv = LQ.some(x => x[0] === pre.level) ? pre.level : (LQ.some(x => x[0] === localStorage.getItem('gt_lv')) ? localStorage.getItem('gt_lv') : 'weekly'), touched = false;
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>${pre.parent_id ? 'New sub-goal' : 'New goal'}</h3><input id="qg" placeholder="What do you want to achieve?" autocomplete="off" required><div class="chips">${LQ.map(([k, l]) => `<button type="button" class="chip" data-lv="${k}">${l}</button>`).join('')}</div><label>Finish by<input type="date" id="qd"></label><div class="rw"><button type="button" class="b2" id="qm">More options</button><button class="b1">Add goal</button></div></form>`;
  document.body.append(o);
  const cl = () => o.remove(), paint = () => { $$('[data-lv]', o).forEach(b => b.classList.toggle('on', b.dataset.lv === lv)); if (!touched) $('#qd', o).value = endOf(lv); };
  paint(); setTimeout(() => $('#qg', o).focus(), 60);
  o.onclick = e => { if (e.target === o) cl(); const b = e.target.closest('[data-lv]'); if (b) { lv = b.dataset.lv; paint(); } };
  $('#qd', o).onchange = () => touched = true;
  $('#qm', o).onclick = () => { const v = { ...pre, title: $('#qg', o).value.trim(), level: lv, end_date: $('#qd', o).value || null }; cl(); goalForm(null, v); };
  $('form', o).onsubmit = e => {
    e.preventDefault(); const title = $('#qg', o).value.trim(); if (!title) return; const end = $('#qd', o).value || null; cl(); localStorage.setItem('gt_lv', lv);
    const n = mk('goals', { title, level: lv, parent_id: pre.parent_id || null, category: pre.category || 'Personal', priority: 2, start_date: today(), end_date: end, metric: 'complete', target: null, current: 0, weight: 1, status: 'active', sort: live('goals').length, track: false, track_mode: 'daily', freq: 1, rest_days: [] });
    mk('goal_history', { goal_id: n.id, snapshot: { ...n } }); buzz(8);
    if (pre.parent_id) { toast('Sub-goal added'); render(true); } else location.hash = '#goal/' + n.id;
  };
}
function quickTask(pre = {}) {
  let imp = false; const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>New task</h3><input id="qk" placeholder="What needs doing?" autocomplete="off" required><div class="chips"><button type="button" class="chip" data-d="0">Today</button><button type="button" class="chip" data-d="1">Tomorrow</button><button type="button" class="chip" data-p="1">⭐ Important</button></div><label>On<input type="date" id="qdt"></label><div class="rw"><button type="button" class="b2" id="qm">More options</button><button class="b1">Add task</button></div></form>`;
  document.body.append(o); $('#qdt', o).value = pre.due_date || today();
  const cl = () => o.remove(), due = () => $('#qdt', o).value || today(), paint = () => { $$('[data-d]', o).forEach(b => b.classList.toggle('on', addD(today(), +b.dataset.d) === due())); $('[data-p]', o).classList.toggle('on', imp); };
  paint(); setTimeout(() => $('#qk', o).focus(), 60); $('#qdt', o).onchange = paint;
  o.onclick = e => { if (e.target === o) cl(); const d = e.target.closest('[data-d]'); if (d) { $('#qdt', o).value = addD(today(), +d.dataset.d); paint(); } if (e.target.closest('[data-p]')) { imp = !imp; paint(); } };
  $('#qm', o).onclick = () => { const v = { ...pre, title: $('#qk', o).value.trim(), due_date: due(), priority: imp ? 3 : 2 }; cl(); taskForm(null, v); };
  $('form', o).onsubmit = e => { e.preventDefault(); const title = $('#qk', o).value.trim(); if (!title) return; cl(); mk('tasks', { title, goal_id: pre.goal_id || null, due_date: due(), original_date: due(), priority: imp ? 3 : 2, status: 'open', carried_count: 0, is_eod: !!pre.is_eod }); buzz(8); toast('Task added'); render(true); };
}
function alerts() {
  const t0 = today(), a = [], co = live('tasks').filter(t => t.status === 'open' && t.carried_count > 0 && t.due_date === t0).length;
  if (co) a.push([`${co} task${co > 1 ? 's' : ''} carried over from earlier`, '#list/daily']);
  const sk = stuck().length; if (sk) a.push([`${sk} task${sk > 1 ? 's keep' : ' keeps'} getting postponed`, '#home']);
  const ne = dayEvents(t0).length; if (ne) a.unshift([`${ne} event${ne > 1 ? 's' : ''} today`, '#list/daily']);
  const od = gl().filter(g => g.status === 'active' && g.end_date && g.end_date < t0 && prog(g) < 100);
  if (od.length) a.push([`${od.length} goal${od.length > 1 ? 's' : ''} past the deadline`, od.length === 1 ? '#goal/' + od[0].id : '#list/weekly']);
  const rm = live('tasks').filter(t => t.status === 'open' && t.remind_at && new Date(t.remind_at) <= Date.now()).length;
  if (rm) a.push([`${rm} reminder${rm > 1 ? 's' : ''} due`, '#list/daily']);
  if (new Date().getHours() >= 17) { const r = get('reviews', hid('daily' + t0)); if (!r || r.deleted_at) a.push(['Reflect on your day', '#reflect/' + t0]); }
  return a;
}
function themeColor() {
  const r = document.documentElement, dk = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches);
  $$('meta[name=theme-color]').forEach(x => x.remove());
  const m = document.createElement('meta'); m.name = 'theme-color'; m.content = dk ? '#171c3d' : '#e4e9ff'; document.head.append(m);
}
function chrome() {
  $('#hd').innerHTML = `<button class="cb" data-a="moon" aria-label="Dark mode">${ico('moon')}</button><div id="ttl">${LOGO}<span>Lifetrack</span><i id="st"></i></div><button class="cb" data-a="bell" aria-label="Notifications">${ico('bell')}<b id="bdg" hidden></b></button>`;
  $('#tabs').innerHTML = [['home', 'home', 'Today'], ['goals', 'trophy', 'Goals'], ['calendar', 'cal', 'Calendar'], ['more', 'gear', 'More']].map(x => x === '+' ? `<button class="plus" data-a="plus" aria-label="Add">${ico('plus')}</button>` : `<a href="#${x[0]}" data-t="${x[0]}">${ico(x[1])}<span>${x[2]}</span></a>`).join('');
}
function updateBell() { const n = alerts().length, b = $('#bdg'); if (b) { b.hidden = !n; b.textContent = n; } }
// ───────── stuck tasks (carried over 3+ times) ─────────
const snz = () => { try { return JSON.parse(localStorage.getItem('gt_snz') || '{}'); } catch (_) { return {}; } };
const stuck = () => live('tasks').filter(t => t.status === 'open' && !t.routine_id && (t.carried_count || 0) >= 3 && (snz()[t.id] || '') < today()).sort((a, b) => b.carried_count - a.carried_count);
function stuckCard() {
  const t = stuck()[0]; if (!t) return '';
  return `<div class="stk"><b>“${esc(t.title)}” keeps slipping</b><span class="m">Carried over ${t.carried_count} times. Make it easier to start:</span><div class="chips"><button class="chip" data-a="skb" data-id="${t.id}">✂️ Break it down</button><button class="chip" data-a="skd" data-id="${t.id}">📅 Pick a day</button><button class="chip" data-a="skx" data-id="${t.id}">🗑️ Drop it</button><button class="chip" data-a="sks" data-id="${t.id}">Keep</button></div></div>`;
}
// ───────── weekly summary ─────────
function weekInfo(m) {
  const e = addD(m, 6), pm = addD(m, -7), pe = addD(m, -1);
  const P = (a, b) => live('tasks').filter(t => t.status !== 'cancelled' && t.original_date >= a && t.original_date <= b), cur = P(m, e), prev = P(pm, pe);
  const r = x => pct(x.filter(t => t.status === 'done').length, x.length), cats = {};
  cur.forEach(t => { const g = t.goal_id && get('goals', t.goal_id), c = (g && g.category) || 'Unlinked'; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if (t.status === 'done') cats[c][0]++; });
  const cl = Object.entries(cats).map(([c, v]) => ({ c, d: v[0], n: v[1], p: pct(v[0], v[1]) })).sort((a, b) => b.p - a.p);
  const hs = live('goals').filter(g => g.track && g.status !== 'archived').map(g => ({ g, s: stats(g) })).sort((a, b) => b.s.cur - a.s.cur);
  return { n: cur.length, d: cur.filter(t => t.status === 'done').length, p: r(cur), delta: prev.length ? r(cur) - r(prev) : null, cl, top: hs[0] && hs[0].s.cur ? hs[0] : null, slip: cur.filter(t => t.carried_count > 0).sort((a, b) => b.carried_count - a.carried_count).slice(0, 3), evs: live('events').filter(x => x.event_date > e && x.event_date <= addD(e, 7)).sort((a, b) => a.event_date.localeCompare(b.event_date)).slice(0, 5) };
}
// ───────── push notifications ─────────
const b64u = k => { const p = '='.repeat((4 - k.length % 4) % 4), r = atob((k + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); };
async function pushSave(v) {
  try {
    if (v.on && (await Notification.requestPermission()) !== 'granted') return toast('Allowed? Turn it on in iOS Settings → Notifications → Lifetrack');
    const reg = await navigator.serviceWorker.ready, old = await reg.pushManager.getSubscription();
    if (!v.on) { if (old) { await sb.from('push_subs').delete().eq('endpoint', old.endpoint); await old.unsubscribe(); } localStorage.setItem('gt_push', JSON.stringify(v)); return toast('Notifications off'); }
    const sub = old || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(C.VAPID_PUBLIC_KEY) }), j = sub.toJSON();
    const { error } = await sb.from('push_subs').upsert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, remind: !!v.remind, morning: v.morning || null, evening: v.evening || null, enabled: true, updated_at: new Date().toISOString() }, { onConflict: 'endpoint' });
    if (error) throw error; localStorage.setItem('gt_push', JSON.stringify(v)); toast('Notifications on ✓');
  } catch (e) { console.warn(e); toast('Could not enable: ' + (e.message || e)); }
}
// ───────── events (calendar reminders) ─────────
const evStart = e => new Date(`${e.event_date}T${e.event_time || '09:00'}:00`);
const evRemind = e => e.remind_min == null ? null : new Date(evStart(e) - e.remind_min * 60000);
const RM = [['', 'No reminder'], ['0', 'At the time'], ['10', '10 minutes before'], ['30', '30 minutes before'], ['60', '1 hour before'], ['1440', '1 day before']];
const dayEvents = d => live('events').filter(e => e.event_date === d).sort((a, b) => (a.event_time || '').localeCompare(b.event_time || ''));
const eRow = (e, showDate) => `<div class="row ev"><span class="bd" style="--c:#8b5cf6">📌</span><div class="tt" data-a="em" data-id="${e.id}"><b>${esc(e.title)}</b><span class="m">${showDate ? e.event_date.slice(5) + ' · ' : ''}${e.event_time || 'All day'}${e.remind_min != null ? ' · 🔔 ' + (RM.find(x => x[0] === String(e.remind_min)) || [0, ''])[1] : ''}</span></div></div>`;
function eventForm(e, pre = {}) {
  sheet(e ? 'Edit event' : 'New event', [
    { k: 'title', l: 'Event', r: 1 }, { k: 'event_date', l: 'Date', t: 'date', r: 1 }, { k: 'event_time', l: 'Time (optional)', t: 'time' },
    { k: 'remind_min', l: 'Remind me', t: 'sel', o: RM }, { k: 'notes', l: 'Notes', t: 'area' }
  ], e || { event_date: today(), remind_min: 30, ...pre }, v => {
    v.remind_min = v.remind_min == null ? null : +v.remind_min;
    if (e) { Object.assign(e, v); put('events', e); } else mk('events', v);
    if (v.remind_min != null && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission();
    toast(v.remind_min != null ? 'Saved — reminder set' : 'Event saved'); render(true);
  }, 'After saving, tap the event → “Add to iPhone Calendar” to be reminded even when this app is closed.');
}
const icsEsc = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
function icsOf(e) {
  const d = e.event_date.replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lifetrack//EN', 'BEGIN:VEVENT', `UID:${e.id}@lifetrack`, `DTSTAMP:${stamp}`, `SUMMARY:${icsEsc(e.title)}`];
  if (e.notes) L.push(`DESCRIPTION:${icsEsc(e.notes)}`);
  if (e.event_time) { const [h, m] = e.event_time.split(':').map(Number), en = new Date(+evStart(e) + 3600e3); L.push(`DTSTART:${d}T${pad(h)}${pad(m)}00`, `DTEND:${ds(en).replace(/-/g, '')}T${pad(en.getHours())}${pad(en.getMinutes())}00`); }
  else L.push(`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${addD(e.event_date, 1).replace(/-/g, '')}`);
  if (e.remind_min != null) { const off = e.event_time ? -e.remind_min : 540 - e.remind_min; L.push('BEGIN:VALARM', `TRIGGER:${off < 0 ? '-' : ''}PT${Math.abs(off)}M`, 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(e.title)}`, 'END:VALARM'); }
  L.push('END:VEVENT', 'END:VCALENDAR'); return L.join('\r\n');
}
async function addToCal(e) {
  const blob = new Blob([icsOf(e)], { type: 'text/calendar' }), f = new File([blob], 'event.ics', { type: 'text/calendar' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f], title: e.title }); } catch (_) { return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'event.ics'; a.click();
}
const eventMenu = e => menu(e.title, [['Edit', () => eventForm(e)], ['Add to iPhone Calendar (reminds even when closed)', () => addToCal(e)], ['Delete', () => { e.deleted_at = new Date().toISOString(); put('events', e); render(true); }, 'd']]);

// ───────── routines (repeating tasks + streaks) ─────────
const WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], WO = [1, 2, 3, 4, 5, 6, 0], ALLD = [0, 1, 2, 3, 4, 5, 6];
const routineText = r => r.kind === 'times' ? `${r.freq}× per week` : (r.days || []).length === 7 ? 'Every day' : (r.days || []).slice().sort((a, b) => (a || 7) - (b || 7)).map(d => WD[d]).join(', ');
function routineForm(r) {
  const g0 = r && get('goals', r.goal_id);
  let kind = r ? (r.kind === 'times' ? 'times' : (r.days || []).length === 7 ? 'daily' : 'days') : 'daily', days = new Set(r && r.kind !== 'times' ? r.days : ALLD), freq = r ? r.freq || 3 : 3;
  const cur = (g0 && g0.category) || 'Personal', o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>${r ? 'Edit routine' : 'New routine'}</h3><input id="rn" placeholder="e.g. Study German" autocomplete="off" required value="${esc(r ? r.title : '')}">
<div class="chips" id="rk"><button type="button" class="chip" data-k="daily">Every day</button><button type="button" class="chip" data-k="days">Specific days</button><button type="button" class="chip" data-k="times">× per week</button></div>
<div class="chips" id="rd">${WO.map(d => `<button type="button" class="chip" data-w="${d}">${WD[d]}</button>`).join('')}</div>
<div class="step" id="rs"><button type="button" class="b2" data-s="-1">−</button><b id="rv"></b><button type="button" class="b2" data-s="1">＋</button><span class="m">times per week</span></div>
<label>Category<select id="rc">${CATS.map(c => `<option${c === cur ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
<div class="rw">${r ? `<button type="button" class="b3" id="rx">Delete</button><button type="button" class="b2" id="rp">${r.status === 'paused' ? 'Resume' : 'Pause'}</button>` : ''}<button class="b1">Save</button></div></form>`;
  document.body.append(o);
  const cl = () => o.remove(), paint = () => { $$('[data-k]', o).forEach(b => b.classList.toggle('on', b.dataset.k === kind)); $$('[data-w]', o).forEach(b => b.classList.toggle('on', days.has(+b.dataset.w))); $('#rd', o).style.display = kind === 'days' ? '' : 'none'; $('#rs', o).style.display = kind === 'times' ? '' : 'none'; $('#rv', o).textContent = freq; };
  paint(); if (!r) setTimeout(() => $('#rn', o).focus(), 60);
  o.onclick = e => {
    if (e.target === o) return cl(); const k = e.target.closest('[data-k]'), w = e.target.closest('[data-w]'), st2 = e.target.closest('[data-s]');
    if (k) { kind = k.dataset.k; if (kind === 'daily') days = new Set(ALLD); } if (w) { const d = +w.dataset.w; days.has(d) ? days.delete(d) : days.add(d); } if (st2) freq = Math.max(1, Math.min(7, freq + +st2.dataset.s)); paint();
  };
  const rx = $('#rx', o), rp = $('#rp', o);
  if (rx) rx.onclick = () => { cl(); r.deleted_at = new Date().toISOString(); put('routines', r); if (g0) { g0.status = 'archived'; put('goals', g0); } render(true); toast('Routine deleted'); };
  if (rp) rp.onclick = () => { cl(); r.status = r.status === 'paused' ? 'active' : 'paused'; put('routines', r); render(true); };
  $('form', o).onsubmit = e => {
    e.preventDefault(); const title = $('#rn', o).value.trim(); if (!title) return; if (kind === 'days' && !days.size) return toast('Pick at least one day');
    const cat = $('#rc', o).value, dd = { title, kind: kind === 'times' ? 'times' : 'days', days: kind === 'times' ? [] : kind === 'daily' ? ALLD : [...days].sort(), freq: kind === 'times' ? freq : 1, priority: 2 }; cl();
    const gd = { title, category: cat, track: true, track_mode: kind === 'times' ? 'weekly' : 'daily', freq: dd.freq, rest_days: kind === 'times' ? [] : ALLD.filter(x => !dd.days.includes(x)) };
    let g = g0; if (g) { Object.assign(g, gd); put('goals', g); } else g = mk('goals', { ...gd, habit: true, level: 'weekly', priority: 2, metric: 'complete', weight: 1, status: 'active', current: 0, sort: 0, start_date: today() });
    if (r) { Object.assign(r, dd, { goal_id: g.id }); put('routines', r); } else mk('routines', { ...dd, goal_id: g.id, status: 'active', start_date: today() });
    genRoutines(); toast('Routine saved'); render(true);
  };
}
function vRoutines() {
  const rs = live('routines');
  return `<a class="bk" href="#more">‹ More</a><h1>Routines</h1><p class="m">Things you repeat appear in Today by themselves and feed your streaks.</p><button class="b1" data-a="addrt">＋ New routine</button><div class="rows">${rs.map(r => { const g = get('goals', r.goal_id), s = g ? stats(g) : null, c = cc(g && g.category); return `<div class="row" data-a="rt" data-id="${r.id}"><span class="bd" style="--c:${c[1]}">${c[0]}</span><div class="gt"><b>${esc(r.title)}</b><span class="m">${routineText(r)}${r.status === 'paused' ? ' · paused' : ''}${s ? ' · 🔥 ' + s.cur : ''}</span></div>›</div>`; }).join('') || '<div class="empty"><div>🔁</div><b>No routines yet</b><span>Add things you repeat, like studying or the gym</span></div>'}</div>`;
}
function vReflect(d) {
  d = d || today(); const ts = dayTasks(d), dn = ts.filter(t => t.status === 'done'), op = ts.filter(t => t.status === 'open'), e = get('journal', hid('daily' + d)), b = e && !e.deleted_at ? e.body : {};
  const hard = b.hard != null ? b.hard : [b.difficulties, b.mistakes, b.improve].filter(Boolean).join('\n'), p = pct(dn.length, ts.length);
  return `<a class="bk" href="#home">‹ Home</a><div class="ctr"><button class="ic" data-a="rday" data-id="${addD(d, -1)}">‹</button><b>${d === today() ? 'Reflect on today' : d}</b><button class="ic" data-a="rday" data-id="${addD(d, 1)}">›</button></div>
<div class="card"><div class="ch"><b>${dn.length} of ${ts.length} done</b><span class="pc">${p}%</span></div>${bar(p, 'ok')}${dn.length ? `<p class="m">✓ ${dn.map(t => esc(t.title)).join(' · ')}</p>` : ''}${op.length ? `<p class="m">Not yet: ${op.map(t => esc(t.title)).join(' · ')}</p>` : ''}</div>
<div class="card" id="rf2">${[['learned', 'What did I learn today?', b.learned], ['hard', 'What was hard — and what will I do better?', hard], ['tomorrow', 'Tomorrow’s focus', b.tomorrow]].map(([k, l, v]) => `<label class="m" style="display:block;margin-top:10px">${l}<textarea data-k="${k}" rows="3">${esc(v || '')}</textarea></label>`).join('')}
<div class="rw"><button class="b2" data-a="plan" data-id="${addD(d, 1)}">＋ Plan tomorrow</button><button class="b1" data-a="refsave" data-id="${d}">Save</button></div></div>`;
}
const qform = (ph, attrs = '') => `<form class="qf" data-qf="task" ${attrs}><input id="qt" placeholder="${ph}" autocomplete="off" enterkeyhint="done"><button class="b1">Add</button></form>`;
function vHome() {
  const t0 = today(), d = U.hd || t0, past = d < t0;
  const ts = past ? live('tasks').filter(t => t.status !== 'cancelled' && (t.original_date === d || t.due_date === d || t.completed_date === d)) : dayTasks(d);
  const dn = ts.filter(t => t.status === 'done').length, op = ts.filter(t => t.status === 'open').sort((a, b) => (b.carried_count > 0) - (a.carried_count > 0) || byPri(a, b)), evs = dayEvents(d);
  const lab = d === t0 ? 'Today' : d === addD(t0, -1) ? 'Yesterday' : d === addD(t0, 1) ? 'Tomorrow' : pd(d).toLocaleDateString('en', { weekday: 'short', day: 'numeric', month: 'short' });
  const full = pd(d).toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' }), first = op[0], rest = op.slice(1, 4);
  let card;
  if (first) {
    const g = first.goal_id && get('goals', first.goal_id), par = g && g.parent_id && get('goals', g.parent_id), real = g && !g.habit;
    const chip = real ? (par ? esc(par.title) + ' › ' : '') + esc(g.title) : '', sib = real ? live('tasks').filter(t => t.goal_id === g.id && t.status !== 'cancelled') : [], k = Math.min(sib.filter(t => t.status === 'done').length + 1, sib.length);
    const segs = sib.length > 1 ? `<div class="sg">${sib.slice(0, 8).map((t, i) => `<i class="${i < k ? 'on' : ''}"></i>`).join('')}</div><div class="sm">Step ${k} of ${sib.length}</div>` : '';
    card = `<div class="nw"><div class="nl">${first.carried_count > 0 ? 'CARRIED OVER · ' : ''}NEXT ACTION</div><div class="nt" data-a="tm" data-id="${first.id}">${esc(first.title)}</div>${chip ? `<span class="nc">${chip}</span>` : ''}${segs}<button class="nb" data-a="tg" data-id="${first.id}">Mark done</button></div>`;
  } else card = `<div class="nw ok"><div class="nl">${ts.length ? 'ALL DONE' : 'NOTHING PLANNED'}</div><div class="nt">${ts.length ? 'Everything for this day is done.' : 'This day is clear.'}</div></div>`;
  const dw = new Date().getDay(), wm = dw === 0 ? wk(t0) : dw === 1 ? wk(addD(t0, -1)) : null, wr = wm && get('reviews', hid('weekly' + wm)), wcard = wm && !(wr && !wr.deleted_at) ? `<a class="wkc" href="#review/weekly/${wm}"><span>📊</span><div><b>Your week in review</b><span class="m">See how the week went and plan the next one</span></div>${ico('chev', 'cv')}</a>` : '';
  return `<div class="dn"><button class="ic" data-a="hd" data-id="${addD(d, -1)}" aria-label="Previous day">‹</button><div class="dc" data-a="hd" data-id="${t0}" title="Back to today"><span class="m">${full}</span><h1>${lab}</h1></div><button class="ic" data-a="hd" data-id="${addD(d, 1)}" aria-label="Next day">›</button></div>
<div class="m dsub">${ts.length ? `${dn} of ${ts.length} done` : 'No tasks yet'}${d !== t0 ? ' · tap the title to return to today' : ''}</div>
${d === t0 ? wcard + stuckCard() : ''}${card}
${evs.length ? `<div class="th">EVENTS</div><div class="rows">${evs.map(e => eRow(e)).join('')}</div>` : ''}${rest.length ? `<div class="th">THEN</div><div class="rows">${rest.map(tRow).join('')}</div>` : ''}${op.length > 4 ? `<a class="m" href="#list/daily/${d}">+${op.length - 4} more · see all</a>` : ts.length > 1 ? `<a class="m" href="#list/daily/${d}">See the whole day ›</a>` : ''}
${d <= t0 ? `<a class="rfl" href="#reflect/${d}">Reflect on this day ›</a>` : '<div style="height:70px"></div>'}
<div class="hb"><button class="b1" data-a="add" data-id="weekly">＋ Add goal</button><button class="b2" data-a="addtk" data-id="${d}">＋ Add task</button></div>`;
}
function vGoals() {
  const t0 = today(), ts = dayTasks(t0), dn = ts.filter(t => t.status === 'done').length, left = ts.length - dn, h = new Date().getHours();
  let set = gl().filter(g => !g.parent_id && g.status === 'active' && g.level !== 'daily'); const ann = set.filter(g => g.level === 'annual'); if (ann.length) set = ann;
  const op = set.length ? Math.round(set.reduce((a, g) => a + prog(g), 0) / set.length) : 0, y = new Date().getFullYear(), exp = (Date.now() - new Date(y, 0, 1)) / (new Date(y + 1, 0, 1) - new Date(y, 0, 1)) * 100;
  const msg = !set.length ? 'Add your first goal to start tracking.' : op >= exp - 10 ? `You’re on track for your goals this ${ann.length ? 'year' : 'period'}!` : 'A bit behind the pace — small steps catch you up.';
  const sub = !ts.length ? 'Keep going. You’re making great progress.' : left ? `${left} task${left > 1 ? 's' : ''} left today. You’ve got this.` : 'All done today — great work!';
  const rows = [['daily', 'Daily Goals & Tasks', 'check', ts.length, dn, pct(dn, ts.length)], ...[['weekly', 'Weekly Goals', 'cal'], ['monthly', 'Monthly Goals', 'cal2'], ['quarterly', 'Quarterly Goals', 'cal3'], ['annual', 'Annual Goals', 'trophy']].map(([l, n, i]) => {
    const gs = gl().filter(g => g.level === l && g.status !== 'archived'); return [l, n, i, gs.length, gs.filter(g => g.status === 'done' || prog(g) >= 100).length, gs.length ? Math.round(gs.reduce((a, g) => a + prog(g), 0) / gs.length) : 0];
  })].map(([l, n, i, t, d, pr]) => `<a class="lv" href="#list/${l}" style="--c:${LC[l]}"><span class="li">${ico(i)}</span><span class="mid"><b>${n}</b><span class="m">${d} / ${t} completed</span></span><span class="rt2"><b>${pr}%</b>${bar(pr)}</span>${ico('chev', 'cv')}</a>`).join('');
  const dw = new Date().getDay(), wm = dw === 0 ? wk(t0) : dw === 1 ? wk(addD(t0, -1)) : null, wr = wm && get('reviews', hid('weekly' + wm)), wcard = wm && !(wr && !wr.deleted_at) ? `<a class="wkc" href="#review/weekly/${wm}"><span>📊</span><div><b>Your week in review</b><span class="m">See how the week went and plan the next one</span></div>${ico('chev', 'cv')}</a>` : '';
  const eod = get('reviews', hid('daily' + t0)), evs = dayEvents(t0), top = ts.filter(t => t.status === 'open').sort((a, b) => (b.carried_count > 0) - (a.carried_count > 0) || byPri(a, b)).slice(0, 3);
  const today3 = `<div class="qh"><h2>Today</h2><a href="#list/daily">See all ${ico('arrow')}</a></div>${evs.length || top.length ? `<div class="rows">${evs.map(e => eRow(e)).join('')}${top.map(tRow).join('')}</div>` : `<div class="empty"><div>${ts.length ? '🎉' : '🌤️'}</div><b>${ts.length ? 'All done for today' : 'Nothing planned yet'}</b><span>${ts.length ? 'Enjoy the rest of your day' : 'Tap ＋ to add a task, goal, event or routine'}</span></div>`}${left > top.length ? `<a class="m" href="#list/daily">+${left - top.length} more</a>` : ''}`;
  return `<h1 style="margin:6px 0 12px">Goals</h1>
<div class="pg">${MTN}<div class="pgt"><div class="pl">Overall Progress</div><div class="pn">${op}%</div><div class="pb"><i style="width:${op}%"></i></div><div class="pm">${msg}</div></div><a class="go" href="#list/${ann.length || !set.length ? 'annual' : 'weekly'}" aria-label="Open goals">${ico('chev')}</a></div>
<div class="lvs">${rows}</div>
<button class="b1" data-a="add" data-id="weekly" style="margin-top:6px;width:100%">＋ New goal</button>
<div class="eod"><span class="stv">${ico('star')}</span><div class="eo"><b>Reflect on your day</b><span>${eod && !eod.deleted_at ? 'Written today ✓' : 'Take a moment to look back and plan tomorrow'}</span></div><a class="rvb" href="#reflect/${t0}">Reflect ${ico('arrow')}</a></div>`;
}
function vList(l, d) {
  if (!LV.includes(l)) return vHome();
  if (l === 'daily') {
    d = d || today(); const ts = dayTasks(d), dn = ts.filter(t => t.status === 'done').length, evs = dayEvents(d);
    const eod = ts.filter(t => t.is_eod).sort(byPri), rest = ts.filter(t => !t.is_eod);
    const co = rest.filter(t => t.carried_count > 0 && t.status !== 'done').sort(byPri), main = rest.filter(t => !co.includes(t)).sort(byPri);
    const cn = live('tasks').filter(t => t.status === 'cancelled' && t.due_date === d);
    const sec = (h, a) => a.length ? `<h2>${h}</h2><div class="rows">${a.map(tRow).join('')}</div>` : '';
    return `<div class="ctr"><button class="ic" data-a="day" data-id="${addD(d, -1)}">‹</button><b>${d === today() ? 'Today' : d}</b><button class="ic" data-a="day" data-id="${addD(d, 1)}">›</button></div>
<div class="card"><div class="ch"><span>${dn} of ${ts.length} done</span><span class="pc">${pct(dn, ts.length)}%</span></div>${bar(pct(dn, ts.length), 'ok')}</div>
${qform('＋ Add a task…', `data-d="${d}"`)}<div class="chips"><button class="chip" data-a="addev" data-id="${d}">📌 Event</button><button class="chip" data-a="addeod" data-id="${d}">🌙 End-of-Day item</button><a class="chip" href="#focus">🎧 Focus</a></div>
${evs.length ? `<h2>Events</h2><div class="rows">${evs.map(e => eRow(e)).join('')}</div>` : ''}${sec('Carried over', co)}${sec('Tasks', main)}${sec('End-of-Day Review', eod)}${sec('Cancelled', cn)}${!ts.length && !evs.length ? '<p class="m">Nothing planned. Add your first task for this day.</p>' : '<p class="m">Swipe right to finish · swipe left for options</p>'}${d !== today() ? `<a href="#list/daily">Back to today</a>` : ''}`;
  }
  const gs = gl().filter(g => g.level === l && (U.gf === 'all' || g.status === 'active' || g.status === 'done')).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  return `<div class="gh" style="--c:${LC[l]}"><span class="bd lg">${LI[l]}</span><h1>${LN[l]}</h1></div>
<button class="b1" data-a="add" data-id="${l}">＋ New goal</button><div class="rows">${gs.map(gRow).join('') || '<div class="empty"><div>🌱</div><b>No goals here yet</b><span>Tap “New goal” to plant the first one</span></div>'}</div>
<button class="lnk" data-a="gf" data-id="${U.gf === 'all' ? 'active' : 'all'}">${U.gf === 'all' ? 'Hide paused & archived' : 'Show paused & archived'}</button>`;
}
function vGoal(id) {
  const g = get('goals', id); if (!g || g.deleted_at) return '<p class="m">Goal not found.</p>';
  const p = prog(g), kids = kidsOf(id).sort((a, b) => (a.sort || 0) - (b.sort || 0)), ts = live('tasks').filter(t => t.goal_id === id).sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.due_date.localeCompare(b.due_date));
  const par = g.parent_id && get('goals', g.parent_id), dep = g.depends_on && get('goals', g.depends_on), leaf = !kids.length;
  const notes = live('journal').filter(j => j.kind === 'goal' && j.goal_id === id).sort((a, b) => b.entry_date.localeCompare(a.entry_date));
  const hist = all('goal_history').filter(h => h.goal_id === id).length, num = ['numbers', 'pages', 'sessions'].includes(g.metric), canUpd = leaf && g.metric !== 'complete' && !(g.metric === 'steps' && ts.length);
  return `<a class="bk" href="#${par ? 'goal/' + par.id : 'list/' + g.level}">‹ ${par ? esc(par.title) : LN[g.level]}</a><div class="gh" style="--c:${cc(g.category)[1]}"><span class="bd lg">${cc(g.category)[0]}</span><h1>${esc(g.title)}</h1><button class="ic" data-a="gm" data-id="${id}" aria-label="More">⋯</button></div>
<div class="m">${LN[g.level]} · ${esc(g.category || '')} · ${PRI.find(x => x[0] == g.priority)?.[1] || ''} priority · ${g.status}${g.start_date ? ' · ' + g.start_date : ''}${g.end_date ? ' → ' + g.end_date : ''}</div>
${dep && prog(dep) < 100 && dep.status !== 'done' ? `<p class="err">Blocked by: <a href="#goal/${dep.id}">${esc(dep.title)}</a></p>` : ''}
<div class="card"><div class="ch">${ring(p, 64, true, cc(g.category)[1])}<span class="m">${leaf && num ? `${g.current || 0} / ${g.target || '?'} ${g.metric}` : leaf && g.metric === 'percentage' ? 'manual %' : kids.length ? `${kids.length} parts` : ''}</span></div>${bar(p, p >= 100 ? 'ok' : '', cc(g.category)[1])}
<div class="rw">${canUpd ? `<button class="b2" data-a="gp" data-id="${id}">Update progress</button>` : `<button class="b2" data-a="gd" data-id="${id}">${g.status === 'done' ? 'Reopen' : 'Mark done'}</button>`}<button class="b1" data-a="fq">＋ Add step</button></div></div>
${g.description ? `<p>${esc(g.description)}</p>` : ''}
${kids.length ? `<h2>Parts</h2><div class="rows">${kids.map(k => `<a class="row" href="#goal/${k.id}" style="color:var(--tx)"><div class="gt"><b>${esc(k.title)}</b><span class="m">${k.level}${k.weight != 1 ? ' · weight ' + k.weight : ''}</span>${bar(prog(k))}</div><span class="pc">${prog(k)}%</span></a>`).join('')}</div>` : ''}
<h2>Steps</h2>${ts.length ? `<div class="rows">${ts.map(tRow).join('')}</div>` : ''}${qform('＋ Add a step…', `data-g="${id}"`)}${!ts.length && !kids.length ? '<p class="m">Add small steps — progress fills in as you finish them.</p>' : ''}
<h2>Goal journal</h2><div class="card"><textarea id="gn" rows="2" placeholder="What did you learn or notice?"></textarea><div class="rw"><button class="b2" data-a="gnote" data-id="${id}">Add note</button></div>${notes.map(n => `<p><span class="m">${n.entry_date}</span><br>${esc(n.body.text)}</p>`).join('')}</div>
<p class="m">${hist} saved version${hist === 1 ? '' : 's'} of this plan · link tasks to the lowest-level goal so progress is never counted twice.</p>`;
}
function calMini(g, st2) {
  const t0 = today(), ym = t0.slice(0, 7), dim = new Date(+ym.slice(0, 4), +ym.slice(5), 0).getDate(), off = (pd(ym + '-01').getDay() + 6) % 7;
  let h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="dh">${x}</span>`).join('') + '<span></span>'.repeat(off);
  for (let i = 1; i <= dim; i++) { const d = `${ym}-${pad(i)}`, on = st2.set.has(d); h += `<button class="d ${on ? 'on' : ''} ${isRest(g, d) && !on ? 'rs' : ''} ${d === t0 ? 'td' : ''} ${d > t0 ? 'nx' : ''}" data-a="ck" data-id="${g.id}" data-d="${d}">${i}</button>`; }
  return `<div class="cal"><div class="grid">${h}</div></div>`;
}
function vCons() {
  const gs = live('goals').filter(g => g.track && g.status !== 'archived');
  return `<h1>Consistency</h1>${gs.map(g => {
    const s = stats(g), u = g.track_mode === 'weekly' ? 'weeks' : 'days';
    return `<section class="card cs" style="--c:${cc(g.category)[1]}"><div class="ch"><a class="ct" href="${g.habit ? '#routines' : '#goal/' + g.id}">${cc(g.category)[0]} ${esc(g.title)}</a><span class="m">${g.track_mode === 'weekly' ? g.freq + '× / week' : 'daily'}</span></div>
<div class="kp"><div><b>${s.cur}</b><span>Current ${u}</span></div><div><b>${s.best}</b><span>Best ${u}</span></div><div><b>${s.pct}%</b><span>This month</span></div></div>
<div class="m">${s.inMonth} ${g.track_mode === 'weekly' ? 'sessions' : 'days done'} this month · tap a day to mark it</div>${calMini(g, s)}
${s.missed.length ? `<p class="m">Missed (last 30 days): ${s.missed.slice(0, 12).map(d => d.slice(5)).join(', ')}${s.missed.length > 12 ? '…' : ''}</p>` : ''}</section>`;
  }).join('') || '<p class="m">No tracked goals yet. Edit a goal and switch on “Track consistency”.</p>'}`;
}
function chart(b) {
  const W = 320, H = 110, mx = Math.max(1, ...b.flatMap(x => [x.a, x.b])), bw = W / b.length, w = Math.max(2, bw * .38), k = Math.ceil(b.length / 7);
  return `<svg class="cht" viewBox="0 0 ${W} ${H + 14}">${b.map((x, i) => `<rect class="r1" x="${i * bw + bw * .08}" y="${H - x.a / mx * H}" width="${w}" height="${x.a / mx * H}"/><rect class="r2" x="${i * bw + bw * .08 + w + 1}" y="${H - x.b / mx * H}" width="${w}" height="${x.b / mx * H}"/>${i % k === 0 ? `<text x="${i * bw}" y="${H + 11}">${esc(x.l)}</text>` : ''}`).join('')}</svg><div class="m">Grey: planned · Blue: completed</div>`;
}
function vAn() {
  const t0 = today(); if (!U.to) U.to = t0; if (!U.from) U.from = addD(t0, -29);
  const { from, to } = U, T = live('tasks');
  const P = T.filter(t => t.status !== 'cancelled' && t.original_date >= from && t.original_date <= to);
  const dn = P.filter(t => t.status === 'done').length, op = P.filter(t => t.status === 'open').length, cr = P.filter(t => t.carried_count > 0).length;
  const act = T.filter(t => t.completed_date && t.completed_date >= from && t.completed_date <= to).length;
  const span = (pd(to) - pd(from)) / 864e5, mode = span <= 45 ? 'd' : span <= 200 ? 'w' : 'm', key = d => mode === 'd' ? d : mode === 'w' ? wk(d) : d.slice(0, 7);
  const bk = {}; for (let d = from; d <= to; d = addD(d, mode === 'm' ? 28 : 1)) { const k = key(d); bk[k] = bk[k] || { l: mode === 'm' ? k.slice(2) : k.slice(5), a: 0, b: 0 }; }
  P.forEach(t => { const k = key(t.original_date); if (bk[k]) bk[k].a++; });
  T.forEach(t => { if (t.completed_date && t.completed_date >= from && t.completed_date <= to) { const k = key(t.completed_date); if (bk[k]) bk[k].b++; } });
  const cats = {}; P.forEach(t => { const g = t.goal_id && get('goals', t.goal_id), c = g?.category || 'Unlinked'; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if (t.status === 'done') cats[c][0]++; });
  const cl = Object.entries(cats).map(([c, v]) => ({ c, d: v[0], n: v[1], p: pct(v[0], v[1]) })).sort((a, b) => b.p - a.p);
  const y = to.slice(0, 4), yr = Array.from({ length: 12 }, (_, i) => { const m = `${y}-${pad(i + 1)}`, a = T.filter(t => t.status !== 'cancelled' && t.original_date.startsWith(m)); return { l: String(i + 1), a: a.length, b: a.filter(t => t.status === 'done').length }; });
  const gd = gl().filter(g => g.end_date && g.end_date >= from && g.end_date <= to);
  const q = (l, a, b) => `<button class="chip" data-a="rng" data-id="${a}|${b}">${l}</button>`;
  return `<h1>Analytics</h1><div class="chips">${q('7d', addD(t0, -6), t0)}${q('30d', addD(t0, -29), t0)}${q('90d', addD(t0, -89), t0)}${q('This year', t0.slice(0, 4) + '-01-01', t0)}${q('All', T.reduce((m, t) => t.original_date < m ? t.original_date : m, t0), t0)}</div>
<div class="rw"><label class="m">From<input type="date" data-u="from" value="${from}"></label><label class="m">To<input type="date" data-u="to" value="${to}"></label></div>
<div class="card"><div class="kp"><div><b>${P.length}</b><span>Planned</span></div><div><b>${dn}</b><span>Completed</span></div><div><b>${op}</b><span>Incomplete</span></div><div><b>${cr}</b><span>Carried over</span></div><div><b>${pct(dn, P.length)}%</b><span>Completion</span></div><div><b>${act}</b><span>Done in period</span></div></div>${chart(Object.values(bk))}</div>
<h2>By area</h2><div class="rows">${cl.map(c => `<div class="row"><div class="gt"><b>${esc(c.c)}</b><span class="m">${c.d} of ${c.n} tasks</span>${bar(c.p)}</div><span class="pc">${c.p}%</span></div>`).join('') || '<p class="m" style="padding:12px">No tasks in this period.</p>'}</div>
${cl.length > 1 ? `<p class="m">Most progress: ${esc(cl[0].c)} · Least committed: ${esc(cl[cl.length - 1].c)}</p>` : ''}
<h2>Goals due in this period</h2><div class="rows">${gd.map(gRow).join('') || '<p class="m" style="padding:12px">None.</p>'}</div>
<h2>Year ${y}</h2><div class="card">${chart(yr)}</div><p class="m">Numbers come from the permanent history (original date, completion date, carry-overs), not just today's task status.</p>`;
}
function vJournal() {
  const list = live('journal').sort((a, b) => b.entry_date.localeCompare(a.entry_date)).slice(0, 60);
  const snip = j => esc((j.kind === 'daily' ? (j.body.learned || j.body.hard || j.body.tomorrow || Object.values(j.body).find(Boolean)) : j.body.text) || '').slice(0, 90);
  return `<a class="bk" href="#more">‹ More</a><h1>Journal</h1><a class="b1" style="display:block;text-align:center" href="#reflect/${today()}">Reflect on today</a><h2>Entries</h2><div class="rows">${list.map(j => { const g = j.goal_id && get('goals', j.goal_id); return `<a class="row" href="${j.kind === 'daily' ? '#reflect/' + j.entry_date : '#goal/' + j.goal_id}" style="color:var(--tx)"><div class="gt"><b>${j.entry_date}${g ? ' · ' + esc(g.title) : ''}</b><span class="m">${snip(j)}</span></div></a>`; }).join('') || '<p class="m" style="padding:12px">No entries yet.</p>'}</div>`;
}
function vCal(ym) {
  ym = ym || today().slice(0, 7); const [y, m] = ym.split('-').map(Number), dim = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7, t0 = today();
  const step = n => { const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  let h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="dh">${x}</span>`).join('') + '<span></span>'.repeat(off);
  const T = live('tasks').filter(t => t.status !== 'cancelled'), G = gl().filter(g => g.end_date && g.status !== 'archived'), E = live('events');
  for (let i = 1; i <= dim; i++) {
    const d = `${ym}-${pad(i)}`, o = T.filter(t => t.due_date === d && t.status === 'open').length, dn = T.filter(t => t.completed_date === d).length, dl = G.filter(g => g.end_date === d).length, ne = E.filter(e => e.event_date === d).length;
    h += `<a class="d ${d === t0 ? 'td' : ''}" href="#list/daily/${d}" style="color:var(--tx)">${i}<span class="dots">${ne ? '<i style="background:#8b5cf6"></i>' : ''}${o ? '<i style="background:var(--ac)"></i>' : ''}${dn ? '<i style="background:var(--ok)"></i>' : ''}${dl ? '<i style="background:var(--er)"></i>' : ''}</span></a>`;
  }
  const up = G.filter(g => g.end_date >= t0 && g.status !== 'done').sort((a, b) => a.end_date.localeCompare(b.end_date)).slice(0, 6);
  const upE = E.filter(e => e.event_date >= t0).sort((a, b) => (a.event_date + (a.event_time || '')).localeCompare(b.event_date + (b.event_time || ''))).slice(0, 6);
  return `<div class="ctr"><span><button class="ic" data-a="cal" data-id="${y - 1}-${pad(m)}">«</button><button class="ic" data-a="cal" data-id="${step(-1)}">‹</button></span><b>${new Date(y, m - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</b><span><button class="ic" data-a="cal" data-id="${step(1)}">›</button><button class="ic" data-a="cal" data-id="${y + 1}-${pad(m)}">»</button></span></div>
<button class="b1" data-a="addev" data-id="${t0}">📌 Remind me of an event</button>
<div class="cal"><div class="grid">${h}</div></div><p class="m">Purple: events · Blue: open tasks · Green: done · Red: goal deadline · tap a day to open it</p>
${upE.length ? `<h2>Upcoming events</h2><div class="rows">${upE.map(e => eRow(e, true)).join('')}</div>` : ''}${up.length ? `<h2>Goal deadlines</h2><div class="rows">${up.map(gRow).join('')}</div>` : ''}`;
}
function vFocus() {
  const t0 = today(), ts = dayTasks(t0), dn = ts.filter(t => t.status === 'done').length, op = ts.filter(t => t.status === 'open').sort(byPri);
  return `<div class="fxh">Focus</div><div class="card"><div class="ch"><span>${dn} of ${ts.length}</span><span class="pc">${pct(dn, ts.length)}%</span></div>${bar(pct(dn, ts.length), 'ok')}</div>
<div class="rows">${op.map(tRow).join('') || '<p class="m" style="padding:14px">All done for today. 🎉</p>'}</div><a class="b2" style="display:block;text-align:center;color:var(--tx)" href="#home">Exit focus</a>`;
}
function dStats(a, b) { const T = live('tasks').filter(t => t.status !== 'cancelled' && t.original_date >= a && t.original_date <= b); return { n: T.length, d: T.filter(t => t.status === 'done').length, T }; }
const REV = {
  weekly: [['wins', 'What went well this week?'], ['change', 'What will I change?'], ['focus', 'Focus for next week']],
  daily: [['done', 'What did I accomplish?'], ['notdone', 'What did I not accomplish?'], ['learned', 'What did I learn?'], ['improve', 'What will I improve tomorrow?']],
  monthly: [['delay', 'Why were goals delayed?'], ['changes', 'Adjustments needed for next month']],
  annual: [['wins', 'Key achievements'], ['plan', 'Plan vs results'], ['lessons', 'Most important lessons'], ['next', 'Goals for next year']]
};
function vRevs() {
  const t0 = today();
  return `<a class="bk" href="#more">‹ More</a><h1>Reviews</h1><div class="rows">${[['daily', t0, 'Daily Review'], ['weekly', wk(t0), 'Weekly Review'], ['monthly', t0.slice(0, 7), 'Monthly Review'], ['annual', t0.slice(0, 4), 'Annual Review']].map(([p, k, l]) => `<a class="row" href="#review/${p}/${k}" style="color:var(--tx)"><div class="gt"><b>${l}</b><span class="m">${k}${get('reviews', hid(p + k)) && !get('reviews', hid(p + k)).deleted_at ? ' · written' : ''}</span></div>›</a>`).join('')}</div>
<h2>Previous</h2><div class="rows">${live('reviews').sort((a, b) => b.period_key.localeCompare(a.period_key)).map(r => `<a class="row" href="#review/${r.period}/${r.period_key}" style="color:var(--tx)"><div class="gt"><b>${r.period} · ${r.period_key}</b></div>›</a>`).join('')}</div>`;
}
function weekCard(k) {
  const w = weekInfo(k);
  return `<div class="card"><div class="m">Week of ${k}</div><div class="kp"><div><b>${w.p}%</b><span>Completion</span></div><div><b>${w.d}/${w.n}</b><span>Tasks done</span></div><div><b>${w.delta == null ? '–' : (w.delta > 0 ? '+' : '') + w.delta + '%'}</b><span>vs last week</span></div></div>
${w.top ? `<p>🔥 Best streak: <b>${esc(w.top.g.title)}</b> — ${w.top.s.cur} ${w.top.g.track_mode === 'weekly' ? 'weeks' : 'days'}</p>` : ''}
${w.cl.length > 1 ? `<p>💪 Strongest: <b>${esc(w.cl[0].c)}</b> (${w.cl[0].p}%) · Needs attention: <b>${esc(w.cl[w.cl.length - 1].c)}</b> (${w.cl[w.cl.length - 1].p}%)</p>` : ''}
${w.slip.length ? `<p>🔁 Kept slipping: ${w.slip.map(t => `${esc(t.title)} (×${t.carried_count})`).join(', ')}</p>` : ''}
${w.evs.length ? `<p class="m">Next week: ${w.evs.map(e => `${e.event_date.slice(5)} ${esc(e.title)}`).join(' · ')}</p>` : ''}</div>`;
}
function vRev(p, k) {
  if (p === 'daily') return vReflect(k); if (!REV[p]) return vRevs();
  const e = get('reviews', hid(p + k)), a = e && !e.deleted_at ? e.answers : {}, t0 = today();
  let from, to; if (p === 'daily') from = to = k; else if (p === 'weekly') { from = k; to = addD(k, 6); } else if (p === 'monthly') { from = k + '-01'; to = k + '-31'; } else { from = k + '-01-01'; to = k + '-12-31'; }
  const s = dStats(from, to), gdone = gl().filter(g => g.end_date && g.end_date >= from && g.end_date <= to), late = gdone.filter(g => g.end_date < t0 && prog(g) < 100 && g.status !== 'done');
  const doneT = live('tasks').filter(t => t.completed_date >= from && t.completed_date <= to);
  return `<a class="bk" href="#reviews">‹ Reviews</a><h1>${p[0].toUpperCase() + p.slice(1)} review</h1><div class="m">${k}</div>
<div class="card"><div class="kp"><div><b>${pct(s.d, s.n)}%</b><span>Completion</span></div><div><b>${s.d}/${s.n}</b><span>Tasks done</span></div><div><b>${gdone.filter(g => g.status === 'done' || prog(g) >= 100).length}</b><span>Goals completed</span></div></div>
${p !== 'daily' ? `<div class="m">Overdue goals: ${late.map(g => esc(g.title)).join(', ') || 'none'}</div>` : doneT.length ? `<div class="m">Done: ${doneT.map(t => esc(t.title)).join(' · ')}</div>` : ''}</div>
${p === 'weekly' ? weekCard(k) : ''}<div class="card" id="rf" data-p="${p}" data-k="${k}">${REV[p].map(([x, l]) => `<label class="m" style="display:block;margin-top:10px">${l}<textarea data-k="${x}" rows="3">${esc(a[x] || '')}</textarea></label>`).join('')}<div class="rw"><button class="b1" data-a="rsave">Save review</button></div></div>`;
}
function vTrash() {
  const rows = [...all('goals').filter(g => g.deleted_at).map(g => ['goals', g, 'Goal']), ...all('tasks').filter(t => t.deleted_at).map(t => ['tasks', t, 'Task'])].sort((a, b) => b[1].deleted_at.localeCompare(a[1].deleted_at));
  return `<a class="bk" href="#more">‹ More</a><h1>Trash</h1><p class="m">Deleted items stay here and in the cloud. Restoring a goal brings back its parts and tasks.</p><div class="rows">${rows.map(([t, r, l]) => `<div class="row"><div class="gt"><b>${esc(r.title)}</b><span class="m">${l} · deleted ${r.deleted_at.slice(0, 10)}</span></div><button class="chip" data-a="rest" data-id="${t}|${r.id}">Restore</button></div>`).join('') || '<p class="m" style="padding:12px">Trash is empty.</p>'}</div>`;
}
function vBackup() {
  return `<a class="bk" href="#more">‹ More</a><h1>Backup & restore</h1><div class="card"><p>Your data is saved on this device and in your Supabase project. A file backup adds one more copy.</p><div class="rw"><button class="b1" data-a="export">Export backup (.json)</button></div><label class="m">Restore from a backup file<input type="file" accept="application/json" id="imp"></label><p class="m">Restoring merges: newer versions win, nothing is deleted.</p></div>
${S.conf.length ? `<h2>Sync conflicts (${S.conf.length})</h2><p class="m">These edits were made offline but a newer version already existed in the cloud. The cloud version was kept; yours is saved here.</p><div class="rows">${S.conf.map((c, i) => `<div class="row"><div class="gt"><b>${esc(c.row.title || c.t)}</b><span class="m">${c.t} · ${c.at.slice(0, 16).replace('T', ' ')}</span></div><button class="chip" data-a="cres" data-id="${i}">Use mine</button><button class="chip" data-a="cdis" data-id="${i}">Dismiss</button></div>`).join('')}</div>` : ''}`;
}
function vSearch() {
  return `<a class="bk" href="#home">‹ Home</a><h1>Search</h1><input id="q" placeholder="Search goals and tasks" autofocus><div id="qr"></div>`;
}
function vMore() {
  const L = [['#analytics', '📊', 'Analytics', '#2f80ff'], ['#routines', '🔁', 'Routines & habits', '#22b866'], ['#consistency', '🔥', 'Streaks & consistency', '#ff9f0a'], ['#journal', '📓', 'Journal', '#8b5cf6'], ['#reviews', '🧭', 'Weekly, monthly & annual reviews', '#30d158'], ['#search', '🔎', 'Search goals & tasks', '#0a84ff'], ['#focus', '🎧', 'Focus mode', '#bf5af2'], ['#trash', '🗑️', 'Trash', '#8e8e93'], ['#backup', '💾', 'Backup, restore & conflicts' + (S.conf.length ? ` (${S.conf.length})` : ''), '#ff9f0a']];
  return `<h1>More</h1><div class="rows">${L.map(([h, ic, l, c]) => `<a class="row" href="${h}" style="color:var(--tx);--c:${c}"><span class="bd">${ic}</span><div class="gt"><b>${l}</b></div>›</a>`).join('')}</div>
<div class="rw"><button class="b2" data-a="push">🔔 Notifications</button>${sb ? (S.uid && S.uid !== 'local' ? '<button class="b2" data-a="signout">Sign out</button>' : '<button class="b2" data-a="signin">Sign in</button>') : ''}</div>
<p class="m">Notifications reach you even when the app is closed (after installing it to the Home Screen). ${sb ? '' : 'Supabase is not configured: data stays on this device only.'}</p><p class="m">Install: Safari → Share → Add to Home Screen.</p>`;
}
function showAuth(msg = '') {
  $('#app').innerHTML = `<form class="auth card" id="af"><h1>Sign in</h1><p class="m">Your goals sync across iPhone and iPad.</p><label class="m">Email<input type="email" id="em" required autocomplete="email"></label><label class="m">Password<input type="password" id="pw" required minlength="6" autocomplete="current-password"></label><div class="rw"><button class="b1" data-m="in">Sign in</button><button type="button" class="b2" data-m="up">Create account</button></div><div class="err">${esc(msg)}</div></form>`;
  const go = async m => {
    const email = $('#em').value, password = $('#pw').value; if (!email || !password) return;
    const { data, error } = m === 'up' ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
    if (error) return showAuth(error.message);
    if (!data.session) return showAuth('Check your email to confirm, then sign in.');
    onUser(data.session.user);
  };
  $('#af').onsubmit = e => { e.preventDefault(); go('in'); }; $('[data-m=up]').onclick = () => go('up');
}
function onUser(u) {
  if (S.uid === 'local') { TB.forEach(t => Object.values(S.d[t]).forEach(r => { r.user_id = u.id; S.dirty[t][r.id] = 1; })); } // adopt data made before signing in
  else if (S.uid && S.uid !== u.id) { TB.forEach(t => { S.d[t] = {}; S.dirty[t] = {}; S.pulled[t] = null; }); S.conf = []; } S.uid = u.id; save(); start(); }

// ───────── router & actions ─────────
const V = { goals: vGoals, routines: vRoutines, reflect: vReflect, home: vHome, list: vList, goal: vGoal, consistency: vCons, analytics: vAn, journal: vJournal, more: vMore, calendar: vCal, focus: vFocus, reviews: vRevs, review: vRev, trash: vTrash, backup: vBackup, search: vSearch };
function render(keep) {
  const [v, a, b] = (location.hash.slice(1) || 'home').split('/'), y = window.scrollY;
  document.body.classList.toggle('fx', v === 'focus');
  $('#app').innerHTML = (V[v] || vHome)(a, b);
  const tab = { home: 'home', focus: 'home', reflect: 'home', goals: 'goals', list: 'goals', goal: 'goals', calendar: 'calendar' }[v] || 'more'; $$('#tabs a').forEach(x => x.classList.toggle('on', x.dataset.t === tab)); updateBell();
  if (v === 'backup') $('#imp').onchange = importFile;
  if (v === 'search') $('#q').oninput = e => { const q = e.target.value.toLowerCase(); $('#qr').innerHTML = q.length < 2 ? '' : `<div class="rows">${live('goals').filter(g => (g.title + ' ' + (g.description || '')).toLowerCase().includes(q)).map(gRow).join('')}${live('tasks').filter(t => (t.title + ' ' + (t.notes || '')).toLowerCase().includes(q)).map(tRow).join('')}</div>`; };
  if (keep !== true) { const ap = $('#app'); ap.classList.remove('enter'); void ap.offsetWidth; ap.classList.add('enter'); }
  window.scrollTo(0, keep === true ? y : 0);
}
function importFile(e) {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(x => {
    const j = JSON.parse(x); if (j.app !== 'goal-tracker' || !j.data) throw 0; let n = 0;
    TB.forEach(t => Object.values(j.data[t] || {}).forEach(r => { const l = S.d[t][r.id]; if (!l || r.updated_at > l.updated_at) { r.user_id = S.uid; S.d[t][r.id] = r; S.dirty[t][r.id] = 1; n++; } }));
    save(); sync(); toast(`Restored ${n} items`); render();
  }).catch(() => toast('Not a valid backup file'));
}
const A = {
  tg: id => {
    const t = get('tasks', id), was = t.status === 'done', onHome = (location.hash.replace('#', '').split('/')[0] || 'home') === 'home'; was ? undo(t) : setDone(t, onHome && U.hd && U.hd < today() ? U.hd : undefined);
    if (!was) { U.pop = id; buzz(12); } render(true); U.pop = null;
    const ts = dayTasks(today()); if (!was && ts.length && ts.every(x => x.status === 'done') && location.hash.replace('#', '').split('/')[0] !== 'goal') { burst(); toast('All done for today 🎉'); buzz([20, 40, 20]); }
  },
  tm: id => taskMenu(get('tasks', id)),
  hd: d => { U.hd = d === today() ? null : d; render(true); }, addtk: d => quickTask({ due_date: d }),
  plus: () => menu('Add', [['✅  Task', () => quickTask()], ['🎯  Goal', () => quickGoal({})], ['📌  Event with reminder', () => eventForm(null, { event_date: today() })], ['🔁  Routine (repeats by itself)', () => routineForm()], ['🌙  Reflect on today', () => { location.hash = '#reflect/' + today(); }]]),
  push: () => {
    if (!sb || !S.uid || S.uid === 'local') return toast('Sign in first');
    if (!C.VAPID_PUBLIC_KEY) return toast('Add VAPID_PUBLIC_KEY to config.js first');
    if (!('PushManager' in window) || !('serviceWorker' in navigator)) return toast('Install the app: Safari → Share → Add to Home Screen, then open it from there');
    const c = JSON.parse(localStorage.getItem('gt_push') || '{"on":false,"remind":true,"morning":"07:30","evening":"21:00"}');
    sheet('Notifications', [{ k: 'on', l: 'Notifications on', t: 'chk' }, { k: 'remind', l: 'Reminders for events & tasks', t: 'chk' }, { k: 'morning', l: 'Morning plan at (empty = off)', t: 'time' }, { k: 'evening', l: 'Evening reflection at (empty = off)', t: 'time' }], c, pushSave, 'Sunday evening you also get your weekly review.');
  },
  skb: id => { const t = get('tasks', id); sheet('Break it down', [{ k: 'lines', l: 'Smaller first steps — one per line', t: 'area', rows: 5 }], {}, v => { const L = v.lines.split('\n').map(x => x.trim()).filter(Boolean); if (!L.length) return; const d = today(); L.forEach(x => mk('tasks', { title: x, goal_id: t.goal_id || null, due_date: d, original_date: d, priority: t.priority || 2, status: 'open', carried_count: 0, is_eod: false })); t.status = 'cancelled'; put('tasks', t); mk('task_events', { task_id: t.id, kind: 'cancelled', day: d }); toast('Split into ' + L.length + ' steps'); render(true); }, `Replaces “${t.title}” with steps small enough to start today.`); },
  skd: id => { const t = get('tasks', id); sheet('Pick a day', [{ k: 'd', l: 'Do it on', t: 'date', r: 1 }], { d: addD(today(), 2) }, v => { mk('task_events', { task_id: t.id, kind: 'postponed', from_date: t.due_date, to_date: v.d, day: today() }); t.due_date = v.d; t.carried_count = 0; put('tasks', t); render(true); }); },
  skx: id => { const t = get('tasks', id); t.status = 'cancelled'; put('tasks', t); mk('task_events', { task_id: t.id, kind: 'cancelled', day: today() }); render(true); },
  sks: id => { const z = snz(); z[id] = addD(today(), 2); localStorage.setItem('gt_snz', JSON.stringify(z)); render(true); },
  addev: d => eventForm(null, { event_date: d }), em: id => eventMenu(get('events', id)),
  rt: id => routineForm(get('routines', id)), addrt: () => routineForm(),
  gm: id => { const g = get('goals', id); menu(g.title, [['Edit', () => A.ge(id)], ['Split into parts', () => A.gs(id)], ['Add a sub-goal', () => A.addkid(id)], [g.status === 'done' ? 'Reopen' : 'Mark done', () => A.gd(id)], [g.status === 'paused' ? 'Resume' : 'Pause', () => A.gpz(id)], [g.status === 'archived' ? 'Unarchive' : 'Archive', () => A.gar(id)], ['Move to Trash', () => { delGoal(id); location.hash = '#list/' + g.level; }, 'd']]); },
  fq: () => { const i = $('#qt'); if (i) { i.scrollIntoView({ block: 'center', behavior: 'smooth' }); i.focus(); } },
  rday: d => { location.hash = '#reflect/' + d; }, plan: d => quickTask({ due_date: d }),
  refsave: d => { const a = {}; $$('#rf2 textarea').forEach(x => a[x.dataset.k] = x.value.trim()); const id = hid('daily' + d), e = get('journal', id); if (e) { e.body = a; e.deleted_at = null; put('journal', e); } else mk('journal', { id, kind: 'daily', goal_id: null, entry_date: d, body: a });
    const ts = dayTasks(d), ans = { done: ts.filter(t => t.status === 'done').map(t => t.title).join(', '), notdone: ts.filter(t => t.status === 'open').map(t => t.title).join(', '), learned: a.learned, improve: a.hard }, r = get('reviews', id); if (r) { r.answers = ans; r.deleted_at = null; put('reviews', r); } else mk('reviews', { id, period: 'daily', period_key: d, answers: ans }); toast('Saved'); },
  add: l => l === 'daily' ? quickTask() : quickGoal({ level: l }),
  moon: () => { const r = document.documentElement, dk = r.dataset.theme === 'dark' || (!r.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches), n = dk ? 'light' : 'dark'; r.dataset.theme = n; localStorage.setItem('gt_theme', n); themeColor(); },
  bell: () => { const a = alerts(); menu('Notifications', a.length ? a.map(([l, h]) => [l, () => { location.hash = h; }]) : [['You’re all caught up 🎉', () => { }]]); },
  addtask: d => taskForm(null, { due_date: d }), addeod: d => taskForm(null, { due_date: d, is_eod: true }),
  addgt: id => taskForm(null, { goal_id: id }),
  addkid: id => { const g = get('goals', id); LV.indexOf(g.level) >= 2 ? quickGoal({ parent_id: id, level: LV[LV.indexOf(g.level) - 1], category: g.category }) : taskForm(null, { goal_id: id }); },
  day: d => { location.hash = '#list/daily/' + d; }, cal: ym => { location.hash = '#calendar/' + ym; },
  gf: f => { U.gf = f; render(true); },
  ge: id => goalForm(get('goals', id)), gs: id => splitForm(get('goals', id)),
  gp: id => { const g = get('goals', id); sheet('Update progress', g.metric === 'percentage' ? [{ k: 'current', l: 'Progress %', t: 'num' }] : [{ k: 'current', l: `Done so far (${g.metric})`, t: 'num' }, { k: 'target', l: 'Target', t: 'num' }], g, v => { mk('goal_history', { goal_id: g.id, snapshot: { ...g } }); Object.assign(g, v); put('goals', g); render(true); }); },
  gd: id => { const g = get('goals', id); g.status = g.status === 'done' ? 'active' : 'done'; put('goals', g); render(true); },
  gpz: id => { const g = get('goals', id); g.status = g.status === 'paused' ? 'active' : 'paused'; put('goals', g); render(true); },
  gar: id => { const g = get('goals', id); g.status = g.status === 'archived' ? 'active' : 'archived'; put('goals', g); render(true); },
  gdel: id => menu('Move this goal, its parts and tasks to Trash?', [['Move to Trash', () => { const g = get('goals', id); delGoal(id); location.hash = '#list/' + g.level; }, 'd']]),
  up: id => { reorder(id, -1); render(true); }, dn: id => { reorder(id, 1); render(true); },
  gnote: id => { const x = $('#gn').value.trim(); if (!x) return; mk('journal', { kind: 'goal', goal_id: id, entry_date: today(), body: { text: x } }); render(true); },
  ck: (id, b) => { const d = b.dataset.d, on = !stats(get('goals', id)).set.has(d); setCheck(id, d, on); render(true); },
  rng: v => { [U.from, U.to] = v.split('|'); render(true); },
  rsave: () => { const f = $('#rf'), answers = {}; $$('textarea', f).forEach(x => answers[x.dataset.k] = x.value.trim()); const id = hid(f.dataset.p + f.dataset.k), e = get('reviews', id); if (e) { e.answers = answers; e.deleted_at = null; put('reviews', e); } else mk('reviews', { id, period: f.dataset.p, period_key: f.dataset.k, answers }); toast('Review saved'); },
  rest: v => { const [t, id] = v.split('|'); restore(t, id); render(true); toast('Restored'); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'goal-tracker', v: 1, at: new Date().toISOString(), data: S.d })], { type: 'application/json' })); a.download = `goal-tracker-backup-${today()}.json`; a.click(); },
  cres: i => { const c = S.conf[i]; c.row.updated_at = new Date().toISOString(); S.d[c.t][c.row.id] = c.row; S.dirty[c.t][c.row.id] = 1; S.conf.splice(i, 1); save(); sync(); render(true); },
  cdis: i => { S.conf.splice(i, 1); save(); render(true); },
  theme: () => { const r = document.documentElement, n = { '': 'light', light: 'dark', dark: '' }[r.dataset.theme || '']; n ? r.dataset.theme = n : delete r.dataset.theme; localStorage.setItem('gt_theme', n); toast('Theme: ' + (n || 'auto')); },
  notif: () => 'Notification' in window ? Notification.requestPermission().then(p => toast('Notifications: ' + p)) : toast('Not supported in this browser'),
  signout: async () => { await sb.auth.signOut(); S.uid = null; save(); showAuth(); }, signin: () => showAuth()
};
document.addEventListener('click', e => { if (U.swAt && Date.now() - U.swAt < 350) return; const b = e.target.closest('[data-a]'); if (b && b.tagName !== 'INPUT') A[b.dataset.a]?.(b.dataset.id, b, e); });
document.addEventListener('change', e => { const b = e.target; if (b.dataset.u) { U[b.dataset.u] = b.value; render(true); } });
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.qf !== 'task') return; e.preventDefault();
  const i = $('input', f); let title = i.value.trim(); if (!title) return;
  let pri = 2, due = f.dataset.d || today(); if (/!+$/.test(title)) { pri = 3; title = title.replace(/\s*!+$/, ''); }
  const m = title.match(/\s+(tomorrow|tmrw|tmr)$/i); if (m) { due = addD(today(), 1); title = title.slice(0, m.index); }
  mk('tasks', { title, goal_id: f.dataset.g || null, due_date: due, original_date: due, priority: pri, status: 'open', carried_count: 0, is_eod: false });
  buzz(8); render(true); setTimeout(() => { const n = $('#qt'); n && n.focus(); }, 30);
});
let sx = 0, sy = 0, sel = null, sdx = 0, smv = false;
document.addEventListener('touchstart', e => { const r = e.target.closest('[data-sw]'); if (!r || e.target.closest('button')) { sel = null; return; } sel = r; r.parentElement.classList.add('on'); sx = e.touches[0].clientX; sy = e.touches[0].clientY; sdx = 0; smv = false; r.style.transition = 'none'; }, { passive: true });
document.addEventListener('touchmove', e => {
  if (!sel) return; const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
  if (!smv && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { sel.style.transform = ''; sel.parentElement.classList.remove('on'); sel = null; return; }
  if (Math.abs(dx) > 10) { smv = true; sdx = Math.max(-130, Math.min(130, dx)); sel.style.transform = `translateX(${sdx}px)`; if (e.cancelable) e.preventDefault(); }
}, { passive: false });
document.addEventListener('touchend', () => {
  if (!sel) return; const r = sel, id = r.dataset.sw, dx = sdx; sel = null; r.parentElement.classList.remove('on'); r.style.transition = 'transform .2s'; r.style.transform = '';
  if (smv) { U.swAt = Date.now(); if (dx > 80) A.tg(id); else if (dx < -80) taskMenu(get('tasks', id)); }
});
addEventListener('hashchange', () => render());
addEventListener('online', sync);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.uid) { if (carry() + genRoutines()) render(true); sync(); } });

// reminders (fire while the app is open)
function notify(m) { toast('⏰ ' + m); if ('Notification' in window && Notification.permission === 'granted') try { new Notification(m); } catch (_) { } }
setInterval(() => {
  const seen = JSON.parse(localStorage.getItem('gt_n') || '{}'), now = Date.now();
  [...live('tasks').filter(t => t.status === 'open'), ...live('goals').filter(g => g.status === 'active')].forEach(x => { if (x.remind_at && new Date(x.remind_at) <= now && !seen[x.id + x.remind_at]) { seen[x.id + x.remind_at] = 1; notify(x.title); } });
  live('events').forEach(e => { const r = evRemind(e), k = 'e' + e.id + e.event_date + e.event_time + e.remind_min; if (r && r <= now && now - r < 864e5 && !seen[k]) { seen[k] = 1; notify(e.title + (e.event_time ? ' · ' + e.event_time : '')); } });
  localStorage.setItem('gt_n', JSON.stringify(seen));
}, 30000);

// ───────── boot ─────────
function start() { carry(); genRoutines(); render(); sync(); }
chrome();
(async function boot() {
  const th = localStorage.getItem('gt_theme'); document.documentElement.dataset.theme = th || 'dark'; try { themeColor(); } catch (_) { }
  if (!C.SUPABASE_URL) { S.uid = S.uid || 'local'; save(); return start(); } // no cloud configured: local-only mode
  if (!sb) return S.uid ? start() : ($('#app').innerHTML = '<p class="card">Connect to the internet once to load the sync library, then reload.</p>');
  const { data } = await sb.auth.getSession();
  if (data.session) onUser(data.session.user); else if (S.uid && S.uid !== 'local' && !navigator.onLine) start(); else showAuth();
})();
})();
