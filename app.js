'use strict';
(() => {
// ───────── setup ─────────
const C = window.CFG || {};
const sb = window.supabase && C.SUPABASE_URL ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY) : null;
const TB = ['goals', 'tasks', 'task_events', 'checkins', 'journal', 'reviews', 'goal_history'];
const LV = ['daily', 'weekly', 'monthly', 'quarterly', 'annual'];
const LN = { daily: 'Daily Goals & Tasks', weekly: 'Weekly Goals', monthly: 'Monthly Goals', quarterly: 'Quarterly Goals', annual: 'Annual Goals' };
const CATS = ['Medical / Career', 'Learning', 'Fitness / Health', 'Personal', 'Financial', 'Other'];
const MET = [['complete', 'Complete / Incomplete'], ['percentage', 'Percentage'], ['steps', 'Steps (tasks)'], ['numbers', 'Numbers'], ['pages', 'Pages'], ['sessions', 'Sessions']];
const DN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const PRI = [[1, 'Low'], [2, 'Medium'], [3, 'High']];
const LC = { daily: '#0a84ff', weekly: '#32ade6', monthly: '#30d158', quarterly: '#ff9f0a', annual: '#bf5af2' };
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
const get = (t, id) => S.d[t][id];
let st = t => { const e = $('#st'); if (e) e.textContent = t; };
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
  if (pulled && !$('.ov')) { carry(); render(true); }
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
    if (t.status === 'open' && t.due_date < t0) {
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
  else { const ty = { text: 'text', date: 'date', num: 'number', dt: 'datetime-local' }[f.t || 'text']; i = `<input id="${id}" type="${ty}"${ty === 'number' ? ' step="any" inputmode="decimal"' : ''} value="${esc(f.t === 'dt' ? toLocal(v) : v)}"${req}>`; }
  return `<label>${esc(f.l)}${i}</label>`;
}
function val(f, el) {
  if (f.t === 'chk') return el.checked; const x = el.value;
  if (f.t === 'num') return x === '' ? null : +x; if (f.t === 'sel') return f.n ? +x : (x || null);
  if (f.t === 'dt') return x ? new Date(x).toISOString() : null; if (f.t === 'date') return x || null; return x.trim();
}
function sheet(title, fields, init, cb, note) {
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>${esc(title)}</h3>${note ? `<p class="m">${esc(note)}</p>` : ''}${fields.map(f => fld(f, init[f.k])).join('')}<div class="rw"><button type="button" class="b2">Cancel</button><button class="b1">Save</button></div></form>`;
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
  const gs = live('goals').filter(g => g.status !== 'archived' && g.status !== 'done').map(g => [g.id, `${g.title} (${g.level})`]);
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
  const parents = live('goals').filter(x => !ex.includes(x.id) && x.status !== 'archived').map(x => [x.id, `${x.title} (${x.level})`]);
  const init = g ? { ...g, rest_text: (g.rest_days || []).map(i => DN[i]).join(', ') } : { level: lvl, priority: 2, metric: 'complete', weight: 1, category: 'Personal', track_mode: 'daily', freq: 1, ...pre };
  sheet(g ? 'Edit goal' : 'New goal', [
    { k: 'title', l: 'Goal', r: 1 }, { k: 'level', l: 'Time level', t: 'sel', o: LV.map(l => [l, LN[l]]) },
    { k: 'parent_id', l: 'Part of (parent goal)', t: 'sel', o: [['', '— independent —'], ...parents] },
    { k: 'category', l: 'Category', t: 'sel', o: CATS }, { k: 'priority', l: 'Priority', t: 'sel', n: 1, o: PRI },
    { k: 'start_date', l: 'Start', t: 'date' }, { k: 'end_date', l: 'End / deadline', t: 'date' },
    { k: 'metric', l: 'Measure progress by', t: 'sel', o: MET }, { k: 'target', l: 'Target (for numbers / pages / sessions)', t: 'num' },
    { k: 'weight', l: 'Weight inside parent', t: 'num' }, { k: 'depends_on', l: 'Depends on', t: 'sel', o: [['', '— nothing —'], ...parents] },
    { k: 'track', l: 'Track consistency (streaks page)', t: 'chk' }, { k: 'track_mode', l: 'Streak type', t: 'sel', o: [['daily', 'Every day'], ['weekly', 'Times per week']] },
    { k: 'freq', l: 'Times per week (weekly type)', t: 'num' }, { k: 'rest_text', l: 'Planned rest days (e.g. fri, sat)', t: 'text' },
    { k: 'remind_at', l: 'Reminder', t: 'dt' }, { k: 'description', l: 'Description / notes', t: 'area' }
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
  return `<div class="row ${dn ? 'dn' : ''} ${t.status === 'cancelled' ? 'cn' : ''} ${t.priority == 3 && !dn ? 'hi' : ''}"><button class="ck${U.pop === t.id ? ' pop' : ''}" style="--c:${g ? cc(g.category)[1] : '#0a84ff'}" data-a="tg" data-id="${t.id}" aria-label="Toggle done">${dn ? '✓' : ''}</button><div class="tt"><b>${esc(t.title)}</b><span class="m">${t.carried_count && !dn ? `<em class="tag">Carried over ×${t.carried_count}</em> ` : ''}${g ? esc(g.title) + ' ' : ''}${t.priority == 3 ? '· High ' : ''}${t.is_eod ? '· End of day ' : ''}${dn && t.completed_date !== t.due_date ? '· done ' + t.completed_date + ' ' : ''}${t.remind_at ? '· ⏰ ' + toLocal(t.remind_at).slice(11) : ''}</span></div><button class="ic" data-a="tm" data-id="${t.id}" aria-label="Task menu">⋯</button></div>`;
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
  let lv = LQ.some(x => x[0] === pre.level) ? pre.level : 'weekly', touched = false;
  const o = document.createElement('div'); o.className = 'ov';
  o.innerHTML = `<form class="sh"><h3>${pre.parent_id ? 'New sub-goal' : 'New goal'}</h3><input id="qg" placeholder="What do you want to achieve?" autocomplete="off" required><div class="chips">${LQ.map(([k, l]) => `<button type="button" class="chip" data-lv="${k}">${l}</button>`).join('')}</div><label>Finish by<input type="date" id="qd"></label><div class="rw"><button type="button" class="b2" id="qm">More options</button><button class="b1">Add goal</button></div></form>`;
  document.body.append(o);
  const cl = () => o.remove(), paint = () => { $$('[data-lv]', o).forEach(b => b.classList.toggle('on', b.dataset.lv === lv)); if (!touched) $('#qd', o).value = endOf(lv); };
  paint(); setTimeout(() => $('#qg', o).focus(), 60);
  o.onclick = e => { if (e.target === o) cl(); const b = e.target.closest('[data-lv]'); if (b) { lv = b.dataset.lv; paint(); } };
  $('#qd', o).onchange = () => touched = true;
  $('#qm', o).onclick = () => { const v = { ...pre, title: $('#qg', o).value.trim(), level: lv, end_date: $('#qd', o).value || null }; cl(); goalForm(null, v); };
  $('form', o).onsubmit = e => {
    e.preventDefault(); const title = $('#qg', o).value.trim(); if (!title) return; const end = $('#qd', o).value || null; cl();
    const n = mk('goals', { title, level: lv, parent_id: pre.parent_id || null, category: pre.category || 'Personal', priority: 2, start_date: today(), end_date: end, metric: 'complete', target: null, current: 0, weight: 1, status: 'active', sort: live('goals').length, track: false, track_mode: 'daily', freq: 1, rest_days: [] });
    mk('goal_history', { goal_id: n.id, snapshot: { ...n } }); buzz(8);
    if (pre.parent_id) { toast('Sub-goal added'); render(true); } else location.hash = '#goal/' + n.id;
  };
}
const qform = (ph, attrs = '') => `<form class="qf" data-qf="task" ${attrs}><input id="qt" placeholder="${ph}" autocomplete="off" enterkeyhint="done"><button class="b1">Add</button></form>`;
function vHome() {
  const t0 = today(), ts = dayTasks(t0), dn = ts.filter(t => t.status === 'done').length, left = ts.length - dn, p = pct(dn, ts.length), h = new Date().getHours();
  const open = ts.filter(t => t.status === 'open').sort((a, b) => (b.carried_count > 0) - (a.carried_count > 0) || byPri(a, b)), fin = ts.filter(t => t.status === 'done');
  const show = [...open, ...fin].slice(0, 8);
  const streak = Math.max(0, ...live('goals').filter(g => g.track && g.status === 'active' && g.track_mode !== 'weekly').map(g => stats(g).cur));
  const tiles = LQ.map(([l, n]) => { const gs = live('goals').filter(g => g.level === l && g.status === 'active'), pr = gs.length ? Math.round(gs.reduce((a, g) => a + prog(g), 0) / gs.length) : 0; return `<a class="tile" href="#list/${l}" style="--c:${LC[l]}"><span class="bd">${LI[l]}</span><span class="tx"><b>${n}</b><span class="m">${gs.length ? gs.length + (gs.length > 1 ? ' goals' : ' goal') : 'Add a goal'}</span></span><span class="tp">${gs.length ? pr + '%' : '＋'}</span><i class="tb"><i style="width:${pr}%"></i></i></a>`; }).join('');
  return `<div class="hero"><div><div class="m">${new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}</div><h1>${h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'}</h1><div class="m">${!ts.length ? 'Your day is clear — add your first task.' : left ? `${left} left today` : 'All done — great work 🎉'}</div></div>${ring(p, 92)}</div>
<div class="chips">${streak ? `<a class="chip" href="#consistency" style="color:var(--wn)">🔥 ${streak}</a>` : ''}<a class="chip" href="#focus">Focus</a><a class="chip" href="#calendar">Calendar</a><button class="chip" data-a="add" data-id="weekly">＋ Goal</button></div>
${show.length ? `<div class="rows">${show.map(tRow).join('')}</div>` : ''}${ts.length > 8 ? `<a href="#list/daily" class="m">See all ${ts.length} ›</a>` : ''}
${qform('＋ Add a task for today…')}<p class="m" style="margin-top:-4px">Tip: end with ! for high priority, or “tomorrow” to plan ahead.</p>
<h2>Goals</h2><div class="tiles">${tiles}</div>`;
}
function vList(l, d) {
  if (!LV.includes(l)) return vHome();
  if (l === 'daily') {
    d = d || today(); const ts = dayTasks(d), dn = ts.filter(t => t.status === 'done').length;
    const eod = ts.filter(t => t.is_eod).sort(byPri), rest = ts.filter(t => !t.is_eod);
    const co = rest.filter(t => t.carried_count > 0 && t.status !== 'done').sort(byPri), main = rest.filter(t => !co.includes(t)).sort(byPri);
    const cn = live('tasks').filter(t => t.status === 'cancelled' && t.due_date === d);
    const sec = (h, a) => a.length ? `<h2>${h}</h2><div class="rows">${a.map(tRow).join('')}</div>` : '';
    return `<div class="ctr"><button class="ic" data-a="day" data-id="${addD(d, -1)}">‹</button><b>${d === today() ? 'Today' : d}</b><button class="ic" data-a="day" data-id="${addD(d, 1)}">›</button></div>
<div class="card"><div class="ch"><span>${dn} of ${ts.length} done</span><span class="pc">${pct(dn, ts.length)}%</span></div>${bar(pct(dn, ts.length), 'ok')}</div>
${qform('＋ Add a task…', `data-d="${d}"`)}<button class="b2" data-a="addeod" data-id="${d}">＋ End-of-Day item</button>
${sec('Carried over', co)}${sec('Tasks', main)}${sec('End-of-Day Review', eod)}${sec('Cancelled', cn)}${!ts.length ? '<p class="m">Nothing planned. Add your first task for this day.</p>' : ''}${d !== today() ? `<a href="#list/daily">Back to today</a>` : ''}`;
  }
  const gs = live('goals').filter(g => g.level === l && (U.gf === 'all' || g.status === U.gf)).sort((a, b) => (a.sort || 0) - (b.sort || 0));
  return `<div class="gh" style="--c:${LC[l]}"><span class="bd lg">${LI[l]}</span><h1>${LN[l]}</h1></div><div class="chips">${['active', 'paused', 'done', 'archived', 'all'].map(f => `<button class="chip ${U.gf === f ? 'on' : ''}" data-a="gf" data-id="${f}">${f}</button>`).join('')}</div>
<button class="b1" data-a="add" data-id="${l}">＋ New goal</button><div class="rows">${gs.map(gRow).join('') || '<div class="empty"><div>🌱</div><b>No goals here yet</b><span>Tap “New goal” to plant the first one</span></div>'}</div>`;
}
function vGoal(id) {
  const g = get('goals', id); if (!g || g.deleted_at) return '<p class="m">Goal not found.</p>';
  const p = prog(g), kids = kidsOf(id).sort((a, b) => (a.sort || 0) - (b.sort || 0)), ts = live('tasks').filter(t => t.goal_id === id).sort((a, b) => (a.status === 'done') - (b.status === 'done') || a.due_date.localeCompare(b.due_date));
  const par = g.parent_id && get('goals', g.parent_id), dep = g.depends_on && get('goals', g.depends_on), leaf = !kids.length;
  const notes = live('journal').filter(j => j.kind === 'goal' && j.goal_id === id).sort((a, b) => b.entry_date.localeCompare(a.entry_date));
  const hist = all('goal_history').filter(h => h.goal_id === id).length, num = ['numbers', 'pages', 'sessions'].includes(g.metric);
  return `<a class="bk" href="#${par ? 'goal/' + par.id : 'list/' + g.level}">‹ ${par ? esc(par.title) : LN[g.level]}</a><div class="gh" style="--c:${cc(g.category)[1]}"><span class="bd lg">${cc(g.category)[0]}</span><h1>${esc(g.title)}</h1></div>
<div class="m">${LN[g.level]} · ${esc(g.category || '')} · ${PRI.find(x => x[0] == g.priority)?.[1] || ''} priority · ${g.status}${g.start_date ? ' · ' + g.start_date : ''}${g.end_date ? ' → ' + g.end_date : ''}</div>
${dep && prog(dep) < 100 && dep.status !== 'done' ? `<p class="err">Blocked by: <a href="#goal/${dep.id}">${esc(dep.title)}</a></p>` : ''}
<div class="card"><div class="ch">${ring(p, 64, true, cc(g.category)[1])}<span class="m">${leaf && num ? `${g.current || 0} / ${g.target || '?'} ${g.metric}` : leaf && g.metric === 'percentage' ? 'manual %' : kids.length ? `${kids.length} parts` : ''}</span></div>${bar(p, p >= 100 ? 'ok' : '', cc(g.category)[1])}
<div class="rw">${leaf && g.metric !== 'complete' && !(g.metric === 'steps' && ts.length) ? `<button class="b2" data-a="gp" data-id="${id}">Update progress</button>` : ''}<button class="b2" data-a="gd" data-id="${id}">${g.status === 'done' ? 'Reopen' : 'Mark done'}</button></div></div>
${g.description ? `<p>${esc(g.description)}</p>` : ''}
<div class="rw"><button class="b2" data-a="ge" data-id="${id}">Edit</button><button class="b2" data-a="gs" data-id="${id}">Split into parts</button><button class="b2" data-a="gpz" data-id="${id}">${g.status === 'paused' ? 'Resume' : 'Pause'}</button><button class="b2" data-a="gar" data-id="${id}">${g.status === 'archived' ? 'Unarchive' : 'Archive'}</button></div>
${kids.length ? '<h2>Parts</h2>' : ''}<div class="rows">${kids.map(k => `<div class="row"><a class="gt" href="#goal/${k.id}" style="color:var(--tx)"><b>${esc(k.title)}</b><span class="m">${k.level}${k.weight != 1 ? ' · weight ' + k.weight : ''}</span>${bar(prog(k))}</a><span class="pc">${prog(k)}%</span><button class="ic" data-a="up" data-id="${k.id}">↑</button><button class="ic" data-a="dn" data-id="${k.id}">↓</button></div>`).join('')}</div>
<button class="b2" data-a="addkid" data-id="${id}">＋ Sub-goal</button>
<h2>Steps</h2>${ts.length ? `<div class="rows">${ts.map(tRow).join('')}</div>` : ''}${qform('＋ Add a step…', `data-g="${id}"`)}${!ts.length && !kids.length ? '<p class="m">Add small steps — progress fills in as you finish them.</p>' : ''}
<h2>Goal journal</h2><div class="card"><textarea id="gn" rows="2" placeholder="What did you learn or notice?"></textarea><div class="rw"><button class="b2" data-a="gnote" data-id="${id}">Add note</button></div>${notes.map(n => `<p><span class="m">${n.entry_date}</span><br>${esc(n.body.text)}</p>`).join('')}</div>
<p class="m">${hist} saved version${hist === 1 ? '' : 's'} of this plan · tasks should be linked to the lowest-level goal so progress is never counted twice.</p>
<button class="b3" data-a="gdel" data-id="${id}">Move goal to Trash</button>`;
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
    return `<section class="card cs" style="--c:${cc(g.category)[1]}"><div class="ch"><a class="ct" href="#goal/${g.id}">${cc(g.category)[0]} ${esc(g.title)}</a><span class="m">${g.track_mode === 'weekly' ? g.freq + '× / week' : 'daily'}</span></div>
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
  const gd = live('goals').filter(g => g.end_date && g.end_date >= from && g.end_date <= to);
  const q = (l, a, b) => `<button class="chip" data-a="rng" data-id="${a}|${b}">${l}</button>`;
  return `<h1>Analytics</h1><div class="chips">${q('7d', addD(t0, -6), t0)}${q('30d', addD(t0, -29), t0)}${q('90d', addD(t0, -89), t0)}${q('This year', t0.slice(0, 4) + '-01-01', t0)}${q('All', T.reduce((m, t) => t.original_date < m ? t.original_date : m, t0), t0)}</div>
<div class="rw"><label class="m">From<input type="date" data-u="from" value="${from}"></label><label class="m">To<input type="date" data-u="to" value="${to}"></label></div>
<div class="card"><div class="kp"><div><b>${P.length}</b><span>Planned</span></div><div><b>${dn}</b><span>Completed</span></div><div><b>${op}</b><span>Incomplete</span></div><div><b>${cr}</b><span>Carried over</span></div><div><b>${pct(dn, P.length)}%</b><span>Completion</span></div><div><b>${act}</b><span>Done in period</span></div></div>${chart(Object.values(bk))}</div>
<h2>By area</h2><div class="rows">${cl.map(c => `<div class="row"><div class="gt"><b>${esc(c.c)}</b><span class="m">${c.d} of ${c.n} tasks</span>${bar(c.p)}</div><span class="pc">${c.p}%</span></div>`).join('') || '<p class="m" style="padding:12px">No tasks in this period.</p>'}</div>
${cl.length > 1 ? `<p class="m">Most progress: ${esc(cl[0].c)} · Least committed: ${esc(cl[cl.length - 1].c)}</p>` : ''}
<h2>Goals due in this period</h2><div class="rows">${gd.map(gRow).join('') || '<p class="m" style="padding:12px">None.</p>'}</div>
<h2>Year ${y}</h2><div class="card">${chart(yr)}</div><p class="m">Numbers come from the permanent history (original date, completion date, carry-overs), not just today's task status.</p>`;
}
const JQ = [['done', 'What did I accomplish today?'], ['learned', 'What did I learn from today’s goals?'], ['difficulties', 'What difficulties did I face?'], ['mistakes', 'What mistakes did I make?'], ['improve', 'What can I develop in myself?'], ['tomorrow', 'What will I do better tomorrow?']];
function vJournal(d) {
  d = d || today(); const e = get('journal', hid('daily' + d)), b = e && !e.deleted_at ? e.body : {};
  const list = live('journal').sort((a, b) => b.entry_date.localeCompare(a.entry_date)).slice(0, 40);
  return `<h1>Journal</h1><div class="card"><label class="m">Date<input type="date" value="${d}" data-a="jdate"></label><div id="jf">${JQ.map(([k, l]) => `<label class="m" style="display:block;margin-top:10px">${l}<textarea data-k="${k}" rows="2">${esc(b[k] || '')}</textarea></label>`).join('')}</div><div class="rw"><button class="b1" data-a="jsave" data-id="${d}">Save entry</button></div></div>
<h2>Past entries</h2><div class="rows">${list.map(j => { const g = j.goal_id && get('goals', j.goal_id); return `<a class="row" ${j.kind === 'daily' ? `href="#journal/${j.entry_date}"` : `href="#goal/${j.goal_id}"`} style="color:var(--tx)"><div class="gt"><b>${j.entry_date}${g ? ' · ' + esc(g.title) : ''}</b><span class="m">${esc((j.kind === 'daily' ? Object.values(j.body).find(Boolean) : j.body.text) || '').slice(0, 90)}</span></div></a>`; }).join('') || '<p class="m" style="padding:12px">No entries yet.</p>'}</div>`;
}
function vCal(ym) {
  ym = ym || today().slice(0, 7); const [y, m] = ym.split('-').map(Number), dim = new Date(y, m, 0).getDate(), off = (new Date(y, m - 1, 1).getDay() + 6) % 7, t0 = today();
  const step = n => { const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
  let h = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<span class="dh">${x}</span>`).join('') + '<span></span>'.repeat(off);
  const T = live('tasks').filter(t => t.status !== 'cancelled'), G = live('goals').filter(g => g.end_date && g.status !== 'archived');
  for (let i = 1; i <= dim; i++) {
    const d = `${ym}-${pad(i)}`, o = T.filter(t => t.due_date === d && t.status === 'open').length, dn = T.filter(t => t.completed_date === d).length, dl = G.filter(g => g.end_date === d).length;
    h += `<a class="d ${d === t0 ? 'td' : ''}" href="#list/daily/${d}" style="color:var(--tx)">${i}<span class="dots">${o ? '<i style="background:var(--ac)"></i>' : ''}${dn ? '<i style="background:var(--ok)"></i>' : ''}${dl ? '<i style="background:var(--er)"></i>' : ''}</span></a>`;
  }
  const up = G.filter(g => g.end_date >= t0 && g.status !== 'done').sort((a, b) => a.end_date.localeCompare(b.end_date)).slice(0, 8);
  return `<a class="bk" href="#home">‹ Home</a><div class="ctr"><span><button class="ic" data-a="cal" data-id="${y - 1}-${pad(m)}">«</button><button class="ic" data-a="cal" data-id="${step(-1)}">‹</button></span><b>${new Date(y, m - 1).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</b><span><button class="ic" data-a="cal" data-id="${step(1)}">›</button><button class="ic" data-a="cal" data-id="${y + 1}-${pad(m)}">»</button></span></div>
<div class="cal"><div class="grid">${h}</div></div><p class="m">Blue: open tasks · Green: completed · Red: goal deadline</p><h2>Upcoming deadlines</h2><div class="rows">${up.map(gRow).join('') || '<p class="m" style="padding:12px">None.</p>'}</div>`;
}
function vFocus() {
  const t0 = today(), ts = dayTasks(t0), dn = ts.filter(t => t.status === 'done').length, op = ts.filter(t => t.status === 'open').sort(byPri);
  return `<div class="fxh">Focus</div><div class="card"><div class="ch"><span>${dn} of ${ts.length}</span><span class="pc">${pct(dn, ts.length)}%</span></div>${bar(pct(dn, ts.length), 'ok')}</div>
<div class="rows">${op.map(tRow).join('') || '<p class="m" style="padding:14px">All done for today. 🎉</p>'}</div><a class="b2" style="display:block;text-align:center;color:var(--tx)" href="#home">Exit focus</a>`;
}
function dStats(a, b) { const T = live('tasks').filter(t => t.status !== 'cancelled' && t.original_date >= a && t.original_date <= b); return { n: T.length, d: T.filter(t => t.status === 'done').length, T }; }
const REV = {
  daily: [['done', 'What did I accomplish?'], ['notdone', 'What did I not accomplish?'], ['learned', 'What did I learn?'], ['improve', 'What will I improve tomorrow?']],
  monthly: [['delay', 'Why were goals delayed?'], ['changes', 'Adjustments needed for next month']],
  annual: [['wins', 'Key achievements'], ['plan', 'Plan vs results'], ['lessons', 'Most important lessons'], ['next', 'Goals for next year']]
};
function vRevs() {
  const t0 = today();
  return `<a class="bk" href="#more">‹ More</a><h1>Reviews</h1><div class="rows">${[['daily', t0, 'Daily Review'], ['monthly', t0.slice(0, 7), 'Monthly Review'], ['annual', t0.slice(0, 4), 'Annual Review']].map(([p, k, l]) => `<a class="row" href="#review/${p}/${k}" style="color:var(--tx)"><div class="gt"><b>${l}</b><span class="m">${k}${get('reviews', hid(p + k)) && !get('reviews', hid(p + k)).deleted_at ? ' · written' : ''}</span></div>›</a>`).join('')}</div>
<h2>Previous</h2><div class="rows">${live('reviews').sort((a, b) => b.period_key.localeCompare(a.period_key)).map(r => `<a class="row" href="#review/${r.period}/${r.period_key}" style="color:var(--tx)"><div class="gt"><b>${r.period} · ${r.period_key}</b></div>›</a>`).join('')}</div>`;
}
function vRev(p, k) {
  if (!REV[p]) return vRevs();
  const e = get('reviews', hid(p + k)), a = e && !e.deleted_at ? e.answers : {}, t0 = today();
  let from, to; if (p === 'daily') from = to = k; else if (p === 'monthly') { from = k + '-01'; to = k + '-31'; } else { from = k + '-01-01'; to = k + '-12-31'; }
  const s = dStats(from, to), gdone = live('goals').filter(g => g.end_date && g.end_date >= from && g.end_date <= to), late = gdone.filter(g => g.end_date < t0 && prog(g) < 100 && g.status !== 'done');
  const doneT = live('tasks').filter(t => t.completed_date >= from && t.completed_date <= to);
  return `<a class="bk" href="#reviews">‹ Reviews</a><h1>${p[0].toUpperCase() + p.slice(1)} review</h1><div class="m">${k}</div>
<div class="card"><div class="kp"><div><b>${pct(s.d, s.n)}%</b><span>Completion</span></div><div><b>${s.d}/${s.n}</b><span>Tasks done</span></div><div><b>${gdone.filter(g => g.status === 'done' || prog(g) >= 100).length}</b><span>Goals completed</span></div></div>
${p !== 'daily' ? `<div class="m">Overdue goals: ${late.map(g => esc(g.title)).join(', ') || 'none'}</div>` : doneT.length ? `<div class="m">Done: ${doneT.map(t => esc(t.title)).join(' · ')}</div>` : ''}</div>
<div class="card" id="rf" data-p="${p}" data-k="${k}">${REV[p].map(([x, l]) => `<label class="m" style="display:block;margin-top:10px">${l}<textarea data-k="${x}" rows="3">${esc(a[x] || '')}</textarea></label>`).join('')}<div class="rw"><button class="b1" data-a="rsave">Save review</button></div></div>`;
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
  const L = [['#calendar', '📅', 'Calendar', '#0a84ff'], ['#focus', '🎧', 'Focus mode', '#bf5af2'], ['#reviews', '🧭', 'Daily / Monthly / Annual reviews', '#30d158'], ['#trash', '🗑️', 'Trash', '#8e8e93'], ['#backup', '💾', 'Backup, restore & conflicts' + (S.conf.length ? ` (${S.conf.length})` : ''), '#ff9f0a']];
  return `<h1>More</h1><div class="rows">${L.map(([h, ic, l, c]) => `<a class="row" href="${h}" style="color:var(--tx);--c:${c}"><span class="bd">${ic}</span><div class="gt"><b>${l}</b></div>›</a>`).join('')}</div>
<div class="rw"><button class="b2" data-a="notif">Enable reminders</button>${sb ? (S.uid && S.uid !== 'local' ? '<button class="b2" data-a="signout">Sign out</button>' : '<button class="b2" data-a="signin">Sign in</button>') : ''}</div>
<p class="m">Reminders fire while the app is open. ${sb ? '' : 'Supabase is not configured: data stays on this device only.'}</p><p class="m">Install: Safari → Share → Add to Home Screen.</p>`;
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
const V = { home: vHome, list: vList, goal: vGoal, consistency: vCons, analytics: vAn, journal: vJournal, more: vMore, calendar: vCal, focus: vFocus, reviews: vRevs, review: vRev, trash: vTrash, backup: vBackup, search: vSearch };
function render(keep) {
  const [v, a, b] = (location.hash.slice(1) || 'home').split('/'), y = window.scrollY;
  document.body.classList.toggle('fx', v === 'focus');
  $('#app').innerHTML = (V[v] || vHome)(a, b);
  $$('#tabs a').forEach(x => x.classList.toggle('on', x.dataset.t === v || (x.dataset.t === 'more' && ['calendar', 'reviews', 'review', 'trash', 'backup'].includes(v)) || (x.dataset.t === 'home' && ['list', 'goal', 'focus', 'search'].includes(v))));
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
    const t = get('tasks', id), was = t.status === 'done'; was ? undo(t) : setDone(t);
    if (!was) { U.pop = id; buzz(12); } render(true); U.pop = null;
    const ts = dayTasks(today()); if (!was && ts.length && ts.every(x => x.status === 'done') && location.hash.replace('#', '').split('/')[0] !== 'goal') { burst(); toast('All done for today 🎉'); buzz([20, 40, 20]); }
  },
  tm: id => taskMenu(get('tasks', id)),
  add: l => l === 'daily' ? taskForm(null) : quickGoal({ level: l }),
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
  jdate: (id, b) => { location.hash = '#journal/' + b.value; },
  jsave: d => { const body = {}; $$('#jf textarea').forEach(x => body[x.dataset.k] = x.value.trim()); const id = hid('daily' + d), e = get('journal', id); if (e) { e.body = body; e.deleted_at = null; put('journal', e); } else mk('journal', { id, kind: 'daily', goal_id: null, entry_date: d, body }); toast('Journal saved'); },
  rsave: () => { const f = $('#rf'), answers = {}; $$('textarea', f).forEach(x => answers[x.dataset.k] = x.value.trim()); const id = hid(f.dataset.p + f.dataset.k), e = get('reviews', id); if (e) { e.answers = answers; e.deleted_at = null; put('reviews', e); } else mk('reviews', { id, period: f.dataset.p, period_key: f.dataset.k, answers }); toast('Review saved'); },
  rest: v => { const [t, id] = v.split('|'); restore(t, id); render(true); toast('Restored'); },
  export: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'goal-tracker', v: 1, at: new Date().toISOString(), data: S.d })], { type: 'application/json' })); a.download = `goal-tracker-backup-${today()}.json`; a.click(); },
  cres: i => { const c = S.conf[i]; c.row.updated_at = new Date().toISOString(); S.d[c.t][c.row.id] = c.row; S.dirty[c.t][c.row.id] = 1; S.conf.splice(i, 1); save(); sync(); render(true); },
  cdis: i => { S.conf.splice(i, 1); save(); render(true); },
  theme: () => { const r = document.documentElement, n = { '': 'light', light: 'dark', dark: '' }[r.dataset.theme || '']; n ? r.dataset.theme = n : delete r.dataset.theme; localStorage.setItem('gt_theme', n); toast('Theme: ' + (n || 'auto')); },
  notif: () => 'Notification' in window ? Notification.requestPermission().then(p => toast('Notifications: ' + p)) : toast('Not supported in this browser'),
  signout: async () => { await sb.auth.signOut(); S.uid = null; save(); showAuth(); }, signin: () => showAuth()
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && b.tagName !== 'INPUT') A[b.dataset.a]?.(b.dataset.id, b, e); });
document.addEventListener('change', e => { const b = e.target; if (b.dataset.u) { U[b.dataset.u] = b.value; render(true); } else if (b.dataset.a === 'jdate') A.jdate(null, b); });
document.addEventListener('submit', e => {
  const f = e.target; if (f.dataset.qf !== 'task') return; e.preventDefault();
  const i = $('input', f); let title = i.value.trim(); if (!title) return;
  let pri = 2, due = f.dataset.d || today(); if (/!+$/.test(title)) { pri = 3; title = title.replace(/\s*!+$/, ''); }
  const m = title.match(/\s+(tomorrow|tmrw|tmr)$/i); if (m) { due = addD(today(), 1); title = title.slice(0, m.index); }
  mk('tasks', { title, goal_id: f.dataset.g || null, due_date: due, original_date: due, priority: pri, status: 'open', carried_count: 0, is_eod: false });
  buzz(8); render(true); setTimeout(() => { const n = $('#qt'); n && n.focus(); }, 30);
});
addEventListener('hashchange', () => render());
addEventListener('online', sync);
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.uid) { if (carry()) render(true); sync(); } });

// reminders (fire while the app is open)
function notify(m) { toast('⏰ ' + m); if ('Notification' in window && Notification.permission === 'granted') try { new Notification(m); } catch (_) { } }
setInterval(() => {
  const seen = JSON.parse(localStorage.getItem('gt_n') || '{}'), now = Date.now();
  [...live('tasks').filter(t => t.status === 'open'), ...live('goals').filter(g => g.status === 'active')].forEach(x => { if (x.remind_at && new Date(x.remind_at) <= now && !seen[x.id + x.remind_at]) { seen[x.id + x.remind_at] = 1; notify(x.title); } });
  localStorage.setItem('gt_n', JSON.stringify(seen));
}, 30000);

// ───────── boot ─────────
function start() { carry(); render(); sync(); }
(async function boot() {
  const th = localStorage.getItem('gt_theme'); if (th) document.documentElement.dataset.theme = th;
  if (!C.SUPABASE_URL) { S.uid = S.uid || 'local'; save(); return start(); } // no cloud configured: local-only mode
  if (!sb) return S.uid ? start() : ($('#app').innerHTML = '<p class="card">Connect to the internet once to load the sync library, then reload.</p>');
  const { data } = await sb.auth.getSession();
  if (data.session) onUser(data.session.user); else if (S.uid && S.uid !== 'local' && !navigator.onLine) start(); else showAuth();
})();
})();
