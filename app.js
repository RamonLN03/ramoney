/* RaMoney · finanzas personales. Datos guardados solo en este dispositivo (localStorage). */
(() => {
'use strict';

/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pad = n => String(n).padStart(2, '0');
const round2 = n => Math.round(n * 100) / 100;
const sum = a => a.reduce((x, y) => x + (+y || 0), 0);
const NF0 = new Intl.NumberFormat('de-DE', {maximumFractionDigits: 0});
const NF2 = new Intl.NumberFormat('de-DE', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const SYM = {GBP: '£', EUR: '€', USD: '$'};
function money(n, cur = 'GBP', dec) {
  n = +n || 0;
  const s = SYM[cur] || '';
  const useDec = dec ?? false;
  const body = (useDec ? NF2 : NF0).format(Math.abs(n));
  return (n < 0 ? '−' : '') + (cur === 'EUR' ? body + ' €' : s + body);
}
const pct = n => NF0.format(n) + ' %';
const MES = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const MESL = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIA = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const parseYMD = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y, m-1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate()+n); return x; };
const dayDiff = (a, b) => Math.round((b - a) / 864e5);
const fmtDay = d => `${d.getDate()} ${MES[d.getMonth()]}`;
const parseNum = v => { if (typeof v === 'number') return v; v = String(v || '').trim().replace(/\s/g,''); if (/,\d{1,2}$/.test(v)) v = v.replace(/\./g,'').replace(',', '.'); else v = v.replace(/,/g,''); return parseFloat(v) || 0; };

/* ---------- Iconos ---------- */
const IC = {
  save:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  invest:'<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
  travel:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  buffer:'<path d="M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>',
  eur:'<path d="M18 6.5A7 7 0 1 0 18 17.5"/><path d="M4 10h9M4 14h9"/>',
  food:'<path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8"/><path d="M17 21V3c-2 1-3 3.5-3 7h3"/>',
  leisure:'<path d="M5 4h14l-7 8z"/><path d="M12 12v8M8 20h8"/>',
  transport:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 21v-3M16 21v-3"/><circle cx="8" cy="14.5" r=".6"/><circle cx="16" cy="14.5" r=".6"/>',
  other:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1"/>',
  home:'<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
  sub:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
  check:'<path d="M20 6L9 17l-5-5"/>',
  alert:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  bulb:'<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  swap:'<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  chev:'<path d="M9 18l6-6-6-6"/>',
  trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
};
const icon = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="20" height="20">${IC[k] || IC.other}</svg>`;
const FUND_ICONS = ['save','invest','travel','gift','buffer','eur','home','other'];
const PALETTE = ['#10B3A3','#6D5BFF','#2F9BFF','#FF7A59','#F5B93E','#E35BB8','#7AC74F','#8A8FA8'];

/* ---------- Estado ---------- */
const KEY = 'ramoney.v1';
function blank() {
  return {
    v: 1,
    settings: {ready:false, name:'', grossAnnual:0, payday:15, pensionPct:5, prevTaxable:0, firstPay:'', firstExtraDays:0, alpha:0.4, efTarget:6000, growth:6, autoB:true, extraTo:'ahorro', finnhub:''},
    accounts: [
      {id:'monzo', name:'Monzo', cur:'GBP', role:'Ahorro y gastos fijos'},
      {id:'revolut', name:'Revolut', cur:'GBP', role:'Gasto del día a día'},
      {id:'ing', name:'ING', cur:'EUR', role:'Ahorro en euros'},
    ],
    funds: [
      {id:'ahorro', name:'Ahorro', icon:'save', color:PALETTE[0], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'save'},
      {id:'inversion', name:'Inversión', icon:'invest', color:PALETTE[1], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'invest'},
      {id:'viajes', name:'Viajes', icon:'travel', color:PALETTE[2], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'spend'},
      {id:'regalos', name:'Regalos', icon:'gift', color:PALETTE[3], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'spend'},
      {id:'margen', name:'Margen', icon:'buffer', color:PALETTE[4], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'buffer'},
      {id:'eur', name:'Euros (ING)', icon:'eur', color:PALETTE[5], alloc:0, balance:0, cur:'EUR', target:0, account:'ing', kind:'save'},
    ],
    planB: {ahorro:0, inversion:0, viajes:0, regalos:0, margen:0},
    budgets: [
      {id:'food', name:'Comida', icon:'food', est:0, adaptive:true, hist:[]},
      {id:'leisure', name:'Ocio', icon:'leisure', est:0, adaptive:true, hist:[]},
      {id:'transport', name:'Transporte', icon:'transport', est:0, adaptive:true, hist:[]},
      {id:'buffer', name:'Imprevistos', icon:'other', est:0, adaptive:true, hist:[]},
    ],
    fixed: [],
    tx: [],
    holdings: [],
    cycles: {},
    weeks: {},
  };
}
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) {}
  return blank();
}
function migrate(s) {
  const b = blank();
  s.settings = {...b.settings, ...(s.settings || {})};
  for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
  return s;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('No se pudo guardar en este dispositivo'); } }
S = load();

/* ---------- Divisas ---------- */
const FXK = 'ramoney.fx';
let FX = (() => { try { return JSON.parse(localStorage.getItem(FXK)) || null; } catch (e) { return null; } })();
const rateEUR = () => FX?.latest?.EUR || 1.15;   // EUR por 1 GBP
const rateUSD = () => FX?.latest?.USD || 1.33;
const toGBP = (a, cur) => cur === 'EUR' ? a / rateEUR() : cur === 'USD' ? a / rateUSD() : a;
const fromGBP = (a, cur) => cur === 'EUR' ? a * rateEUR() : cur === 'USD' ? a * rateUSD() : a;
async function getJSON(urls) {
  for (const u of urls) { try { const r = await fetch(u); if (r.ok) return await r.json(); } catch (e) {} }
  throw new Error('offline');
}
async function loadFX(force) {
  if (!force && FX && Date.now() - FX.at < 4 * 3600e3) return FX;
  const start = ymd(addDays(today(), -365 * 5 - 5));
  try {
    const [hist, latest] = await Promise.all([
      getJSON([`https://api.frankfurter.dev/v1/${start}..?base=GBP&symbols=EUR`, `https://api.frankfurter.app/${start}..?from=GBP&to=EUR`]),
      getJSON([`https://api.frankfurter.dev/v1/latest?base=GBP&symbols=EUR,USD`, `https://api.frankfurter.app/latest?from=GBP&to=EUR,USD`]),
    ]);
    const series = Object.entries(hist.rates).map(([d, r]) => [d, r.EUR]).sort((a, b) => a[0] < b[0] ? -1 : 1);
    FX = {at: Date.now(), latest: latest.rates, date: latest.date, series};
    localStorage.setItem(FXK, JSON.stringify(FX));
  } catch (e) { /* sin conexión: usamos lo guardado */ }
  return FX;
}
function fxAdvice() {
  if (!FX?.series?.length) return null;
  const s = FX.series.map(x => x[1]);
  const r = FX.latest?.EUR || s[s.length - 1];
  const y = s.slice(-252);
  const mn = Math.min(...y), mx = Math.max(...y);
  const p = mx > mn ? (r - mn) / (mx - mn) : .5;
  const avg = a => sum(a) / a.length;
  const ma30 = avg(s.slice(-21)), ma90 = avg(s.slice(-63)), ma365 = avg(y);
  const chg30 = (r / s[Math.max(0, s.length - 22)] - 1) * 100;
  let tone, title, body;
  if (p >= .7 && r >= ma90) { tone = 'good'; title = 'Buen momento para comprar euros'; body = `La libra está en la parte alta de su rango del último año (${pct(p*100)} del rango) y por encima de su media de 3 meses. Si vas a pasar dinero a ING, ahora es un buen momento.`; }
  else if (p >= .45) { tone = 'info'; title = 'Momento neutral'; body = `La libra está en la zona media de su último año. Si necesitas euros, cambia poco a poco en vez de todo de golpe.`; }
  else { tone = 'warn'; title = 'Mejor esperar para comprar euros'; body = `La libra está floja: en el ${pct(p*100)} de su rango anual y por debajo de su media. Si no necesitas euros ya, mantén las libras.`; }
  return {r, mn, mx, p, ma30, ma90, ma365, chg30, tone, title, body};
}

