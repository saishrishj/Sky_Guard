/* SkyGuard – Banker's Algorithm demo
   Processes = flights | Resources = gates, runways, crew, fuel trucks */

const RES = [
  { n: 'Gates',       i: '🚪', c: '#4cc9f0' },
  { n: 'Runways',     i: '🛫', c: '#a78bfa' },
  { n: 'Ground crew', i: '👷', c: '#3ddc97' },
  { n: 'Fuel trucks', i: '⛽', c: '#ffc233' }
];
const GROUP = ['#3ddc97', '#ffc233', '#4cc9f0'];

const SAMPLE = {
  total: [5, 3, 8, 4],
  flights: [
    { n: 'AI101', r: 'Chennai → Delhi',     a: [1,0,2,1], m: [2,1,3,2] },
    { n: '6E202', r: 'Mumbai → Chennai',    a: [1,1,1,0], m: [2,2,2,1] },
    { n: 'EK543', r: 'Dubai → Chennai',     a: [1,0,1,1], m: [2,1,3,2] },
    { n: 'UK817', r: 'Bengaluru → Chennai', a: [0,1,1,1], m: [1,2,2,2] },
    { n: 'BA142', r: 'London → Chennai',    a: [1,0,0,0], m: [3,1,2,1] }
  ]
};

const $ = id => document.getElementById(id);
const clone = o => JSON.parse(JSON.stringify(o));
const fmt = a => '[' + a.join(', ') + ']';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const le = (a, b) => a.every((x, j) => x <= b[j]);

let S = clone(SAMPLE);
let busy = false;

const available = () => S.total.map((t, j) => t - S.flights.reduce((s, f) => s + f.a[j], 0));
const needOf = f => f.m.map((x, j) => x - f.a[j]);

/* ---------- Safety algorithm ---------- */
function safety(work, items) {
  work = work.slice();
  const fin = items.map(f => f.done);
  const seq = [], steps = [];
  let progress = true;
  while (progress) {
    progress = false;
    items.forEach((f, i) => {
      if (fin[i] || !le(f.need, work)) return;
      const before = work.slice();
      work = work.map((w, j) => w + f.a[j]);
      fin[i] = true; seq.push(i); progress = true;
      steps.push({ i, before, need: f.need, alloc: f.a, after: work.slice() });
    });
  }
  return { safe: fin.every(Boolean), seq, steps, stuck: fin.map((x, i) => x ? -1 : i).filter(i => i >= 0) };
}
const itemsNow = (i, req) => S.flights.map((f, k) => {
  const a = k === i && req ? f.a.map((x, j) => x + req[j]) : f.a.slice();
  return { n: f.n, a, need: f.m.map((x, j) => x - a[j]), done: !!f.done };
});

/* ---------- Rendering ---------- */
function render() {
  const av = available();
  $('cards').innerHTML = RES.map((r, j) => {
    const pct = S.total[j] ? Math.round((S.total[j] - av[j]) / S.total[j] * 100) : 0;
    return `<div class="card" style="--c:${r.c}">
      <div class="card-top"><span>${r.i}</span><span>${r.n}</span></div>
      <div class="big">${av[j]}<small>available</small></div>
      <div class="of">of <input type="number" min="0" data-t="T" data-j="${j}" value="${S.total[j]}" aria-label="Total ${r.n}"> total · ${pct}% in use</div>
      <div class="bar"><i style="width:${pct}%"></i></div></div>`;
  }).join('');

  const sub = () => RES.map(r => `<th class="sub" title="${r.n}">${r.i}</th>`).join('');
  const inp = (t, i, j, v, off) => `<td><input type="number" min="0" data-t="${t}" data-i="${i}" data-j="${j}" value="${v}" ${off ? 'disabled' : ''}></td>`;
  let h = `<thead><tr><th rowspan="2" class="l">Flight</th>
    <th colspan="4" class="g" style="--gc:${GROUP[0]}">Allocation</th>
    <th colspan="4" class="g" style="--gc:${GROUP[1]}">Max demand</th>
    <th colspan="4" class="g" style="--gc:${GROUP[2]}">Need</th>
    <th rowspan="2">Status</th><th rowspan="2"></th></tr><tr>${sub()}${sub()}${sub()}</tr></thead><tbody>`;
  S.flights.forEach((f, i) => {
    const nd = needOf(f);
    const st = f.done ? ['Departed', ''] : nd.every(x => x === 0) ? ['Ready', 'ready'] : ['In progress', 'active'];
    h += `<tr id="row${i}" class="${f.done ? 'done' : ''}">
      <td class="l"><b>${f.n}</b><small>${f.r}</small></td>
      ${f.a.map((v, j) => inp('a', i, j, v, f.done)).join('')}
      ${f.m.map((v, j) => inp('m', i, j, v, f.done)).join('')}
      ${nd.map(v => `<td class="need">${v}</td>`).join('')}
      <td><span class="badge ${st[1]}">${st[0]}</span></td>
      <td><button class="btn mini" data-done="${i}" ${f.done ? 'disabled' : ''}>Depart</button></td></tr>`;
  });
  $('matrix').innerHTML = h + '</tbody>';

  const sel = $('selFlight'), keep = sel.value;
  sel.innerHTML = S.flights.map((f, i) => `<option value="${i}" ${f.done ? 'disabled' : ''}>${f.n} · ${f.r}</option>`).join('');
  if (keep) sel.value = keep;
  if (!$('rqGrid').children.length)
    $('rqGrid').innerHTML = RES.map((r, j) => `<label class="rq"><span>${r.i} ${r.n}</span><input class="rq-in" type="number" min="0" value="0"></label>`).join('');

  const ok = safety(av, itemsNow()).safe;
  const pill = $('statusPill');
  pill.className = 'pill ' + (ok ? 'ok' : 'bad');
  pill.textContent = ok ? 'System safe' : 'Unsafe state';
}

function log(type, msg) {
  const t = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const d = document.createElement('div');
  d.className = 'entry ' + type;
  d.innerHTML = `<time>${t}</time>${msg}`;
  $('log').prepend(d);
}
function addStep(html, cls) {
  const d = document.createElement('div');
  d.className = 'step ' + cls; d.innerHTML = html;
  $('steps').appendChild(d); d.scrollIntoView({ block: 'nearest' });
}
function mark(i, cls) {
  const r = $('row' + i); if (!r) return;
  r.classList.remove('scan', 'ok', 'bad'); if (cls) r.classList.add(cls);
}
const clearMarks = () => S.flights.forEach((_, i) => mark(i));

function verdict(ok, html) {
  const v = $('verdict');
  v.className = 'verdict show ' + (ok ? 'ok' : 'bad');
  v.innerHTML = html;
}

/* ---------- Animated safety check ---------- */
async function runSafety(work, items, intro) {
  busy = true; setButtons(true);
  clearMarks(); $('verdict').className = 'verdict'; $('steps').innerHTML = '';
  $('stepHint').textContent = 'Running safety algorithm…';
  addStep(`${intro}<br><code>Work</code> = ${fmt(work)}`, 'init');
  await sleep(600);
  const r = safety(work, items);
  for (const s of r.steps) {
    mark(s.i, 'scan'); await sleep(800);
    addStep(`<code>${items[s.i].n}</code> Need ${fmt(s.need)} ≤ Work ${fmt(s.before)} → can finish and releases ${fmt(s.alloc)}<br><code>Work</code> = ${fmt(s.after)}`, 'ok');
    mark(s.i, 'ok'); await sleep(350);
  }
  if (r.safe) {
    verdict(true, `✔ Safe state · Safe sequence: ${r.seq.map(i => items[i].n).join(' → ')}`);
    $('stepHint').textContent = 'Safe sequence found';
  } else {
    r.stuck.forEach(i => mark(i, 'bad'));
    addStep(`No remaining flight has Need ≤ Work ${fmt(r.steps.length ? r.steps.at(-1).after : work)}. The flights below cannot complete.`, 'bad');
    verdict(false, `✖ Unsafe state · Deadlock risk for: ${r.stuck.map(i => items[i].n).join(', ')}`);
    $('stepHint').textContent = 'No safe sequence';
  }
  setButtons(false); busy = false;
  return r;
}
function setButtons(off) { document.querySelectorAll('.btn,.chip').forEach(b => b.disabled = off); if (!off) render(); }