/* ---------- Ciclos de nómina ---------- */
const PD = () => clamp(+S.settings.payday || 15, 1, 28);
function cycleKeyOf(d) { let y = d.getFullYear(), m = d.getMonth(); if (d.getDate() < PD()) { m--; if (m < 0) { m = 11; y--; } } return `${y}-${pad(m+1)}`; }
function addKey(key, n) { const [y, m] = key.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth()+1)}`; }
function cycleRange(key) { const [y, m] = key.split('-').map(Number); return [new Date(y, m-1, PD()), new Date(y, m, PD() - 1)]; }
const curKey = () => cycleKeyOf(today());
const preStart = () => !!S.settings.firstPay && curKey() < S.settings.firstPay;
const planKey = () => preStart() ? S.settings.firstPay : curKey();
const keyLabel = key => { const [y, m] = key.split('-').map(Number); return `${MESL[m-1]} ${y}`; };
const rangeLabel = key => { const [a, b] = cycleRange(key); return `${fmtDay(a)} – ${fmtDay(b)}`; };
const cyc = key => (S.cycles[key] ||= {income:null, dist:null, closed:false});
function inCycle(t, key) { const [a, b] = cycleRange(key); const d = parseYMD(t.date); return d >= a && d <= b; }

/* ---------- Nómina UK (PAYE acumulado) ---------- */
const TAX = {pa:12570, basic:37700, qeL:6240, qeU:50270, niPT:12570, niUEL:50270};
const taxYearOf = key => { const [y, m] = key.split('-').map(Number); return m >= 4 ? y : y - 1; };
const taxMonthOf = key => ((+key.split('-')[1] - 4 + 12) % 12) + 1;
const keyForTM = (ty, k) => { const m = ((k - 1 + 3) % 12) + 1; return `${m >= 4 ? ty : ty + 1}-${pad(m)}`; };
const grossFor = key => { const s = S.settings, fp = s.firstPay, a = +s.grossAnnual || 0; if (fp && key < fp) return 0; return a / 12 + (fp && key === fp ? a / 365 * (+s.firstExtraDays || 0) : 0); };
const pensionFor = g => g <= 0 ? 0 : (+S.settings.pensionPct || 0) / 100 * Math.max(0, Math.min(g, TAX.qeU/12) - TAX.qeL/12);
function payslip(key) {
  const ty = taxYearOf(key), tm = taxMonthOf(key);
  const fp = S.settings.firstPay;
  let cumTaxable = (fp && taxYearOf(fp) === ty) ? (+S.settings.prevTaxable || 0) : 0, cumTax = 0, out = null;
  for (let k = 1; k <= tm; k++) {
    const kk = keyForTM(ty, k), g = grossFor(kk), pen = pensionFor(g);
    cumTaxable += g - pen;
    const taxable = Math.max(0, cumTaxable - TAX.pa * k / 12), b1 = TAX.basic * k / 12;
    const ct = Math.min(taxable, b1) * .2 + Math.max(0, taxable - b1) * .4;
    const tax = ct - cumTax; cumTax = ct;
    if (k === tm) {
      const ni = g <= 0 ? 0 : .08 * Math.max(0, Math.min(g, TAX.niUEL/12) - TAX.niPT/12) + .02 * Math.max(0, g - TAX.niUEL/12);
      out = {gross:g, pension:pen, tax, ni, net:g - pen - tax - ni};
    }
  }
  return out;
}
const steadyNet = () => payslip(addKey(S.settings.firstPay || curKey(), 30)).net;
const incomeFor = key => S.cycles[key]?.income ?? payslip(key).net;

/* ---------- Cálculos del plan ---------- */
const activeFixed = () => S.fixed.filter(f => f.active);
const fixedTotal = () => sum(activeFixed().map(f => toGBP(+f.amount, f.cur)));
const varTotal = () => sum(S.budgets.map(b => +b.est));
const gbpFunds = () => S.funds.filter(f => f.cur === 'GBP');
const allocTotal = (alloc) => alloc ? sum(Object.values(alloc)) : sum(S.funds.map(f => toGBP(+f.alloc || 0, f.cur)));
const unassigned = key => incomeFor(key) - fixedTotal() - varTotal() - allocTotal();
const fund = id => S.funds.find(f => f.id === id);
const budget = id => S.budgets.find(b => b.id === id);
const fundGBP = f => toGBP(+f.balance, f.cur);
const savingsTarget = () => sum(S.funds.filter(f => f.kind === 'save' || f.kind === 'invest').map(f => toGBP(+f.alloc || 0, f.cur)));
function spentIn(key, bid) { return sum(S.tx.filter(t => t.cat === bid && inCycle(t, key)).map(t => toGBP(+t.amount, t.cur))); }
function cycleFrac(key) { const [a, b] = cycleRange(key); const n = dayDiff(a, b) + 1; return clamp((dayDiff(a, today()) + 1) / n, 0, 1); }
function cycleDaysLeft(key) { const [, b] = cycleRange(key); return Math.max(0, dayDiff(today(), b) + 1); }
function projection(key = curKey()) {
  const frac = cycleFrac(key);
  const rows = S.budgets.map(b => {
    const cc = S.cycles[key], spent = spentIn(key, b.id), est = +((cc?.closed && cc.prevEst?.[b.id] != null) ? cc.prevEst[b.id] : b.est) || 0;
    const pace = frac > .2 && est > 0 ? spent / (est * frac) : 1;
    const proj = spent + Math.max(0, est * (1 - frac)) * clamp(pace, .6, 1.6);
    return {b, spent, est, pace, proj: Math.max(spent, proj)};
  });
  const est = sum(rows.map(r => r.est)), spent = sum(rows.map(r => r.spent)), proj = sum(rows.map(r => r.proj));
  const target = savingsTarget();
  const projSave = target + (est - proj) + unassigned(key);
  return {rows, est, spent, proj, frac, target, projSave, ratio: target > 0 ? projSave / target : 1};
}
function forecast(H) {
  const key0 = planKey();
  const bal = Object.fromEntries(S.funds.map(f => [f.id, fundGBP(f)]));
  const g = Math.pow(1 + (+S.settings.growth || 0) / 100, 1/12);
  const out = {labels: [], series: Object.fromEntries(S.funds.map(f => [f.id, []])), total: [], efMonth: null, switchedB: null};
  let usingB = false;
  const ef = +S.settings.efTarget || 0;
  for (let i = 0; i < H; i++) {
    const key = addKey(key0, i);
    for (const f of S.funds) if (f.kind === 'invest') bal[f.id] *= g;
    if (!(i === 0 && S.cycles[key]?.dist)) {
      if (S.settings.autoB && ef > 0 && bal.ahorro + (bal.eur || 0) >= ef && !usingB && allocTotal(S.planB) > 0) { usingB = true; out.switchedB = key; }
      const alloc = usingB ? S.planB : Object.fromEntries(S.funds.map(f => [f.id, toGBP(+f.alloc || 0, f.cur)]));
      const rest = incomeFor(key) - fixedTotal() - varTotal() - allocTotal(alloc);
      for (const [id, a] of Object.entries(alloc)) if (bal[id] !== undefined) bal[id] += +a || 0;
      const to = bal[S.settings.extraTo] !== undefined ? S.settings.extraTo : 'ahorro';
      if (bal[to] !== undefined) bal[to] += rest;
    }
    if (ef > 0 && out.efMonth === null && (bal.ahorro || 0) + (bal.eur || 0) >= ef) out.efMonth = key;
    out.labels.push(key);
    for (const f of S.funds) out.series[f.id].push(bal[f.id]);
    out.total.push(sum(Object.values(bal)));
  }
  return out;
}

/* ---------- Recomendaciones ---------- */
function insights() {
  const L = [], key = curKey(), t = today(), c = S.cycles[key] || {};
  const pr = projection(key);
  const [cStart] = cycleRange(key);
  // Cobro pendiente
  if (!preStart() && c.income == null && t >= cStart && S.settings.grossAnnual > 0) L.push({tone:'info', icon:'cal', title:'¿Has cobrado ya?', body:`Confirma tu nómina de ${keyLabel(key)} y reparte el dinero entre tus fondos.`, act:'startCycle', actLabel:'Confirmar cobro'});
  // Cierre pendiente de ciclos anteriores
  const pend = pendingCloses();
  if (pend.length) L.push({tone:'warn', icon:'alert', title:`Cierre pendiente: ${keyLabel(pend[0])}`, body:'Confirma lo que gastaste de verdad para que el plan se reajuste.', act:'closeCycle', arg:pend[0], actLabel:'Cerrar mes'});
  // Revisión de domingo
  const wk = weekKey(t);
  if (t.getDay() === 0 && new Date().getHours() >= 15 && !S.weeks[wk]) L.push({tone:'info', icon:'check', title:'Revisión del domingo', body:'Dos minutos: apunta lo que has gastado esta semana.', act:'weekly', actLabel:'Hacer revisión'});
  // Alquiler antes de cobrar
  for (const f of activeFixed()) {
    const day = +f.day; if (!day || day >= PD()) continue;
    const due = new Date(t.getFullYear(), t.getMonth(), day); if (due < t) due.setMonth(due.getMonth() + 1);
    const dl = dayDiff(t, due);
    if (dl <= 6 && toGBP(f.amount, f.cur) > 150) L.push({tone:'warn', icon:'home', title:`${f.name} sale en ${dl === 0 ? 'hoy' : dl + (dl === 1 ? ' día' : ' días')}`, body:`Se cobran ${money(f.amount, f.cur, true)} el día ${day}, ${PD() - day} días antes de tu nómina. Ten ese dinero ya apartado en ${accName(f.account)}.`});
  }
  // Ritmo de gasto
  if (!preStart()) for (const r of pr.rows) {
    if (r.est > 0 && pr.frac > .25 && r.pace > 1.15 && r.spent > 20) {
      const left = Math.max(0, r.est - r.spent), wl = Math.max(1, cycleDaysLeft(key) / 7);
      L.push({tone:'bad', icon:'alert', title:`${r.b.name} va un ${pct((r.pace - 1) * 100)} por encima del ritmo`, body: left > 0 ? `Te quedan ${money(left)} para ${cycleDaysLeft(key)} días: unos ${money(left / wl)} por semana.` : `Ya has superado el presupuesto en ${money(r.spent - r.est)}. Lo cubrirá el fondo Margen al cerrar el mes.`});
    }
  }
  const under = pr.est - pr.proj;
  if (!preStart() && pr.frac > .35 && under > 40) L.push({tone:'good', icon:'check', title:`Vas ${money(under)} por debajo de lo previsto`, body:`Si sigues así, al cerrar el mes podrás mandar ese extra a ${fund(S.settings.extraTo)?.name || 'Ahorro'}. El sistema lo propondrá automáticamente.`});
  // Ingreso extra de los primeros meses
  const pk = planKey(), ps = payslip(pk), sn = steadyNet();
  if (ps && ps.net - sn > 60) L.push({tone:'good', icon:'invest', title:`${pk === key ? 'Este mes' : 'Los primeros meses'} cobras unos ${money(ps.net - sn)} más de lo normal`, body:'Es por cómo funciona el PAYE acumulado en tu primer año fiscal. No subas tu nivel de gasto: el extra va a Ahorro por defecto.'});
  // Sin asignar
  const un = unassigned(pk);
  if (un > 25 && !(ps && ps.net - sn > 60)) L.push({tone:'info', icon:'bulb', title:`${money(un)} sin asignar cada mes`, body:`Tu plan no reparte todo el sueldo. Lo no asignado se suma a ${fund(S.settings.extraTo)?.name || 'Ahorro'} automáticamente.`});
  if (un < -10) L.push({tone:'bad', icon:'alert', title:`Tu plan se pasa en ${money(-un)} al mes`, body:'Gastos fijos, presupuestos y fondos suman más que tu nómina. Baja algún reparto en Fondos.', go:'fondos', actLabel:'Ajustar fondos'});
  // Suscripciones
  const subs = activeFixed().filter(f => f.kind === 'sub');
  const ai = subs.filter(f => /claude|chatgpt|openai|gemini|copilot|perplexity|mistral/i.test(f.name));
  if (ai.length >= 2) { const m = sum(ai.map(f => toGBP(f.amount, f.cur))); L.push({tone:'info', icon:'bulb', title:`Pagas ${ai.length} suscripciones de IA`, body:`Son ${money(m, 'GBP', true)} al mes (${money(m * 12)} al año). Si una cubre lo que necesitas, cancelar la otra te ahorra unos ${money(Math.min(...ai.map(f => toGBP(f.amount, f.cur))) * 12)} al año.`}); }
  // Colchón
  const ah = fund('ahorro'), ef = +S.settings.efTarget || 0;
  if (ah && ef > 0) {
    const tot = fundGBP(ah) + (fund('eur') ? fundGBP(fund('eur')) : 0);
    if (tot >= ef) L.push({tone:'good', icon:'save', title:'Colchón de emergencia completo', body:'Es momento de pasar al plan B: más dinero a Inversión, dentro de un Stocks and Shares ISA para no pagar impuestos por las ganancias.', go:'fondos', actLabel:'Ver plan B'});
    else { const fc = forecast(36); if (fc.efMonth) L.push({tone:'info', icon:'save', title:`Colchón completo en ${keyLabel(fc.efMonth)}`, body:`Llevas ${money(tot)} de ${money(ef)}. Al ritmo actual lo completas en ${dayDiff(today(), cycleRange(fc.efMonth)[0]) > 0 ? Math.max(1, Math.round(dayDiff(today(), cycleRange(fc.efMonth)[1]) / 30.4)) : 1} meses.`}); }
  }
  // Libra/euro
  const fa = fxAdvice();
  if (fa && fa.tone === 'good') L.push({tone:'good', icon:'eur', title:fa.title, body:`1 £ = ${NF2.format(fa.r)} €. ${fa.body}`, go:'mercados', actLabel:'Ver libra/euro'});
  // ISA
  const m = t.getMonth();
  if ((m === 2 || (m === 3 && t.getDate() <= 5)) && S.funds.some(f => f.kind === 'invest' && f.balance > 0)) L.push({tone:'info', icon:'cal', title:'El año fiscal acaba el 5 de abril', body:'Lo que no metas en tu ISA antes de esa fecha no se acumula al año siguiente (límite de 20.000 £ por año).'});
  // Ocio alto
  const lei = budget('leisure');
  if (lei && lei.est > 300) L.push({tone:'info', icon:'leisure', title:'Idea para recortar ocio', body:`Tu ocio es ${money(lei.est)} al mes. Bajar 20 £ por semana son ${money(20 * 52)} más al año para tus fondos, sin dejar de salir.`});
  const order = {bad:0, warn:1, info:3, good:2};
  return L.sort((a, b) => order[a.tone] - order[b.tone]);
}
const accName = id => S.accounts.find(a => a.id === id)?.name || id || '';
function weekKey(d) { const x = new Date(d); const dow = (x.getDay() + 6) % 7; return ymd(addDays(x, -dow)); }
function pendingCloses() {
  const out = [], k0 = curKey(), keys = Object.keys(S.cycles).filter(k => k < k0 && !S.cycles[k].closed && S.cycles[k].income != null).sort();
  return keys;
}

/* ---------- Gráficos ---------- */
function lineChart(el, {labels, series, fmt = v => money(v), area = false, xfmt = x => x}) {
  if (!el) return;
  const draw = () => {
    const W = el.clientWidth || 320, H = el.clientHeight || 190, pl = 6, pr = 6, pt = 18, pb = 22;
    const all = series.flatMap(s => s.data).filter(v => isFinite(v));
    if (!all.length) { el.innerHTML = '<div class="empty">Sin datos todavía</div>'; return; }
    let mn = Math.min(...all), mx = Math.max(...all);
    if (area) mn = Math.min(0, mn);
    const nonNeg = mn >= 0;
    if (mx === mn) { mx += 1; mn -= 1; }
    const padv = (mx - mn) * .08; mx += padv; if (!area) mn -= padv; if (nonNeg) mn = Math.max(0, mn);
    const n = labels.length, X = i => pl + (n <= 1 ? 0 : i * (W - pl - pr) / (n - 1)), Y = v => pt + (1 - (v - mn) / (mx - mn)) * (H - pt - pb);
    let g = '';
    for (let k = 0; k <= 2; k++) { const v = mn + (mx - mn) * k / 2, y = Y(v); g += `<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".09"/><text x="${W-pr}" y="${y-4}" text-anchor="end">${esc(fmt(v))}</text>`; }
    const ticks = Math.min(n, W < 380 ? 4 : 6);
    for (let k = 0; k < ticks; k++) { const i = Math.round(k * (n - 1) / Math.max(1, ticks - 1)); g += `<text x="${X(i)}" y="${H-4}" text-anchor="${k === 0 ? 'start' : k === ticks-1 ? 'end' : 'middle'}">${esc(xfmt(labels[i]))}</text>`; }
    for (const s of series) {
      const pts = s.data.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      if (area || s.area) g += `<polygon points="${X(0)},${Y(Math.max(mn,0))} ${pts} ${X(n-1)},${Y(Math.max(mn,0))}" fill="${s.color}" fill-opacity=".14"/>`;
      g += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="${s.w || 2.4}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="4 4"' : ''}/>`;
    }
    g += `<g class="cur" visibility="hidden"><line y1="${pt}" y2="${H-pb}" stroke="currentColor" stroke-opacity=".35"/>${series.map(s => `<circle r="4.5" fill="${s.color}" stroke="var(--card)" stroke-width="2"/>`).join('')}<text class="tip" y="11" text-anchor="middle" style="font-weight:800;fill:var(--ink);font-size:12px"></text></g>`;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg>`;
    const svg = el.firstChild, cur = svg.querySelector('.cur'), tip = cur.querySelector('.tip');
    const move = ev => {
      const r = svg.getBoundingClientRect(), x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      const i = clamp(Math.round((x - pl) / ((W - pl - pr) / Math.max(1, n - 1))), 0, n - 1);
      cur.setAttribute('visibility', 'visible');
      cur.querySelector('line').setAttribute('x1', X(i)); cur.querySelector('line').setAttribute('x2', X(i));
      cur.querySelectorAll('circle').forEach((c, j) => { c.setAttribute('cx', X(i)); c.setAttribute('cy', Y(series[j].data[i])); });
      const main = series.find(s => s.main) || series[0];
      tip.textContent = `${xfmt(labels[i], true)} · ${fmt(main.data[i])}`;
      tip.setAttribute('x', clamp(X(i), 70, W - 70));
    };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerdown', move);
    svg.addEventListener('pointerleave', () => cur.setAttribute('visibility', 'hidden'));
  };
  draw();
  const ro = new ResizeObserver(() => draw()); ro.observe(el);
}
function ring(p, color) {
  const r = 40, c = 2 * Math.PI * r, v = clamp(p, 0, 1);
  return `<svg viewBox="0 0 96 96"><circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--card2)" stroke-width="10"/><circle cx="48" cy="48" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c * v} ${c}"/></svg>`;
}

/* ---------- TradingView ---------- */
const isDark = () => matchMedia('(prefers-color-scheme: dark)').matches;
function tv(el, name, cfg) {
  if (!el) return;
  el.innerHTML = '<div class="tradingview-widget-container" style="height:100%;width:100%"><div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div></div>';
  const s = document.createElement('script');
  s.src = `https://s3.tradingview.com/external-embedding/embed-widget-${name}.js`; s.async = true;
  s.innerHTML = JSON.stringify({colorTheme: isDark() ? 'dark' : 'light', isTransparent: true, locale: 'es', width: '100%', height: '100%', ...cfg});
  el.firstChild.appendChild(s);
}