/* ---------- Request handling ---------- */
async function submitRequest() {
  if (busy) return;
  const i = +$('selFlight').value, f = S.flights[i];
  const req = [...document.querySelectorAll('.rq-in')].map(x => Math.max(0, parseInt(x.value) || 0));
  if (!f || f.done) return log('warn', 'Choose a flight that has not departed.');
  if (req.every(x => x === 0)) return log('warn', 'Enter at least one resource to request.');

  const nd = needOf(f), av = available();
  log('info', `<b>${f.n}</b> requests ${fmt(req)}`);
  clearMarks(); $('verdict').className = 'verdict'; $('steps').innerHTML = '';

  if (!le(req, nd)) {
    addStep(`Check 1 failed: Request ${fmt(req)} is more than ${f.n}'s remaining Need ${fmt(nd)}.`, 'bad');
    verdict(false, '✖ Rejected · Request exceeds the flight’s declared maximum');
    $('stepHint').textContent = 'Request rejected';
    return log('bad', `Rejected: ${f.n} asked for more than its maximum claim.`);
  }
  if (!le(req, av)) {
    addStep(`Check 2 failed: Request ${fmt(req)} is more than Available ${fmt(av)}.`, 'bad');
    verdict(false, '⏳ Must wait · Not enough free resources right now');
    $('stepHint').textContent = 'Flight must wait';
    return log('warn', `${f.n} must wait: resources not available yet.`);
  }
  const work = av.map((x, j) => x - req[j]);
  const r = await runSafety(work, itemsNow(i, req), `Checks 1 and 2 passed. Pretending to grant ${fmt(req)} to <code>${f.n}</code>.`);
  if (r.safe) {
    f.a = f.a.map((x, j) => x + req[j]);
    log('ok', `Granted to <b>${f.n}</b>. Safe sequence: ${r.seq.map(k => S.flights[k].n).join(' → ')}`);
  } else {
    log('bad', `Denied for <b>${f.n}</b>: granting would leave the system unsafe.`);
  }
  render();
}

async function checkNow() {
  if (busy) return;
  const r = await runSafety(available(), itemsNow(), 'Checking the current state of the airport.');
  log(r.safe ? 'ok' : 'bad', r.safe ? `Safety check: safe. Sequence ${r.seq.map(k => S.flights[k].n).join(' → ')}` : 'Safety check: unsafe state.');
}

/* ---------- Events ---------- */
document.addEventListener('change', e => {
  const el = e.target; if (!el.dataset.t || busy) return;
  const snap = clone(S), { t, i, j } = el.dataset, v = Math.max(0, parseInt(el.value) || 0);
  if (t === 'T') S.total[j] = v;
  else {
    const f = S.flights[i]; f[t][j] = v;
    if (t === 'a' && f.a[j] > f.m[j]) f.m[j] = f.a[j];
    if (t === 'm' && f.m[j] < f.a[j]) f.a[j] = f.m[j];
  }
  if (available().some(x => x < 0)) { S = snap; log('warn', 'Change reverted: allocations cannot exceed the total resources.'); }
  render();
});
document.addEventListener('click', e => {
  const d = e.target.dataset;
  if (d.done !== undefined && !busy) {
    const f = S.flights[+d.done];
    log('info', `<b>${f.n}</b> departed and released ${fmt(f.a)}.`);
    f.a = f.a.map(() => 0); f.m = f.m.map(() => 0); f.done = true;
    clearMarks(); render();
  }
  if (d.sc && !busy) {
    const p = { safe: [0, [1,0,1,0]], unsafe: [4, [1,0,0,0]], exceed: [3, [2,0,0,0]] }[d.sc];
    $('selFlight').value = p[0];
    document.querySelectorAll('.rq-in').forEach((x, j) => x.value = p[1][j]);
  }
});
$('btnRequest').onclick = submitRequest;
$('btnCheck').onclick = checkNow;
$('btnSample').onclick = () => { if (busy) return; S = clone(SAMPLE); $('steps').innerHTML = ''; $('verdict').className = 'verdict'; log('info', 'Sample data loaded.'); render(); };
$('btnClear').onclick = () => { if (busy) return; S.flights.forEach(f => { f.a = [0,0,0,0]; f.m = [0,0,0,0]; f.done = false; }); log('info', 'All allocations and maximums cleared.'); render(); };

render();
log('info', 'SkyGuard ready. Sample airport loaded with 5 flights.');