/* ---------- Cotizaciones (Finnhub, opcional) ---------- */
async function refreshQuotes() {
  const k = S.settings.finnhub; if (!k) return;
  let changed = false;
  await Promise.all(S.holdings.map(async h => {
    if (h.priceAt && Date.now() - h.priceAt < 10 * 60e3) return;
    try { const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(h.ticker)}&token=${encodeURIComponent(k)}`); const j = await r.json(); if (j && j.c) { h.price = j.c; h.dp = j.dp; h.priceAt = Date.now(); changed = true; } } catch (e) {}
  }));
  if (changed) { save(); if (route() === 'mercados') render(); }
}

/* ---------- UI base ---------- */
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
function openSheet(html, mount) {
  $('#sheet').innerHTML = `<div class="grab"></div>${html}`;
  $('#sheetWrap').hidden = false; document.body.style.overflow = 'hidden';
  mount && mount($('#sheet'));
}
function closeSheet() { $('#sheetWrap').hidden = true; document.body.style.overflow = ''; }
function confirmSheet(title, body, okLabel, onOk, danger) {
  openSheet(`<h2>${esc(title)}</h2><p class="mute">${esc(body)}</p><div class="btns"><button class="btn ghost" data-act="closeSheet">Cancelar</button><button class="btn ${danger ? 'danger' : ''}" id="okBtn">${esc(okLabel)}</button></div>`, sh => { $('#okBtn', sh).onclick = () => { closeSheet(); onOk(); }; });
}
const route = () => (location.hash.slice(1).split('?')[0] || 'inicio');
const swatch = (f) => `<span class="swatch" style="background:${esc(f.color)}">${icon(f.icon)}</span>`;
const budgetSwatch = b => `<span class="swatch" style="background:var(--card2);color:var(--ink)">${icon(b.icon)}</span>`;
const sw = (on, act, arg) => `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" data-act="${act}" data-arg="${esc(arg)}"></button>`;

/* ---------- Vistas ---------- */
const V = {};

V.welcome = () => `<section class="view welcome">
  <img src="icons/icon.svg" width="112" height="112" alt="">
  <div><h1 class="page-title" style="font-size:38px">RaMoney</h1><p class="page-sub" style="margin-top:8px">Tu dinero, repartido con intención. Fondos, gastos, previsión y un plan que se ajusta cada mes a la realidad.</p></div>
  <div style="display:grid;gap:10px">
    <button class="btn" data-act="importPlan">Tengo un enlace o una copia</button>
    <button class="btn ghost" data-act="startBlank">Empezar desde cero</button>
  </div>
  <p class="xs mute">Tus datos se guardan solo en este móvil.</p>
</section>`;

V.inicio = () => {
  const key = curKey(), pr = projection(key), t = today();
  const left = pr.est - pr.spent, dl = cycleDaysLeft(key);
  const [, cEnd] = cycleRange(key);
  const nextPay = addDays(cEnd, 1), toPay = dayDiff(t, nextPay);
  const st = pr.ratio >= 1 ? ['good', 'Vas a llegar'] : pr.ratio >= .9 ? ['warn', 'Vas justo'] : ['bad', 'En riesgo'];
  const ins = insights();
  const h = new Date().getHours(), hi = h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches';
  const upcoming = activeFixed().map(f => { const d = new Date(t.getFullYear(), t.getMonth(), +f.day || 1); if (d < t) d.setMonth(d.getMonth() + 1); return {f, d}; }).sort((a, b) => a.d - b.d).slice(0, 4);
  const pk = planKey(), firstNet = payslip(pk).net, daysTo = dayDiff(t, cycleRange(pk)[0]);
  const heroHTML = preStart() ? `<div class="hero">
    <div class="label">Tu primera nómina llega en ${daysTo} ${daysTo === 1 ? 'día' : 'días'}</div>
    <div class="big num">${money(firstNet)}</div>
    <div class="label">netos estimados el ${PD()} de ${MESL[+pk.split('-')[1] - 1]}. Ese día confirma el importe y repártelo.</div>
    <div class="meta"><span class="pill">Fijos ${money(fixedTotal())}</span><span class="pill">A fondos ${money(allocTotal())}</span></div>
  </div>` : '';
  return `<section class="view">
  <div><h1 class="page-title">${hi}${S.settings.name ? ', ' + esc(S.settings.name) : ''}</h1><p class="page-sub">${DIA[t.getDay()]}, ${t.getDate()} de ${MESL[t.getMonth()]} · ciclo ${rangeLabel(key)}</p></div>
  ${heroHTML}${preStart() ? '' : `<div class="hero">
    <div class="label">Puedes gastar hasta el día de cobro</div>
    <div class="big num">${money(Math.max(0, left), 'GBP', false)}</div>
    <div class="label">${left >= 0 ? `de ${money(pr.est)} en gasto variable` : `te has pasado ${money(-left)}`}</div>
    <div class="bar"><i style="width:${pr.est ? clamp(pr.spent / pr.est * 100, 0, 100) : 0}%"></i></div>
    <div class="meta"><span class="pill">${money(Math.max(0, left) / Math.max(1, dl))} al día</span><span class="pill">Cobras en ${toPay} ${toPay === 1 ? 'día' : 'días'}</span></div>
  </div>
  <div class="card goal">
    <div class="ring">${ring(pr.ratio, `var(--${st[0]})`)}<b class="num">${pct(clamp(pr.ratio, 0, 9.99) * 100)}</b></div>
    <div style="display:grid;gap:6px">
      <span class="status ${st[0]}">${st[1]}</span>
      <div class="b" style="line-height:1.3">Ahorro previsto este mes: ${money(pr.projSave)}</div>
      <div class="small mute">Objetivo ${money(pr.target)} entre Ahorro e Inversión, según cómo vas gastando.</div>
    </div>
  </div>`}
  <div class="sec-title"><h2>Tus fondos</h2><button data-go="fondos">Ver todo</button></div>
  <div class="strip">${S.funds.map(f => `<button class="fund-chip" data-act="editFund" data-arg="${f.id}">
    <div class="row between">${swatch(f)}<span class="xs mute b">${f.alloc ? '+' + money(f.alloc, f.cur) + '/mes' : ''}</span></div>
    <div><div class="small mute b">${esc(f.name)}</div><div class="amount num">${money(f.balance, f.cur)}</div>${f.cur !== 'GBP' ? `<div class="xs mute">≈ ${money(fundGBP(f))}</div>` : ''}</div>
    ${f.target > 0 ? `<div class="mini-bar"><i style="width:${clamp(f.balance / f.target * 100, 0, 100)}%;background:${f.color}"></i></div>` : ''}
  </button>`).join('')}</div>
  <div class="sec-title"><h2>Para ti</h2></div>
  ${ins.length ? ins.slice(0, 5).map(insightHTML).join('') : '<div class="card empty">Todo en orden. Apunta tus gastos y aquí verás recomendaciones.</div>'}
  <div class="sec-title"><h2>Próximos cargos fijos</h2><button data-go="gastos">Editar</button></div>
  <div class="card list" style="padding-block:4px">${upcoming.length ? upcoming.map(({f, d}) => `<div class="item"><span class="swatch" style="background:var(--card2);color:var(--ink)">${icon(f.kind === 'sub' ? 'sub' : f.kind === 'home' ? 'home' : f.kind === 'phone' ? 'phone' : 'other')}</span><div class="grow"><div class="t">${esc(f.name)}</div><div class="s">${fmtDay(d)} · ${esc(accName(f.account))}</div></div><div class="v num">${money(f.amount, f.cur, true)}</div></div>`).join('') : '<div class="empty">Aún no tienes gastos fijos.</div>'}</div>
</section>`;
};
function insightHTML(i) {
  const a = i.act ? `<button class="act" data-act="${i.act}" data-arg="${esc(i.arg || '')}">${esc(i.actLabel)} ›</button>` : i.go ? `<button class="act" data-go="${i.go}">${esc(i.actLabel)} ›</button>` : '';
  return `<div class="insight ${i.tone}"><span class="ic">${icon(i.icon)}</span><div><h3>${esc(i.title)}</h3><p>${esc(i.body)}</p>${a}</div></div>`;
}

let gastosKey = null;
V.gastos = () => {
  const key = gastosKey || curKey(), isCur = key === curKey(), pr = projection(key);
  const txs = S.tx.filter(t => inCycle(t, key)).sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : (b.ts || 0) - (a.ts || 0));
  const days = {}; txs.forEach(t => (days[t.date] ||= []).push(t));
  const fx = fixedTotal();
  return `<section class="view">
  <div><h1 class="page-title">Gastos</h1><p class="page-sub">Presupuestos que aprenden de lo que gastas de verdad.</p></div>
  <div class="row between card flat" style="padding:8px">
    <button class="btn ghost sm" data-act="gKey" data-arg="-1" aria-label="Ciclo anterior">‹</button>
    <div style="text-align:center"><div class="b">${keyLabel(key)}</div><div class="xs mute">${rangeLabel(key)}</div></div>
    <button class="btn ghost sm" data-act="gKey" data-arg="1" aria-label="Ciclo siguiente" ${isCur ? 'disabled style="opacity:.3"' : ''}>›</button>
  </div>
  <div class="card">
    <div class="row between"><h2 class="b" style="font-size:17px">Presupuestos del mes</h2><span class="small mute num">${money(pr.spent)} / ${money(pr.est)}</span></div>
    ${pr.rows.map(r => { const p = r.est ? r.spent / r.est : 0, col = p > 1 ? 'var(--bad)' : r.pace > 1.15 ? 'var(--warn)' : 'var(--brand)'; return `<button class="budget" style="width:100%;text-align:left" data-act="editBudget" data-arg="${r.b.id}">
      <div class="row">${budgetSwatch(r.b)}<div class="grow"><div class="b">${esc(r.b.name)}</div><div class="xs mute">${r.b.adaptive ? 'Se ajusta solo cada mes' : 'Fijo'}${r.b.hist?.length ? ' · media real ' + money(sum(r.b.hist.slice(-3)) / Math.min(3, r.b.hist.length)) : ''}</div></div><div style="text-align:right"><div class="b num">${money(r.spent)}</div><div class="xs mute num">de ${money(r.est)}</div></div></div>
      <div class="track"><i style="width:${clamp(p * 100, 0, 100)}%;background:${col}"></i>${isCur ? `<span class="pace" style="left:${pr.frac * 100}%"></span>` : ''}</div>
    </button>`; }).join('')}
    ${isCur ? '<p class="xs mute" style="margin-top:8px">La rayita marca dónde deberías ir a estas alturas del mes.</p>' : ''}
  </div>
  <div class="sec-title"><h2>Gastos fijos · ${money(fx)}/mes</h2><button data-act="editFixed" data-arg="">Añadir</button></div>
  <div class="card list" style="padding-block:4px">${S.fixed.length ? S.fixed.slice().sort((a, b) => (+a.day || 0) - (+b.day || 0)).map(f => `<div class="item ${f.active ? '' : 'off'}">
    <button class="row grow" style="text-align:left" data-act="editFixed" data-arg="${f.id}"><span class="swatch" style="background:var(--card2);color:var(--ink)">${icon(f.kind === 'sub' ? 'sub' : f.kind === 'home' ? 'home' : f.kind === 'phone' ? 'phone' : f.kind === 'transport' ? 'transport' : 'other')}</span><div class="grow"><div class="t">${esc(f.name)}</div><div class="s">Día ${esc(f.day || '–')} · ${esc(accName(f.account))}${f.cur !== 'GBP' ? ' · ≈ ' + money(toGBP(f.amount, f.cur), 'GBP', true) : ''}</div></div><div class="v num">${money(f.amount, f.cur, true)}</div></button>
    ${sw(f.active, 'toggleFixed', f.id)}
  </div>`).join('') : '<div class="empty">Añade tu alquiler, móvil y suscripciones.</div>'}</div>
  <div class="sec-title"><h2>Movimientos</h2><span class="small mute">${txs.length}</span></div>
  ${txs.length ? Object.entries(days).map(([d, list]) => { const dd = parseYMD(d); return `<div class="day-h">${DIA[dd.getDay()]} ${fmtDay(dd)}</div><div class="card list" style="padding-block:4px">${list.map(txRow).join('')}</div>`; }).join('') : '<div class="card empty">Sin movimientos en este ciclo. Pulsa + para apuntar un gasto.</div>'}
</section>`;
};
function txRow(t) {
  const b = budget(t.cat), f = fund(t.fund);
  const name = t.desc || (b ? b.name : f ? f.name : 'Gasto');
  const sub = f ? `De ${f.name}` : b ? b.name : '';
  return `<button class="item" data-act="editTx" data-arg="${t.id}">${f ? swatch(f) : budgetSwatch(b || {icon:'other'})}<div class="grow"><div class="t">${esc(name)}</div><div class="s">${esc(sub)}${t.adj ? ' · ajuste de revisión' : ''}</div></div><div class="v num ${t.amount < 0 ? 'pos' : ''}">${t.amount < 0 ? '+' + money(-t.amount, t.cur, true) : '−' + money(t.amount, t.cur, true)}</div></button>`;
}

let horizon = 12;
V.fondos = () => {
  const key = planKey(), inc = incomeFor(key), fx = fixedTotal(), vt = varTotal(), un = unassigned(key);
  const total = sum(S.funds.map(fundGBP));
  const fc = forecast(horizon);
  const parts = [{n:'Gastos fijos', v:fx, c:'#8A8FA8'}, {n:'Gasto variable', v:vt, c:'#B7B9C9'}, ...S.funds.filter(f => f.alloc > 0).map(f => ({n:f.name, v:toGBP(f.alloc, f.cur), c:f.color})), ...(un > 0 ? [{n:'Sin asignar → ' + (fund(S.settings.extraTo)?.name || 'Ahorro'), v:un, c:'var(--line)'}] : [])];
  const ef = +S.settings.efTarget || 0, efNow = fundGBP(fund('ahorro') || {balance:0, cur:'GBP'}) + (fund('eur') ? fundGBP(fund('eur')) : 0);
  const last = fc.total[fc.total.length - 1] || 0;
  return `<section class="view">
  <div><h1 class="page-title">Fondos</h1><p class="page-sub">Cada libra con un trabajo. Total ahorrado: <b class="num" style="color:var(--ink)">${money(total)}</b></p></div>
  <div class="card list" style="padding-block:4px">${S.funds.map(f => `<button class="item" data-act="editFund" data-arg="${f.id}">${swatch(f)}<div class="grow"><div class="t">${esc(f.name)}</div><div class="s">${f.alloc ? `+${money(f.alloc, f.cur)} al mes` : 'Sin aportación fija'} · ${esc(accName(f.account))}</div>${f.target > 0 ? `<div class="mini-bar" style="margin-top:6px"><i style="width:${clamp(f.balance / f.target * 100, 0, 100)}%;background:${f.color}"></i></div>` : ''}</div><div style="text-align:right"><div class="v num">${money(f.balance, f.cur)}</div>${f.target > 0 ? `<div class="xs mute num">de ${money(f.target, f.cur)}</div>` : ''}</div></button>`).join('')}</div>
  <div class="btns"><button class="btn ghost" data-act="transfer">${icon('swap')} Mover dinero</button><button class="btn ghost" data-act="editFund" data-arg="">Nuevo fondo</button></div>
  ${ef > 0 ? `<div class="card"><div class="row between"><div><div class="b">Colchón de emergencia</div><div class="xs mute">Ahorro + euros en ING</div></div><span class="status ${efNow >= ef ? 'good' : 'warn'}">${pct(clamp(efNow / ef, 0, 1) * 100)}</span></div>
    <div class="track" style="margin:12px 0 8px"><i style="width:${clamp(efNow / ef * 100, 0, 100)}%;background:var(--good)"></i></div>
    <div class="small mute">${money(efNow)} de ${money(ef)}. ${fc.efMonth ? `Al ritmo actual lo completas en <b style="color:var(--ink)">${keyLabel(fc.efMonth)}</b>.` : `Amplía el horizonte para ver cuándo lo completas.`}${S.settings.autoB && fc.switchedB ? ` Después, la previsión pasa sola al plan B.` : ''}</div></div>` : ''}
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="b">Previsión</div><div class="xs mute">Si todo sigue según el plan</div></div><div class="seg" style="width:190px">${[6,12,24,36].map(h => `<button class="${h === horizon ? 'on' : ''}" data-act="horizon" data-arg="${h}">${h}m</button>`).join('')}</div></div>
    <div class="kpis"><div class="kpi"><span>En ${horizon} meses</span><b class="num">${money(last)}</b></div><div class="kpi"><span>Ahorro</span><b class="num">${money(fc.series.ahorro?.at(-1) || 0)}</b></div><div class="kpi"><span>Inversión</span><b class="num">${money(fc.series.inversion?.at(-1) || 0)}</b></div></div>
    <div class="chart" id="fcChart"></div>
    <div class="legend">${S.funds.map(f => `<span><i class="dot" style="background:${f.color}"></i>${esc(f.name)}</span>`).join('')}</div>
    <p class="xs mute">Incluye la nómina estimada de cada mes (más alta los primeros meses), una rentabilidad del ${esc(S.settings.growth)} % anual en Inversión y lo no asignado sumado a ${esc(fund(S.settings.extraTo)?.name || 'Ahorro')}. Se recalcula cada vez que cierras un mes.</p>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="b">Reparto de tu nómina</div><div class="xs mute">${keyLabel(key)} · ${money(inc)} netos</div></div></div>
    <div style="display:flex;height:16px;border-radius:9px;overflow:hidden;gap:2px">${parts.map(p => `<i style="flex:${Math.max(0, p.v)};background:${p.c}"></i>`).join('')}</div>
    <div class="list">${parts.map(p => `<div class="item" style="padding:8px 0"><i class="dot" style="background:${p.c}"></i><div class="grow small b">${esc(p.n)}</div><div class="small mute num">${pct(inc ? p.v / inc * 100 : 0)}</div><div class="b num" style="width:80px;text-align:right">${money(p.v)}</div></div>`).join('')}</div>
    ${un < 0 ? `<div class="status bad">Te pasas en ${money(-un)} al mes</div>` : ''}
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="b">Plan B tras el colchón</div><div class="xs mute">Más inversión cuando el colchón esté lleno</div></div>${sw(S.settings.autoB, 'toggleAutoB', '')}</div>
    <div class="list">${Object.entries(S.planB).map(([id, v]) => fund(id) ? `<label class="item" style="padding:6px 0"><i class="dot" style="background:${fund(id).color}"></i><span class="grow small b">${esc(fund(id).name)}</span><input class="inp num" style="width:110px;min-height:42px;text-align:right" inputmode="decimal" data-planb="${id}" value="${esc(v)}"></label>` : '').join('')}</div>
  </div>
</section>`;
};

let fxRange = 365;
V.mercados = () => {
  const fa = fxAdvice(), ing = fund('eur');
  return `<section class="view">
  <div><h1 class="page-title">Mercados</h1><p class="page-sub">Libra/euro, tus acciones y los grandes índices.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="small mute b">Libra → Euro</div><div class="amount num" style="font-size:30px">${fa ? '1 £ = ' + NF2.format(fa.r).replace(/(\d)$/, '$1') + ' €' : '—'}</div>${fa ? `<div class="small b ${fa.chg30 >= 0 ? 'pos' : 'neg'}">${fa.chg30 >= 0 ? '▲' : '▼'} ${NF2.format(Math.abs(fa.chg30))} % en 30 días</div>` : '<div class="small mute">Conéctate para cargar el tipo de cambio</div>'}</div>
    <button class="btn ghost sm" data-act="fxRefresh">Actualizar</button></div>
    <div class="seg">${[[30,'1M'],[90,'3M'],[365,'1A'],[1830,'5A']].map(([d, l]) => `<button class="${d === fxRange ? 'on' : ''}" data-act="fxRange" data-arg="${d}">${l}</button>`).join('')}</div>
    <div class="chart" id="fxChart"></div>
    ${fa ? `<div class="insight ${fa.tone}" style="border:0;background:var(--card2)"><span class="ic">${icon('eur')}</span><div><h3>${esc(fa.title)}</h3><p>${esc(fa.body)}</p></div></div>
    <div class="kpis"><div class="kpi"><span>Mínimo 1 año</span><b class="num">${NF2.format(fa.mn)}</b></div><div class="kpi"><span>Media 3 meses</span><b class="num">${NF2.format(fa.ma90)}</b></div><div class="kpi"><span>Máximo 1 año</span><b class="num">${NF2.format(fa.mx)}</b></div></div>` : ''}
    ${ing ? `<div class="row between card flat" style="padding:14px"><div><div class="small mute b">Tu cuenta ING</div><div class="b num" style="font-size:18px">${money(ing.balance, 'EUR', true)}</div><div class="xs mute">≈ ${money(fundGBP(ing), 'GBP', true)} hoy</div></div><button class="btn sm" data-act="transfer" data-arg="eur">Comprar euros</button></div>` : ''}
    <label class="f">Calculadora<div class="row"><input class="inp num" id="fxCalc" inputmode="decimal" placeholder="Libras" style="flex:1"><b class="num" id="fxOut" style="min-width:110px;text-align:right">= 0 €</b></div></label>
  </div>
  <div class="sec-title"><h2>Tus acciones</h2><button data-act="editHolding" data-arg="">Añadir</button></div>
  <div class="card list" style="padding-block:4px">${S.holdings.length ? S.holdings.map(h => { const v = (+h.price || 0) * (+h.shares || 0), pl = h.cost ? ((+h.price || 0) / +h.cost - 1) * 100 : null; return `<button class="item" data-act="viewHolding" data-arg="${h.id}"><span class="swatch" style="background:var(--brand-soft);color:var(--brand-ink);font-weight:800;font-size:12px">${esc(h.ticker.split(':').pop().slice(0, 4))}</span><div class="grow"><div class="t">${esc(h.name || h.ticker)}</div><div class="s">${esc(h.shares)} acciones${h.price ? ' · ' + money(h.price, h.cur, true) : ''}${h.dp != null ? ` · <span class="${h.dp >= 0 ? 'pos' : 'neg'}">${h.dp >= 0 ? '+' : ''}${NF2.format(h.dp)} % hoy</span>` : ''}</div></div><div style="text-align:right"><div class="v num">${h.price ? money(v, h.cur) : '—'}</div>${pl != null && h.price ? `<div class="xs b ${pl >= 0 ? 'pos' : 'neg'}">${pl >= 0 ? '+' : ''}${NF2.format(pl)} %</div>` : ''}</div></button>`; }).join('') : '<div class="empty">Cuando inviertas, añade aquí tus acciones o fondos indexados para seguirlos en directo.</div>'}</div>
  ${S.holdings.length && !S.settings.finnhub ? '<p class="xs mute" style="margin:-4px 4px 0">Para ver el valor de tus acciones con precio en vivo, añade una clave gratuita de Finnhub en Ajustes. Sin ella puedes abrir cada acción y ver su gráfico en directo.</p>' : ''}
  <div class="sec-title"><h2>Principales mercados</h2></div>
  <div class="tv" id="tvMarkets"></div>
  <p class="xs mute" style="margin:-4px 4px 0">Datos de TradingView, en directo o con unos minutos de retraso según el mercado.</p>
</section>`;
};

V.revision = () => {
  const key = curKey(), pk = planKey(), c = S.cycles[key] || {}, cp = S.cycles[pk] || {}, t = today(), wk = weekKey(t);
  const pend = pendingCloses();
  const closed = Object.entries(S.cycles).filter(([, v]) => v.closed).sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-12);
  const weeks = Array.from({length: 6}, (_, i) => weekKey(addDays(t, -7 * (5 - i))));
  const frac = cycleFrac(key);
  return `<section class="view">
  <div><h1 class="page-title">Revisión</h1><p class="page-sub">El plan se corrige con lo que pasa de verdad. Tres pasos al mes.</p></div>
  ${pend.map(k => `<div class="insight warn"><span class="ic">${icon('alert')}</span><div><h3>Falta cerrar ${keyLabel(k)}</h3><p>Hasta que lo cierres, la previsión usa lo planeado en lugar de lo real.</p><button class="act" data-act="closeCycle" data-arg="${k}">Cerrar ${keyLabel(k)} ›</button></div></div>`).join('')}
  <div class="card" style="display:grid;gap:12px">
    <div class="row"><span class="swatch" style="background:${cp.income != null ? 'var(--good)' : 'var(--brand)'}">${icon(cp.income != null ? 'check' : 'cal')}</span><div class="grow"><div class="b">1 · Cobro y reparto</div><div class="small mute">${cp.income != null ? `Confirmado: ${money(cp.income, 'GBP', true)}` : `Previsto: ${money(incomeFor(pk), 'GBP', true)} el ${PD()} de ${MESL[+pk.split('-')[1] - 1]}`}</div></div></div>
    <button class="btn ${cp.income != null ? 'ghost' : ''}" data-act="startCycle">${cp.income != null ? 'Revisar cobro y reparto' : 'He cobrado: repartir'}</button>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row"><span class="swatch" style="background:${S.weeks[wk] ? 'var(--good)' : 'var(--brand)'}">${icon(S.weeks[wk] ? 'check' : 'sub')}</span><div class="grow"><div class="b">2 · Revisión del domingo</div><div class="small mute">${S.weeks[wk] ? 'Hecha esta semana' : 'Apunta lo que has gastado esta semana'}</div></div></div>
    <div class="steps" aria-label="Últimas semanas">${weeks.map(w => `<i class="${S.weeks[w] ? 'on' : ''}" title="${w}"></i>`).join('')}</div>
    <button class="btn ${S.weeks[wk] ? 'ghost' : ''}" data-act="weekly">${S.weeks[wk] ? 'Repetir revisión' : 'Hacer revisión'}</button>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row"><span class="swatch" style="background:${c.closed ? 'var(--good)' : 'var(--brand)'}">${icon(c.closed ? 'check' : 'invest')}</span><div class="grow"><div class="b">3 · Cierre del mes</div><div class="small mute">${c.closed ? 'Mes cerrado' : `Al final del ciclo (${fmtDay(cycleRange(key)[1])}). Llevas el ${pct(frac * 100)} del mes.`}</div></div></div>
    <button class="btn ${frac < .8 || c.closed ? 'ghost' : ''}" data-act="closeCycle" data-arg="${key}" ${preStart() ? 'disabled style="opacity:.4"' : ''}>${c.closed ? 'Ver cierre' : 'Cerrar el mes'}</button>
  </div>
  <div class="card" style="display:grid;gap:10px">
    <div class="row between"><div class="b">Recordatorio de los domingos</div></div>
    <p class="small mute">Añade un aviso semanal a tu calendario los domingos a las 15:00, y otro el día de cobro.</p>
    <div class="btns"><button class="btn" data-act="gcal">Google Calendar</button><button class="btn ghost" data-act="ics">Archivo .ics</button></div>
  </div>
  <div class="sec-title"><h2>Historial: plan frente a realidad</h2></div>
  ${closed.length ? `<div class="card scroll"><table class="t"><thead><tr><th>Mes</th><th>Cobro</th><th>Gasto plan</th><th>Gasto real</th><th>Ahorrado</th></tr></thead><tbody>${closed.map(([k, v]) => `<tr><td>${MES[+k.split('-')[1] - 1]} ${k.slice(2, 4)}</td><td>${money(v.income)}</td><td>${money(v.planVar)}</td><td class="${v.realVar > v.planVar ? 'neg' : 'pos'}">${money(v.realVar)}</td><td class="b">${money(v.saved)}</td></tr>`).join('')}</tbody></table></div>` : '<div class="card empty">Cuando cierres tu primer mes verás aquí cómo de bien se cumple el plan.</div>'}
</section>`;
};

V.ajustes = () => {
  const s = S.settings, key = curKey();
  const months = Array.from({length: 6}, (_, i) => addKey(key, i));
  return `<section class="view">
  <div><h1 class="page-title">Ajustes</h1><p class="page-sub">Tu sueldo, tu plan y tus datos.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Tú y tu nómina</div>
    <label class="f">Nombre<input class="inp" data-set="name" value="${esc(s.name)}"></label>
    <div class="grid2"><label class="f">Sueldo bruto anual (£)<input class="inp num" inputmode="decimal" data-set="grossAnnual" value="${esc(s.grossAnnual)}"></label><label class="f">Día de cobro<input class="inp num" inputmode="numeric" data-set="payday" value="${esc(s.payday)}"></label></div>
    <div class="grid2"><label class="f">Pensión (% aportas tú)<input class="inp num" inputmode="decimal" data-set="pensionPct" value="${esc(s.pensionPct)}"></label><label class="f">Primer cobro (AAAA-MM)<input class="inp" data-set="firstPay" value="${esc(s.firstPay)}" placeholder="2026-12"></label></div>
    <label class="f">Días extra en el primer cobro<input class="inp num" inputmode="numeric" data-set="firstExtraDays" value="${esc(s.firstExtraDays)}"></label>
    <label class="f">Ingresos con impuestos previos este año fiscal (£)<input class="inp num" inputmode="decimal" data-set="prevTaxable" value="${esc(s.prevTaxable)}"></label>
    <div class="scroll"><table class="t"><thead><tr><th>Cobro</th><th>Bruto</th><th>Pensión</th><th>Impuesto</th><th>NI</th><th>Neto</th></tr></thead><tbody>${months.map(k => { const p = payslip(k), c = S.cycles[k]; return `<tr><td>${MES[+k.split('-')[1] - 1]} ${k.slice(2, 4)}</td><td>${money(p.gross)}</td><td>${money(p.pension)}</td><td>${money(p.tax)}</td><td>${money(p.ni)}</td><td class="b">${c?.income != null ? money(c.income) + ' ✓' : money(p.net)}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="xs mute">Estimación con código 1257L acumulado, pensión de auto-enrolment sobre ingresos cualificados y tipos 2026/27. Tu nómina real manda: confírmala cada mes en Revisión.</p>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Plan</div>
    <div class="grid2"><label class="f">Colchón objetivo (£)<input class="inp num" inputmode="decimal" data-set="efTarget" value="${esc(s.efTarget)}"></label><label class="f">Rentabilidad inversión (%/año)<input class="inp num" inputmode="decimal" data-set="growth" value="${esc(s.growth)}"></label></div>
    <label class="f">Lo que sobra va a<select class="inp" data-set="extraTo">${S.funds.filter(f => f.cur === 'GBP').map(f => `<option value="${f.id}" ${s.extraTo === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
    <label class="f">Velocidad de aprendizaje de los presupuestos: ${Math.round(s.alpha * 100)} %<input type="range" min="0.1" max="0.9" step="0.05" data-set="alpha" value="${esc(s.alpha)}"></label>
    <p class="xs mute">Cada cierre, el presupuesto nuevo es una media entre lo que planeaste y lo que gastaste de verdad. Más alto = reacciona más rápido a tu último mes.</p>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Acciones en vivo</div>
    <label class="f">Clave gratuita de Finnhub<input class="inp" data-set="finnhub" value="${esc(s.finnhub)}" placeholder="Opcional" autocomplete="off"></label>
    <p class="xs mute">Regístrate gratis en <a href="https://finnhub.io/register" target="_blank" rel="noopener">finnhub.io</a> y pega aquí tu clave para ver el precio de tus acciones de EE. UU. Se guarda solo en este móvil.</p>
  </div>
  <div class="card" style="display:grid;gap:10px">
    <div class="b">Tus datos</div>
    <p class="xs mute">Todo se guarda solo en este móvil. Haz una copia de vez en cuando.</p>
    <div class="btns"><button class="btn ghost" data-act="exportData">Descargar copia</button><button class="btn ghost" data-act="importPlan">Importar</button></div>
    <button class="btn ghost" data-act="copyData">Copiar datos al portapapeles</button>
    <button class="btn danger" data-act="resetAll">Borrar todo</button>
  </div>
  <p class="xs mute" style="text-align:center">RaMoney 1.0 · hecho para ti</p>
</section>`;
};

/* ---------- Render ---------- */
function render() {
  let r = route();
  if (!S.settings.ready) r = 'welcome';
  if (!V[r]) r = 'inicio';
  $('#view').innerHTML = V[r]();
  $$('#tabs [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === r));
  $('#tabs').hidden = r === 'welcome'; $('#top').hidden = r === 'welcome';
  const c = S.cycles[curKey()] || {};
  $('#revDot').hidden = !(pendingCloses().length || (!preStart() && c.income == null && S.settings.grossAnnual > 0) || (today().getDay() === 0 && !S.weeks[weekKey(today())]));
  after(r);
}
function after(r) {
  if (r === 'fondos') {
    const fc = forecast(horizon);
    const ser = S.funds.map(f => ({name:f.name, color:f.color, data:fc.series[f.id]}));
    ser.push({name:'Total', color:'currentColor', data:fc.total, w:1.4, dash:true, main:true});
    lineChart($('#fcChart'), {labels:fc.labels, series:ser, xfmt:(k, long) => long ? keyLabel(k) : MES[+k.split('-')[1] - 1] + (k.endsWith('-01') ? ' ' + k.slice(2, 4) : '')});
    $$('[data-planb]').forEach(i => i.onchange = () => { S.planB[i.dataset.planb] = parseNum(i.value); save(); render(); });
  }
  if (r === 'mercados') {
    drawFX();
    const calc = $('#fxCalc'); calc.oninput = () => { $('#fxOut').textContent = '= ' + money(parseNum(calc.value) * rateEUR(), 'EUR', true); };
    tv($('#tvMarkets'), 'market-overview', {dateRange:'12M', showChart:true, showSymbolLogo:true, showFloatingTooltip:true, plotLineColorGrowing:'#6D5BFF', plotLineColorFalling:'#FF7A59', belowLineFillColorGrowing:'rgba(109,91,255,0.12)', belowLineFillColorFalling:'rgba(255,122,89,0.12)', belowLineFillColorGrowingBottom:'rgba(109,91,255,0)', belowLineFillColorFallingBottom:'rgba(255,122,89,0)', symbolActiveColor:'rgba(109,91,255,0.12)', tabs:[
      {title:'Índices', symbols:[{s:'FOREXCOM:SPXUSD', d:'S&P 500'}, {s:'FOREXCOM:NSXUSD', d:'Nasdaq 100'}, {s:'FOREXCOM:DJI', d:'Dow Jones'}, {s:'FOREXCOM:UKXGBP', d:'FTSE 100'}, {s:'INDEX:DEU40', d:'DAX'}, {s:'INDEX:NKY', d:'Nikkei 225'}]},
      {title:'Europa', symbols:[{s:'FOREXCOM:UKXGBP', d:'FTSE 100'}, {s:'INDEX:DEU40', d:'DAX'}, {s:'INDEX:CAC40', d:'CAC 40'}, {s:'BME:IBC', d:'IBEX 35'}, {s:'TVC:SX5E', d:'Euro Stoxx 50'}]},
      {title:'Divisas', symbols:[{s:'FX:GBPEUR', d:'GBP/EUR'}, {s:'FX:GBPUSD', d:'GBP/USD'}, {s:'FX:EURUSD', d:'EUR/USD'}, {s:'BITSTAMP:BTCUSD', d:'Bitcoin'}, {s:'TVC:GOLD', d:'Oro'}]},
    ]});
    loadFX().then(() => { if (route() === 'mercados') drawFX(); });
    refreshQuotes();
  }
  if (r === 'ajustes') {
    $$('[data-set]').forEach(i => i.onchange = () => {
      const k = i.dataset.set, num = ['grossAnnual','payday','pensionPct','prevTaxable','firstExtraDays','efTarget','growth','alpha'].includes(k);
      S.settings[k] = num ? parseNum(i.value) : i.value.trim();
      save(); toast('Guardado'); if (k !== 'name' && k !== 'finnhub') render();
    });
  }
}
function drawFX() {
  const el = $('#fxChart'); if (!el) return;
  if (!FX?.series?.length) { el.innerHTML = '<div class="empty">Sin datos todavía</div>'; return; }
  const from = ymd(addDays(today(), -fxRange));
  let pts = FX.series.filter(p => p[0] >= from);
  if (pts.length > 260) { const st = Math.ceil(pts.length / 260); pts = pts.filter((_, i) => i % st === 0 || i === pts.length - 1); }
  lineChart(el, {labels:pts.map(p => p[0]), series:[{name:'GBP/EUR', color:'#6D5BFF', data:pts.map(p => p[1]), area:false, main:true}], fmt:v => NF2.format(v) + (v < 10 ? '' : ''), xfmt:(d, long) => { const x = parseYMD(d); return long ? fmtDay(x) + ' ' + x.getFullYear() : fxRange > 400 ? String(x.getFullYear()) : fmtDay(x); }});
}

/* ---------- Hojas (formularios) ---------- */
function txSheet(t) {
  const isNew = !t;
  t = t ? {...t} : {id:uid(), date:ymd(today()), amount:'', cur:'GBP', cat:S.budgets[0]?.id, fund:null, desc:''};
  const src = () => t.fund ? 'f:' + t.fund : 'b:' + t.cat;
  openSheet(`<h2>${isNew ? 'Nuevo gasto' : 'Editar gasto'}</h2>
    <div class="amount-in"><span id="curSym">${SYM[t.cur]}</span><input id="amt" inputmode="decimal" placeholder="0" value="${esc(t.amount === '' ? '' : String(t.amount).replace('.', ','))}" aria-label="Importe"></div>
    <div class="seg" style="width:160px;margin:-6px auto 0"><button data-c="GBP" class="${t.cur === 'GBP' ? 'on' : ''}">£ Libras</button><button data-c="EUR" class="${t.cur === 'EUR' ? 'on' : ''}">€ Euros</button></div>
    <label class="f">Concepto<input class="inp" id="desc" value="${esc(t.desc)}" placeholder="Supermercado, cena, regalo…" autocomplete="off"></label>
    <div class="f" style="display:grid;gap:8px"><span class="small b mute">Del gasto del mes</span><div class="chips">${S.budgets.map(b => `<button class="chip" data-src="b:${b.id}">${icon(b.icon)}${esc(b.name)}</button>`).join('')}</div>
    <span class="small b mute" style="margin-top:4px">O de un fondo</span><div class="chips">${S.funds.map(f => `<button class="chip" data-src="f:${f.id}"><i class="dot" style="background:${f.color}"></i>${esc(f.name)}</button>`).join('')}</div></div>
    <label class="f">Fecha<input class="inp" type="date" id="date" value="${esc(t.date)}"></label>
    <button class="btn" id="saveTx">${isNew ? 'Guardar gasto' : 'Guardar cambios'}</button>
    ${isNew ? '' : '<button class="btn danger" id="delTx">Eliminar</button>'}`, sh => {
    const mark = () => $$('[data-src]', sh).forEach(b => b.classList.toggle('on', b.dataset.src === src()));
    mark();
    $$('[data-src]', sh).forEach(b => b.onclick = () => { const [k, id] = b.dataset.src.split(':'); if (k === 'f') t.fund = id; else { t.fund = null; t.cat = id; } mark(); });
    $$('[data-c]', sh).forEach(b => b.onclick = () => { t.cur = b.dataset.c; $('#curSym', sh).textContent = SYM[t.cur]; $$('[data-c]', sh).forEach(x => x.classList.toggle('on', x === b)); });
    setTimeout(() => $('#amt', sh).focus(), 250);
    $('#saveTx', sh).onclick = () => {
      const amount = parseNum($('#amt', sh).value);
      if (!amount) { toast('Escribe un importe'); return; }
      const old = S.tx.find(x => x.id === t.id);
      if (old) undoFundEffect(old);
      Object.assign(t, {amount, desc:$('#desc', sh).value.trim(), date:$('#date', sh).value || ymd(today()), ts:old?.ts || Date.now()});
      if (t.fund) t.cat = null;
      applyFundEffect(t);
      if (old) Object.assign(old, t); else S.tx.push(t);
      save(); closeSheet(); render();
      if (t.fund) { const f = fund(t.fund); toast(`−${money(amount, t.cur, true)} de ${f.name} · quedan ${money(f.balance, f.cur, true)}`); }
      else { const b = budget(t.cat), k = cycleKeyOf(parseYMD(t.date)); toast(`${b.name}: te quedan ${money(Math.max(0, b.est - spentIn(k, b.id)), 'GBP', true)} este mes`); }
    };
    if (!isNew) $('#delTx', sh).onclick = () => { const old = S.tx.find(x => x.id === t.id); if (old) undoFundEffect(old); S.tx = S.tx.filter(x => x.id !== t.id); save(); closeSheet(); render(); toast('Gasto eliminado'); };
  });
}
function applyFundEffect(t) { if (!t.fund) return; const f = fund(t.fund); if (!f) return; const a = f.cur === t.cur ? t.amount : fromGBP(toGBP(t.amount, t.cur), f.cur); t.fundAmt = round2(a); f.balance = round2(f.balance - a); }
function undoFundEffect(t) { if (!t.fund || t.fundAmt == null) return; const f = fund(t.fund); if (f) f.balance = round2(f.balance + t.fundAmt); }

function fixedSheet(id) {
  const f = S.fixed.find(x => x.id === id) || {id:uid(), name:'', amount:'', cur:'GBP', day:1, account:'monzo', kind:'sub', active:true};
  const isNew = !S.fixed.includes(f);
  openSheet(`<h2>${isNew ? 'Nuevo gasto fijo' : 'Editar gasto fijo'}</h2>
    <label class="f">Nombre<input class="inp" id="fn" value="${esc(f.name)}" placeholder="Gimnasio, Netflix…"></label>
    <div class="grid2"><label class="f">Importe<input class="inp num" id="fa" inputmode="decimal" value="${esc(f.amount)}"></label><label class="f">Moneda<select class="inp" id="fc"><option value="GBP" ${f.cur === 'GBP' ? 'selected' : ''}>£ Libras</option><option value="EUR" ${f.cur === 'EUR' ? 'selected' : ''}>€ Euros</option></select></label></div>
    <div class="grid2"><label class="f">Día del mes<input class="inp num" id="fd" inputmode="numeric" value="${esc(f.day)}"></label><label class="f">Cuenta<select class="inp" id="fac">${S.accounts.map(a => `<option value="${a.id}" ${f.account === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label></div>
    <label class="f">Tipo<select class="inp" id="fk">${[['home','Vivienda'],['sub','Suscripción'],['phone','Móvil e internet'],['transport','Transporte'],['other','Otro']].map(([v, l]) => `<option value="${v}" ${f.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <button class="btn" id="sv">${isNew ? 'Añadir' : 'Guardar'}</button>
    ${isNew ? '' : '<button class="btn danger" id="dl">Eliminar gasto fijo</button>'}
    <p class="xs mute">Los cambios recalculan al momento tu reparto, tu previsión y lo que puedes ahorrar.</p>`, sh => {
    $('#sv', sh).onclick = () => {
      const name = $('#fn', sh).value.trim(); if (!name) { toast('Ponle un nombre'); return; }
      Object.assign(f, {name, amount:parseNum($('#fa', sh).value), cur:$('#fc', sh).value, day:clamp(parseInt($('#fd', sh).value) || 1, 1, 31), account:$('#fac', sh).value, kind:$('#fk', sh).value});
      if (isNew) S.fixed.push(f);
      save(); closeSheet(); render(); toast(isNew ? 'Gasto fijo añadido' : 'Guardado');
    };
    if (!isNew) $('#dl', sh).onclick = () => { S.fixed = S.fixed.filter(x => x !== f); save(); closeSheet(); render(); toast('Gasto fijo eliminado'); };
  });
}

function fundSheet(id) {
  const f = fund(id) || {id:'f' + uid(), name:'', icon:'other', color:PALETTE[S.funds.length % PALETTE.length], alloc:0, balance:0, cur:'GBP', target:0, account:'monzo', kind:'spend'};
  const isNew = !S.funds.includes(f);
  const spent = S.tx.filter(t => t.fund === f.id).sort((a, b) => a.date < b.date ? 1 : -1).slice(0, 5);
  openSheet(`<div class="row">${swatch(f)}<h2 class="grow">${isNew ? 'Nuevo fondo' : esc(f.name)}</h2></div>
    ${isNew ? '' : `<div class="kpis"><div class="kpi"><span>Saldo</span><b class="num">${money(f.balance, f.cur)}</b></div><div class="kpi"><span>Al mes</span><b class="num">${money(f.alloc, f.cur)}</b></div><div class="kpi"><span>Objetivo</span><b class="num">${f.target ? money(f.target, f.cur) : '—'}</b></div></div>`}
    <label class="f">Nombre<input class="inp" id="n" value="${esc(f.name)}"></label>
    <div class="grid2"><label class="f">Aportación al mes<input class="inp num" id="al" inputmode="decimal" value="${esc(f.alloc)}"></label><label class="f">Saldo actual<input class="inp num" id="bl" inputmode="decimal" value="${esc(f.balance)}"></label></div>
    <div class="grid2"><label class="f">Objetivo (opcional)<input class="inp num" id="tg" inputmode="decimal" value="${esc(f.target || '')}"></label><label class="f">Moneda<select class="inp" id="cu"><option value="GBP" ${f.cur === 'GBP' ? 'selected' : ''}>£</option><option value="EUR" ${f.cur === 'EUR' ? 'selected' : ''}>€</option></select></label></div>
    <div class="grid2"><label class="f">Cuenta<select class="inp" id="ac">${S.accounts.map(a => `<option value="${a.id}" ${f.account === a.id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label><label class="f">Tipo<select class="inp" id="kd">${[['save','Ahorro'],['invest','Inversión'],['spend','Para gastar'],['buffer','Margen']].map(([v, l]) => `<option value="${v}" ${f.kind === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="chips" id="ics">${FUND_ICONS.map(k => `<button class="chip ${f.icon === k ? 'on' : ''}" data-i="${k}" aria-label="${k}">${icon(k)}</button>`).join('')}</div>
    <div class="chips" id="cls">${PALETTE.map(c => `<button class="chip ${f.color === c ? 'on' : ''}" data-c="${c}" style="width:40px;padding:0;justify-content:center"><i class="dot" style="background:${c};width:18px;height:18px"></i></button>`).join('')}</div>
    ${spent.length ? `<div><div class="small b mute">Últimos gastos de este fondo</div><div class="list">${spent.map(txRow).join('')}</div></div>` : ''}
    <button class="btn" id="sv">${isNew ? 'Crear fondo' : 'Guardar'}</button>
    ${isNew || ['ahorro'].includes(f.id) ? '' : '<button class="btn danger" id="dl">Eliminar fondo</button>'}`, sh => {
    $$('#ics [data-i]', sh).forEach(b => b.onclick = () => { f._icon = b.dataset.i; $$('#ics .chip', sh).forEach(x => x.classList.toggle('on', x === b)); });
    $$('#cls [data-c]', sh).forEach(b => b.onclick = () => { f._color = b.dataset.c; $$('#cls .chip', sh).forEach(x => x.classList.toggle('on', x === b)); });
    $('#sv', sh).onclick = () => {
      const name = $('#n', sh).value.trim(); if (!name) { toast('Ponle un nombre'); return; }
      Object.assign(f, {name, alloc:parseNum($('#al', sh).value), balance:parseNum($('#bl', sh).value), target:parseNum($('#tg', sh).value), cur:$('#cu', sh).value, account:$('#ac', sh).value, kind:$('#kd', sh).value, icon:f._icon || f.icon, color:f._color || f.color});
      delete f._icon; delete f._color;
      if (isNew) { S.funds.push(f); S.planB[f.id] = f.alloc; }
      save(); closeSheet(); render(); toast('Fondo guardado');
    };
    const dl = $('#dl', sh);
    if (dl) dl.onclick = () => confirmSheet('¿Eliminar este fondo?', `Su saldo (${money(f.balance, f.cur)}) pasará a Ahorro.`, 'Eliminar', () => { const a = fund('ahorro'); if (a) a.balance = round2(a.balance + toGBP(f.balance, f.cur)); S.funds = S.funds.filter(x => x !== f); delete S.planB[f.id]; S.tx.forEach(t => { if (t.fund === f.id) { t.fund = null; t.cat = 'buffer'; } }); save(); render(); }, true);
  });
}

function budgetSheet(id) {
  const b = budget(id);
  const isNew = !b;
  const x = b || {id:'b' + uid(), name:'', icon:'other', est:0, adaptive:true, hist:[]};
  openSheet(`<h2>${isNew ? 'Nuevo presupuesto' : esc(x.name)}</h2>
    <label class="f">Nombre<input class="inp" id="n" value="${esc(x.name)}"></label>
    <label class="f">Presupuesto al mes (£)<input class="inp num" id="e" inputmode="decimal" value="${esc(x.est)}"></label>
    <div class="row between"><div><div class="b">Ajuste automático</div><div class="xs mute">Se corrige cada cierre con lo que gastas de verdad</div></div><button class="switch ${x.adaptive ? 'on' : ''}" id="ad"></button></div>
    ${x.hist?.length ? `<div class="small mute">Gasto real de los últimos meses: ${x.hist.slice(-6).map(v => money(v)).join(' · ')}</div>` : ''}
    <button class="btn" id="sv">Guardar</button>
    ${isNew ? '' : '<button class="btn danger" id="dl">Eliminar presupuesto</button>'}`, sh => {
    let ad = x.adaptive;
    $('#ad', sh).onclick = e => { ad = !ad; e.currentTarget.classList.toggle('on', ad); };
    $('#sv', sh).onclick = () => { x.name = $('#n', sh).value.trim() || x.name; x.est = parseNum($('#e', sh).value); x.adaptive = ad; if (isNew) S.budgets.push(x); save(); closeSheet(); render(); toast('Guardado'); };
    if (!isNew) $('#dl', sh).onclick = () => { S.budgets = S.budgets.filter(y => y !== x); S.tx.forEach(t => { if (t.cat === x.id) t.cat = S.budgets[0]?.id; }); save(); closeSheet(); render(); };
  });
}

function transferSheet(toId) {
  const gb = S.funds;
  openSheet(`<h2>Mover dinero</h2>
    <div class="grid2"><label class="f">Desde<select class="inp" id="fr">${gb.map(f => `<option value="${f.id}" ${f.id === 'ahorro' ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label><label class="f">Hacia<select class="inp" id="to">${gb.map(f => `<option value="${f.id}" ${f.id === (toId || 'inversion') ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label></div>
    <label class="f">Importe (en la moneda de origen)<input class="inp num" id="am" inputmode="decimal"></label>
    <div class="small mute" id="prev"></div>
    <button class="btn" id="go">Mover</button>`, sh => {
    const upd = () => { const a = fund($('#fr', sh).value), b = fund($('#to', sh).value), v = parseNum($('#am', sh).value); $('#prev', sh).textContent = a && b && a.cur !== b.cur ? `Recibirás ≈ ${money(fromGBP(toGBP(v, a.cur), b.cur), b.cur, true)} al cambio de hoy (1 £ = ${NF2.format(rateEUR())} €).` : ''; };
    ['fr', 'to', 'am'].forEach(i => $('#' + i, sh).oninput = upd); upd();
    $('#go', sh).onclick = () => {
      const a = fund($('#fr', sh).value), b = fund($('#to', sh).value), v = parseNum($('#am', sh).value);
      if (!v || a === b) { toast('Revisa el importe y los fondos'); return; }
      a.balance = round2(a.balance - v); b.balance = round2(b.balance + fromGBP(toGBP(v, a.cur), b.cur));
      save(); closeSheet(); render(); toast(`Movido a ${b.name}`);
    };
  });
}

function holdingSheet(id) {
  const h = S.holdings.find(x => x.id === id) || {id:uid(), ticker:'', name:'', shares:'', cost:'', cur:'USD', price:''};
  const isNew = !S.holdings.includes(h);
  openSheet(`<h2>${isNew ? 'Añadir acción' : esc(h.name || h.ticker)}</h2>
    <label class="f">Ticker<input class="inp" id="tk" value="${esc(h.ticker)}" placeholder="AAPL, NASDAQ:MSFT, LSE:VUSA" autocapitalize="characters"></label>
    <label class="f">Nombre (opcional)<input class="inp" id="nm" value="${esc(h.name)}"></label>
    <div class="grid2"><label class="f">Nº de acciones<input class="inp num" id="sh" inputmode="decimal" value="${esc(h.shares)}"></label><label class="f">Precio medio de compra<input class="inp num" id="co" inputmode="decimal" value="${esc(h.cost)}"></label></div>
    <div class="grid2"><label class="f">Moneda<select class="inp" id="cu">${['USD', 'GBP', 'EUR'].map(c => `<option ${h.cur === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label><label class="f">Precio actual (si no hay clave)<input class="inp num" id="pr" inputmode="decimal" value="${esc(h.price)}"></label></div>
    <button class="btn" id="sv">${isNew ? 'Añadir' : 'Guardar'}</button>${isNew ? '' : '<button class="btn danger" id="dl">Eliminar</button>'}`, sh => {
    $('#sv', sh).onclick = () => {
      const tk = $('#tk', sh).value.trim().toUpperCase(); if (!tk) { toast('Escribe el ticker'); return; }
      Object.assign(h, {ticker:tk, name:$('#nm', sh).value.trim(), shares:parseNum($('#sh', sh).value), cost:parseNum($('#co', sh).value), cur:$('#cu', sh).value, price:parseNum($('#pr', sh).value) || h.price, priceAt:0});
      if (isNew) S.holdings.push(h);
      save(); closeSheet(); render();
    };
    if (!isNew) $('#dl', sh).onclick = () => { S.holdings = S.holdings.filter(x => x !== h); save(); closeSheet(); render(); };
  });
}
function viewHolding(id) {
  const h = S.holdings.find(x => x.id === id); if (!h) return;
  const sym = h.ticker.includes(':') ? h.ticker : h.ticker;
  openSheet(`<div class="row between"><h2>${esc(h.name || h.ticker)}</h2><button class="btn ghost sm" id="ed">Editar</button></div>
    <div class="tv" id="tvH" style="height:360px"></div>
    <div class="kpis"><div class="kpi"><span>Acciones</span><b class="num">${esc(h.shares)}</b></div><div class="kpi"><span>Coste medio</span><b class="num">${h.cost ? money(h.cost, h.cur, true) : '—'}</b></div><div class="kpi"><span>Valor</span><b class="num">${h.price ? money(h.price * h.shares, h.cur) : '—'}</b></div></div>`, sh => {
    $('#ed', sh).onclick = () => holdingSheet(id);
    tv($('#tvH', sh), 'symbol-overview', {symbols:[[h.name || h.ticker, sym + '|12M']], chartOnly:false, showVolume:false, hideDateRanges:false, scalePosition:'right', lineWidth:2, chartType:'area', lineColor:'#6D5BFF', topColor:'rgba(109,91,255,0.25)', bottomColor:'rgba(109,91,255,0)', dateRanges:['1d|1', '1m|30', '3m|60', '12m|1D', '60m|1W', 'all|1M']});
  });
}

/* Cobro y reparto */
function startCycleSheet() {
  const key = planKey(), c = cyc(key), est = payslip(key), prev = c.dist;
  const inc0 = c.income ?? round2(est.net);
  openSheet(`<h2>Cobro de ${keyLabel(key)}</h2>
    <p class="small mute">Estimado: ${money(est.net, 'GBP', true)} netos (bruto ${money(est.gross)}, impuesto ${money(est.tax)}, NI ${money(est.ni)}, pensión ${money(est.pension)}). Pon lo que ha llegado de verdad a tu cuenta.</p>
    <label class="f">Neto recibido (£)<input class="inp num" id="inc" inputmode="decimal" value="${esc(inc0)}"></label>
    <div class="card flat" style="display:grid;gap:4px"><div class="row between small"><span class="mute b">Gastos fijos</span><b class="num">${money(fixedTotal(), 'GBP', true)}</b></div><div class="row between small"><span class="mute b">Gasto variable (Revolut)</span><b class="num">${money(varTotal())}</b></div></div>
    <div><div class="small b mute" style="margin-bottom:6px">Reparto a tus fondos</div><div class="list" id="dist"></div></div>
    <div class="row between card flat" style="padding:12px 14px"><span class="b">Queda sin repartir</span><b class="num" id="rest"></b></div>
    <button class="btn" id="ok">${prev ? 'Actualizar reparto' : 'Confirmar y repartir'}</button>
    <p class="xs mute">Haz luego las transferencias en tu banco: fijos y ahorro en Monzo, gasto variable a Revolut.</p>`, sh => {
    const vals = {};
    const draw = () => {
      const inc = parseNum($('#inc', sh).value);
      const base = sum(S.funds.map(f => toGBP(+f.alloc || 0, f.cur)));
      const extra = inc - fixedTotal() - varTotal() - base;
      $('#dist', sh).innerHTML = S.funds.filter(f => f.cur === 'GBP').map(f => {
        const v = vals[f.id] ?? (prev ? prev[f.id] ?? 0 : (+f.alloc || 0) + (f.id === S.settings.extraTo ? round2(extra) : 0));
        return `<label class="item" style="padding:6px 0"><i class="dot" style="background:${f.color}"></i><span class="grow small b">${esc(f.name)}${f.id === S.settings.extraTo && extra > 0 && !prev ? ` <span class="xs pos">(+${money(extra)} extra)</span>` : ''}</span><input class="inp num" style="width:120px;min-height:42px;text-align:right" inputmode="decimal" data-f="${f.id}" value="${esc(round2(v))}"></label>`;
      }).join('');
      $$('[data-f]', sh).forEach(i => i.oninput = () => { vals[i.dataset.f] = parseNum(i.value); rest(); });
      rest();
    };
    const rest = () => { const inc = parseNum($('#inc', sh).value); const d = sum($$('[data-f]', sh).map(i => parseNum(i.value))); const r = inc - fixedTotal() - varTotal() - d; $('#rest', sh).textContent = money(r, 'GBP', true); $('#rest', sh).className = 'num ' + (r < -1 ? 'neg' : ''); };
    $('#inc', sh).oninput = () => { for (const k in vals) delete vals[k]; draw(); };
    draw();
    $('#ok', sh).onclick = () => {
      const dist = Object.fromEntries($$('[data-f]', sh).map(i => [i.dataset.f, parseNum(i.value)]));
      if (prev) for (const [id, v] of Object.entries(prev)) { const f = fund(id); if (f) f.balance = round2(f.balance - v); }
      for (const [id, v] of Object.entries(dist)) { const f = fund(id); if (f) f.balance = round2(f.balance + v); }
      c.income = parseNum($('#inc', sh).value); c.dist = dist;
      save(); closeSheet(); render(); toast('Nómina confirmada y repartida');
    };
  });
}

/* Revisión semanal */
function weeklySheet() {
  const t = today(), mon = parseYMD(weekKey(t)), key = curKey();
  const inWeek = x => { const d = parseYMD(x.date); return d >= mon && d <= addDays(mon, 6); };
  const logged = Object.fromEntries(S.budgets.map(b => [b.id, sum(S.tx.filter(x => x.cat === b.id && inWeek(x)).map(x => toGBP(x.amount, x.cur)))]));
  openSheet(`<h2>Revisión de la semana</h2>
    <p class="small mute">Del ${fmtDay(mon)} al ${fmtDay(addDays(mon, 6))}. Mira tu Revolut y escribe cuánto gastaste de verdad en cada cosa. La diferencia con lo apuntado se ajusta sola.</p>
    <div class="list">${S.budgets.map(b => `<label class="item" style="padding:8px 0">${budgetSwatch(b)}<div class="grow"><div class="b">${esc(b.name)}</div><div class="xs mute">Apuntado: ${money(logged[b.id], 'GBP', true)} · Quedan ${money(Math.max(0, b.est - spentIn(key, b.id)))} este mes</div></div><input class="inp num" style="width:110px;min-height:44px;text-align:right" inputmode="decimal" data-w="${b.id}" value="${esc(round2(logged[b.id]))}"></label>`).join('')}</div>
    <div class="row between card flat" style="padding:12px 14px"><span class="b">Total de la semana</span><b class="num" id="wt"></b></div>
    <button class="btn" id="ok">Confirmar semana</button>`, sh => {
    const tot = () => $('#wt', sh).textContent = money(sum($$('[data-w]', sh).map(i => parseNum(i.value))), 'GBP', true);
    $$('[data-w]', sh).forEach(i => i.oninput = tot); tot();
    $('#ok', sh).onclick = () => {
      let n = 0;
      $$('[data-w]', sh).forEach(i => { const d = round2(parseNum(i.value) - logged[i.dataset.w]); if (Math.abs(d) >= .01) { S.tx.push({id:uid(), date:ymd(t), ts:Date.now(), amount:d, cur:'GBP', cat:i.dataset.w, fund:null, desc:'Ajuste revisión semanal', adj:true}); n++; } });
      S.weeks[weekKey(t)] = true; save(); closeSheet(); render();
      toast(n ? `Semana revisada · ${n} ajuste${n > 1 ? 's' : ''}` : 'Semana revisada, todo cuadraba');
    };
  });
}

/* Cierre del mes */
function closeSheetCycle(key) {
  key = key || curKey();
  const c = cyc(key);
  if (c.closed) {
    openSheet(`<h2>Cierre de ${keyLabel(key)}</h2><div class="kpis"><div class="kpi"><span>Cobro</span><b class="num">${money(c.income)}</b></div><div class="kpi"><span>Gasto real</span><b class="num">${money(c.realVar + c.fixedReal)}</b></div><div class="kpi"><span>Ahorrado</span><b class="num">${money(c.saved)}</b></div></div>
      <p class="small mute">Sobró ${money(c.surplus, 'GBP', true)}, que fue a ${esc(fund(c.sweepTo)?.name || '—')}.</p>
      <button class="btn danger" id="re">Reabrir este mes</button>`, sh => {
      $('#re', sh).onclick = () => { const f = fund(c.sweepTo); if (f) f.balance = round2(f.balance - c.surplus); if (c.prevEst) S.budgets.forEach(b => { if (c.prevEst[b.id] != null) { b.est = c.prevEst[b.id]; b.hist.pop(); } }); c.closed = false; save(); closeSheet(); render(); toast('Mes reabierto'); };
    });
    return;
  }
  const est = payslip(key), alpha = +S.settings.alpha || .4;
  const plannedDist = c.dist || Object.fromEntries(S.funds.filter(f => f.cur === 'GBP').map(f => [f.id, +f.alloc || 0]));
  openSheet(`<h2>Cierre de ${keyLabel(key)}</h2>
    <p class="small mute">${rangeLabel(key)}. Confirma lo real; el plan del mes que viene se corrige con esto.</p>
    <div class="steps"><i class="on"></i><i class="on"></i><i class="on"></i></div>
    <div class="b">1 · Lo que cobraste</div>
    <label class="f">Neto recibido (£)<input class="inp num" id="inc" inputmode="decimal" value="${esc(round2(c.income ?? est.net))}"></label>
    <div class="b">2 · Gastos fijos que se pagaron</div>
    <div class="list">${activeFixed().map(f => `<label class="item" style="padding:6px 0"><span class="grow small b">${esc(f.name)}</span><input class="inp num" style="width:120px;min-height:42px;text-align:right" inputmode="decimal" data-fx="${f.id}" data-cur="${f.cur}" value="${esc(f.amount)}"><span class="xs mute" style="width:14px">${SYM[f.cur]}</span></label>`).join('')}</div>
    <label class="row small b"><input type="checkbox" id="keepFx" style="width:20px;height:20px;accent-color:var(--brand)"> Guardar estos importes para los próximos meses</label>
    <div class="b">3 · Gasto variable real</div>
    <div class="list">${S.budgets.map(b => { const sp = spentIn(key, b.id); return `<label class="item" style="padding:6px 0">${budgetSwatch(b)}<div class="grow"><div class="small b">${esc(b.name)}</div><div class="xs mute">Plan ${money(b.est)} · apuntado ${money(sp, 'GBP', true)}</div></div><input class="inp num" style="width:110px;min-height:42px;text-align:right" inputmode="decimal" data-v="${b.id}" value="${esc(round2(sp))}"></label>`; }).join('')}</div>
    <div class="card flat" style="display:grid;gap:6px" id="res"></div>
    <label class="f">Lo que sobre (o falte) va a<select class="inp" id="to">${S.funds.filter(f => f.cur === 'GBP').map(f => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select></label>
    <button class="btn" id="ok">Cerrar ${keyLabel(key)}</button>`, sh => {
    const calc = () => {
      const inc = parseNum($('#inc', sh).value);
      const fx = sum($$('[data-fx]', sh).map(i => toGBP(parseNum(i.value), i.dataset.cur)));
      const rv = sum($$('[data-v]', sh).map(i => parseNum(i.value)));
      const dist = sum(Object.values(plannedDist));
      const surplus = inc - fx - rv - dist;
      const sel = $('#to', sh);
      if (!sel.dataset.touched) sel.value = surplus >= 0 ? (S.settings.extraTo || 'ahorro') : (fund('margen') ? 'margen' : 'ahorro');
      const newEst = S.budgets.map(b => { const real = parseNum($(`[data-v="${b.id}"]`, sh).value); return [b, b.adaptive ? Math.round(alpha * real + (1 - alpha) * b.est) : b.est]; });
      $('#res', sh).innerHTML = `<div class="row between"><span class="b">${surplus >= 0 ? 'Te ha sobrado' : 'Te ha faltado'}</span><b class="num ${surplus >= 0 ? 'pos' : 'neg'}" style="font-size:20px">${money(Math.abs(surplus), 'GBP', true)}</b></div>
        <div class="xs mute">Cobro ${money(inc)} − fijos ${money(fx)} − variable ${money(rv)} − aportado a fondos ${money(dist)}</div>
        <div class="small b" style="margin-top:6px">Presupuestos del mes que viene</div>
        ${newEst.map(([b, n]) => `<div class="row between small"><span class="mute">${esc(b.name)}</span><span class="num b">${money(b.est)} → ${money(n)}</span></div>`).join('')}`;
      return {inc, fx, rv, dist, surplus, newEst};
    };
    $$('input', sh).forEach(i => i.oninput = calc);
    $('#to', sh).onchange = e => { e.target.dataset.touched = 1; };
    calc();
    $('#ok', sh).onclick = () => {
      const r = calc();
      // aplica reparto si no se hizo al cobrar
      if (!c.dist) { for (const [id, v] of Object.entries(plannedDist)) { const f = fund(id); if (f) f.balance = round2(f.balance + v); } c.dist = plannedDist; }
      // ajustes de gasto variable
      const [, end] = cycleRange(key), adjDate = ymd(end < today() ? end : today());
      S.budgets.forEach(b => { const real = parseNum($(`[data-v="${b.id}"]`, sh).value), d = round2(real - spentIn(key, b.id)); if (Math.abs(d) >= .01) S.tx.push({id:uid(), date:adjDate, ts:Date.now(), amount:d, cur:'GBP', cat:b.id, fund:null, desc:'Ajuste de cierre', adj:true}); });
      if ($('#keepFx', sh).checked) $$('[data-fx]', sh).forEach(i => { const f = S.fixed.find(x => x.id === i.dataset.fx); if (f) f.amount = parseNum(i.value); });
      const to = $('#to', sh).value, f = fund(to); if (f) f.balance = round2(f.balance + r.surplus);
      c.prevEst = Object.fromEntries(S.budgets.map(b => [b.id, b.est]));
      r.newEst.forEach(([b, n]) => { b.hist = [...(b.hist || []), round2(parseNum($(`[data-v="${b.id}"]`, sh).value))].slice(-24); b.est = n; });
      const saveDist = sum(S.funds.filter(x => x.kind === 'save' || x.kind === 'invest').map(x => c.dist[x.id] || 0));
      Object.assign(c, {closed:true, income:r.inc, fixedReal:round2(r.fx), realVar:round2(r.rv), planVar:round2(sum(Object.values(c.prevEst))), surplus:round2(r.surplus), sweepTo:to, saved:round2(saveDist + (f && (f.kind === 'save' || f.kind === 'invest') ? r.surplus : 0))});
      save(); closeSheet(); render(); toast(`Mes cerrado · ${r.surplus >= 0 ? '+' : ''}${money(r.surplus, 'GBP', true)} a ${f?.name}`);
    };
  });
}

/* Importar / exportar */
function b64urlDecode(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; const bin = atob(s); return new TextDecoder().decode(Uint8Array.from(bin, ch => ch.charCodeAt(0))); }
function importObj(obj, fromLink) {
  if (!obj || typeof obj !== 'object' || !obj.settings || !Array.isArray(obj.funds)) { toast('Ese archivo no es una copia de RaMoney'); return; }
  const apply = () => { S = migrate(obj); S.settings.ready = true; save(); closeSheet(); location.hash = 'inicio'; render(); toast(fromLink ? 'Plan cargado. ¡Bienvenido!' : 'Datos importados'); };
  if (S.settings.ready && (S.tx.length || Object.keys(S.cycles).length)) confirmSheet('¿Reemplazar tus datos?', 'Lo que tienes ahora en este móvil se sustituirá por lo importado.', 'Reemplazar', apply, true);
  else apply();
}
function importSheet() {
  openSheet(`<h2>Importar</h2><p class="small mute">Elige una copia descargada o pega aquí el texto copiado.</p>
    <input type="file" id="file" accept="application/json,.json" class="inp" style="padding-top:12px">
    <textarea class="inp" id="paste" placeholder='{"v":1,...}'></textarea>
    <button class="btn" id="go">Importar</button>`, sh => {
    $('#file', sh).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { importObj(JSON.parse(await f.text())); } catch (er) { toast('No se pudo leer el archivo'); } };
    $('#go', sh).onclick = () => { const v = $('#paste', sh).value.trim(); try { importObj(JSON.parse(v.startsWith('{') ? v : b64urlDecode(v.replace(/^.*#plan=/, '')))); } catch (er) { toast('El texto no es válido'); } };
  });
}
function download(name, text, type) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], {type})); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function appURL() { return location.href.split('#')[0]; }
function nextSunday() { const t = today(); return addDays(t, (7 - t.getDay()) % 7 || (new Date().getHours() >= 15 ? 7 : 0)); }
const icsDate = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
function icsText() {
  const su = icsDate(nextSunday()), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const pay = new Date(today().getFullYear(), today().getMonth(), PD()); if (pay < today()) pay.setMonth(pay.getMonth() + 1);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RaMoney//ES', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:ramoney-domingo@ramoney.app', `DTSTAMP:${stamp}`, `DTSTART;TZID=Europe/London:${su}T150000`, 'DURATION:PT15M', 'RRULE:FREQ=WEEKLY;BYDAY=SU', 'SUMMARY:RaMoney · Revisión del domingo', `DESCRIPTION:Apunta tus gastos de la semana: ${appURL()}#revision`, `URL:${appURL()}#revision`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Revisión semanal de RaMoney', 'END:VALARM', 'END:VEVENT',
    'BEGIN:VEVENT', 'UID:ramoney-cobro@ramoney.app', `DTSTAMP:${stamp}`, `DTSTART;TZID=Europe/London:${icsDate(pay)}T090000`, 'DURATION:PT15M', `RRULE:FREQ=MONTHLY;BYMONTHDAY=${PD()}`, 'SUMMARY:RaMoney · Día de cobro: confirma y reparte', `DESCRIPTION:${appURL()}#revision`, 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Día de cobro', 'END:VALARM', 'END:VEVENT',
    'END:VCALENDAR'].join('\r\n');
}

/* ---------- Acciones ---------- */
const ACT = {
  closeSheet,
  newTx: () => txSheet(),
  editTx: el => txSheet(S.tx.find(t => t.id === el.dataset.arg)),
  editFixed: el => fixedSheet(el.dataset.arg),
  toggleFixed: el => { const f = S.fixed.find(x => x.id === el.dataset.arg); f.active = !f.active; save(); render(); toast(f.active ? `${f.name} activado` : `${f.name} pausado: ya no cuenta en tus cálculos`); },
  editFund: el => fundSheet(el.dataset.arg),
  editBudget: el => budgetSheet(el.dataset.arg),
  transfer: el => transferSheet(el.dataset.arg),
  horizon: el => { horizon = +el.dataset.arg; render(); },
  toggleAutoB: () => { S.settings.autoB = !S.settings.autoB; save(); render(); },
  gKey: el => { const k = addKey(gastosKey || curKey(), +el.dataset.arg); if (k <= curKey()) { gastosKey = k === curKey() ? null : k; render(); } },
  fxRange: el => { fxRange = +el.dataset.arg; render(); },
  fxRefresh: async () => { toast('Actualizando…'); await loadFX(true); render(); },
  editHolding: el => holdingSheet(el.dataset.arg),
  viewHolding: el => viewHolding(el.dataset.arg),
  startCycle: () => startCycleSheet(),
  weekly: () => weeklySheet(),
  closeCycle: el => closeSheetCycle(el.dataset.arg),
  importPlan: () => importSheet(),
  startBlank: () => { S.settings.ready = true; save(); location.hash = 'ajustes'; render(); toast('Empieza poniendo tu sueldo'); },
  exportData: () => download(`ramoney-${ymd(today())}.json`, JSON.stringify(S, null, 1), 'application/json'),
  copyData: async () => { try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Copiado'); } catch (e) { toast('No se pudo copiar'); } },
  resetAll: () => confirmSheet('¿Borrar todo?', 'Se eliminarán todos tus datos de este móvil. Descarga antes una copia si la quieres.', 'Borrar todo', () => { localStorage.removeItem(KEY); S = blank(); render(); }, true),
  ics: () => download('ramoney-recordatorios.ics', icsText(), 'text/calendar'),
  gcal: () => {
    const d = icsDate(nextSunday());
    const u = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('RaMoney · Revisión del domingo')}&dates=${d}T150000/${d}T151500&ctz=Europe/London&recur=${encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY=SU')}&details=${encodeURIComponent('Apunta tus gastos de la semana: ' + appURL() + '#revision')}`;
    window.open(u, '_blank', 'noopener');
  },
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]');
  if (a && !a.disabled) { e.preventDefault(); ACT[a.dataset.act]?.(a, e); return; }
  const g = e.target.closest('[data-go]');
  if (g) { e.preventDefault(); if (route() === g.dataset.go) { window.scrollTo({top:0, behavior:'smooth'}); return; } closeSheet(); location.hash = g.dataset.go; }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
window.addEventListener('hashchange', () => {
  if (checkPlanLink()) return;
  if (route() === 'nuevo') { history.replaceState(null, '', '#inicio'); render(); txSheet(); return; }
  window.scrollTo(0, 0); render();
});

function checkPlanLink() {
  const h = location.hash;
  if (!h.startsWith('#plan=')) return false;
  history.replaceState(null, '', location.pathname + '#inicio');
  try { const obj = JSON.parse(b64urlDecode(h.slice(6))); render(); importObj(obj, true); }
  catch (e) { render(); toast('El enlace del plan no es válido'); }
  return true;
}

/* ---------- Arranque ---------- */
if (!checkPlanLink()) {
  if (route() === 'nuevo') { history.replaceState(null, '', '#inicio'); render(); if (S.settings.ready) txSheet(); }
  else render();
}
setTimeout(() => $('#splash').classList.add('out'), 350);
setTimeout(() => $('#splash').remove(), 800);
loadFX().then(() => { if (['inicio', 'mercados', 'fondos'].includes(route())) render(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#sheetWrap').hidden) render(); });
})();
