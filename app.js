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
const I18N = window.RMI18N || {lang:'es', L:(a) => a, t:x => x, set(){}, chosen:true};
const EN = I18N.lang === 'en';
const L = (es, en) => EN ? en : es, TL = L;
const LOC = EN ? 'en-GB' : 'de-DE';
const NF0 = new Intl.NumberFormat(LOC, {maximumFractionDigits: 0});
const NF2 = new Intl.NumberFormat(LOC, {minimumFractionDigits: 2, maximumFractionDigits: 2});
const SYM = {GBP: '£', EUR: '€', USD: '$'};
const ESP = () => { try { return (S?.settings?.ready ? S.settings.country : (typeof ON !== 'undefined' && ON?.country) || S?.settings?.country) === 'es'; } catch (e) { return false; } };
function money(n, cur = 'GBP', dec) {
  n = +n || 0;
  if (ESP() && cur === 'GBP') cur = 'EUR';
  const s = SYM[cur] || '';
  const useDec = dec ?? false;
  const body = (useDec ? NF2 : NF0).format(Math.abs(n));
  return (n < 0 ? '−' : '') + (cur === 'EUR' && !EN ? body + ' €' : s + body);
}
const pct = n => NF0.format(n) + ' %';
const MES = EN ? ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'] : ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
const MESL = EN ? ['January','February','March','April','May','June','July','August','September','October','November','December'] : ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const DIA = EN ? ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'] : ['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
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
  cam:'<path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
  receipt:'<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  sim:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>',
  send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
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
    settings: {ready:false, country:'uk', name:'', grossAnnual:0, payday:15, pensionPct:5, prevTaxable:0, firstPay:'', firstExtraDays:0, pagas:12, kids:0, kids3:0, irpfPct:'', alpha:0.4, efTarget:6000, growth:6, autoB:true, extraTo:'ahorro', finnhub:''},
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
    receipts: [],
    trips: [],
    travel: {from:'LON', to:'MAD', every:6, cost:120, nights:3},
    paper: null,
    debts: [],
    monthPlan: {},
  };
}
let S;
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) return migrate(JSON.parse(raw)); } catch (e) {}
  return blank();
}
function migrate(s) {
  const b = blank();
  if (!s.debtMig) { for (const d of s.debts || []) for (const x of d.schedule || []) if (x.paid && !x.paidOn) { x.paid = false; x.reserved = true; d.paid = Math.max(0, Math.round(((+d.paid || 0) - (+x.amount || 0)) * 100) / 100); } s.debtMig = 1; }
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
const toGBP = (a, cur) => ESP() ? (cur === 'USD' ? a / rateUSD() * rateEUR() : a) : cur === 'EUR' ? a / rateEUR() : cur === 'USD' ? a / rateUSD() : a;
const fromGBP = (a, cur) => ESP() ? (cur === 'USD' ? a * rateUSD() / rateEUR() : a) : cur === 'EUR' ? a * rateEUR() : cur === 'USD' ? a * rateUSD() : a;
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
const RUK_B = [[37700, .2], [Infinity, .4]], SCOT_B = [[3967, .19], [16956, .2], [31092, .21], [62430, .42], [112570, .45], [Infinity, .48]];
const bandsTax = (x, f, scot) => { let t = 0, lo = 0; for (const [hi, r] of (scot ? SCOT_B : RUK_B)) { const h = hi * f; if (x <= lo) break; t += (Math.min(x, h) - lo) * r; lo = h; } return t; };
const taxYearOf = key => { const [y, m] = key.split('-').map(Number); return m >= 4 ? y : y - 1; };
const taxMonthOf = key => ((+key.split('-')[1] - 4 + 12) % 12) + 1;
const keyForTM = (ty, k) => { const m = ((k - 1 + 3) % 12) + 1; return `${m >= 4 ? ty : ty + 1}-${pad(m)}`; };
const grossFor = key => { const s = S.settings, fp = s.firstPay, a = +s.grossAnnual || 0; if (fp && key < fp) return 0; return a / 12 + (fp && key === fp ? a / 365 * (+s.firstExtraDays || 0) : 0); };
const pensionFor = g => g <= 0 ? 0 : (+S.settings.pensionPct || 0) / 100 * Math.max(0, Math.min(g, TAX.qeU/12) - TAX.qeL/12);
function payslip(key) { if (S.settings.payMode === 'net') { const n = toGBP(+S.settings.netMonthly || 0, S.settings.payCur || 'GBP'); return {gross:n, pension:0, tax:0, ni:0, net:n, actual:false}; } const a = S.payslips?.[key]; if (a && a.gross != null && a.net != null) return {gross:+a.gross, pension:+a.pension || 0, tax:+a.tax || 0, ni:+a.ni || 0, net:+a.net, actual:true}; if (S.settings.payMode === 'es') return esPayslip(key); return payslipBasis(key, S.settings.taxBasis || 'cumulative'); }
function payslipBasis(key, basis, ov) {
  const ty = taxYearOf(key), tm = taxMonthOf(key);
  const fp = S.settings.firstPay;
  let cumTaxable = (fp && taxYearOf(fp) === ty) ? (+S.settings.prevTaxable || 0) : 0, cumTax = 0, out = null;
  for (let k = 1; k <= tm; k++) {
    const kk = keyForTM(ty, k), last = k === tm && ov, g = last && ov.gross != null ? +ov.gross : grossFor(kk);
    const pen = last && ov.pension != null ? +ov.pension : ((S.settings.pensionStart && kk < S.settings.pensionStart) ? 0 : pensionFor(g));
    cumTaxable += g - pen;
    const taxable = Math.max(0, cumTaxable - TAX.pa * k / 12), b1 = TAX.basic * k / 12;
    const ct = bandsTax(taxable, k / 12, S.settings.scot);
    let tax = ct - cumTax; cumTax = ct;
    if (basis === 'month1') { const tx = Math.max(0, Math.floor(g - pen - (TAX.pa + 9) / 12)), m1 = TAX.basic / 12; tax = g <= 0 ? 0 : bandsTax(tx, 1 / 12, S.settings.scot); }
    if (k === tm) {
      const ni = g <= 0 ? 0 : .08 * Math.max(0, Math.min(g, TAX.niUEL/12) - TAX.niPT/12) + .02 * Math.max(0, g - TAX.niUEL/12);
      out = {gross:g, pension:pen, tax, ni, net:g - pen - tax - ni};
    }
  }
  return out;
}
function refundInfo() {
  const fp = S.settings.firstPay; if (!fp || (S.settings.taxBasis || 'cumulative') !== 'month1') return null;
  const ty = taxYearOf(fp); let m1 = 0, cum = 0;
  for (let k = 1; k <= 12; k++) { const kk = keyForTM(ty, k); if (kk < fp) continue; m1 += payslipBasis(kk, 'month1').tax; cum += payslipBasis(kk, 'cumulative').tax; }
  const amount = Math.max(0, round2(m1 - cum));
  return {amount, key:S.settings.refundKey || `${ty + 1}-07`, ty};
}
/* ---------- Nómina España (IRPF + Seguridad Social, 2026) ---------- */
const ES = {ss:.065, ssMax:5101.20, gastos:2000, minP:5550, esc:[[12450,.19],[20200,.24],[35200,.30],[60000,.37],[300000,.45],[Infinity,.47]]};
const esEscala = b => { let t = 0, lo = 0; for (const [hi, r] of ES.esc) { if (b <= lo) break; t += (Math.min(b, hi) - lo) * r; lo = hi; } return t; };
const esRed = r => r <= 14852 ? 7302 : r <= 17673.52 ? 7302 - 1.75 * (r - 14852) : r <= 19747.5 ? 2364.34 - 1.14 * (r - 17673.52) : 0;
function esTipo(G, kids = 0, kids3 = 0) {
  G = +G || 0; kids = Math.max(0, Math.round(+kids || 0)); kids3 = Math.min(kids, Math.max(0, Math.round(+kids3 || 0)));
  if (G <= 0) return 0;
  const ssA = 12 * ES.ss * Math.min(G / 12, ES.ssMax), rn = Math.max(0, G - ssA);
  const base = Math.max(0, rn - ES.gastos - esRed(rn));
  const dm = [2400, 2700, 4000, 4500], desc = Array.from({length:kids}, (_, i) => dm[Math.min(i, 3)]).reduce((a, b) => a + b, 0) + 2800 * kids3;
  const minimo = ES.minP + desc * .5;
  let cuota = Math.max(0, esEscala(base) - esEscala(Math.min(minimo, base)));
  const umbral = kids >= 2 ? 16867 : kids === 1 ? 16342 : 15876;
  if (G <= umbral) return 0;
  if (G <= 35200) cuota = Math.min(cuota, (G - umbral) * .43);
  return Math.round(cuota / G * 10000) / 100;
}
const esIrpf = () => { const s = S.settings; return s.irpfPct !== '' && s.irpfPct != null && !isNaN(+s.irpfPct) && String(s.irpfPct).trim() !== '' ? +s.irpfPct : esTipo(s.grossAnnual, s.kids, s.kids3); };
function esPay(G, pagas, tipo, month) {
  G = +G || 0; pagas = +pagas === 14 ? 14 : 12;
  const paga = G / pagas, extra = pagas === 14 && (month === 6 || month === 12);
  const gross = extra ? paga * 2 : paga, ss = ES.ss * Math.min(G / 12, ES.ssMax), irpf = gross * tipo / 100;
  return {gross, pension:0, tax:irpf, ni:ss, net:gross - ss - irpf, extra};
}
function esPayslip(key) {
  const s = S.settings, fp = s.firstPay; if (fp && key < fp) return {gross:0, pension:0, tax:0, ni:0, net:0};
  return esPay(s.grossAnnual, s.pagas, esIrpf(), +key.split('-')[1]);
}
const esNormalNet = () => esPay(S.settings.grossAnnual, S.settings.pagas, esIrpf(), 3).net;
function esGrossFromNet(net, pagas = 12) { let lo = 0, hi = 400000; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (esPay(m, pagas, esTipo(m), 3).net < net) lo = m; else hi = m; } return Math.round(hi / 100) * 100; }
const EST_B = [[12450, .095], [20200, .12], [35200, .15], [60000, .185], [300000, .225], [Infinity, .245]], GEN_AUT = [[12450, .095], [20200, .12], [35200, .15], [60000, .185], [Infinity, .225]], SAV_B = [[6000, .19], [50000, .21], [200000, .23], [300000, .27], [Infinity, .30]];
const CCAA = [
  ['', 'Sin elegir (media)', null, 5550], ['and', 'Andalucía', [[13000, .095], [21100, .12], [35200, .15], [60000, .185], [Infinity, .225]], 5790],
  ['ara', 'Aragón', [[13072.5, .095], [21210, .12], [36960, .15], [52500, .185], [60000, .205], [80000, .23], [90000, .24], [130000, .25], [Infinity, .255]], 5550],
  ['ast', 'Asturias', [[12450, .09], [17707, .12], [33007, .14], [53407, .192], [70000, .215], [90000, .225], [175000, .25], [Infinity, .26]], 6105],
  ['bal', 'Illes Balears', [[10000, .09], [18000, .1125], [30000, .1425], [48000, .175], [70000, .19], [90000, .2175], [120000, .2275], [175000, .2375], [Infinity, .2475]], 5550],
  ['can', 'Canarias', [[13748, .09], [19422, .115], [35924, .14], [57566, .185], [93268, .235], [123745, .25], [Infinity, .26]], 5606],
  ['cnt', 'Cantabria', [[13000, .085], [21000, .11], [35200, .145], [60000, .18], [90000, .225], [Infinity, .245]], 5550],
  ['cyl', 'Castilla y León', [[12450, .09], [20200, .12], [35200, .14], [53407.2, .185], [Infinity, .215]], 5550],
  ['clm', 'Castilla-La Mancha', [[12450, .095], [20200, .12], [35200, .15], [60000, .185], [Infinity, .225]], 5550],
  ['cat', 'Cataluña', [[12500, .095], [22000, .125], [33000, .16], [53000, .19], [90000, .215], [120000, .235], [175000, .245], [Infinity, .255]], 5550],
  ['val', 'Comunitat Valenciana', [[12000, .088], [22000, .117], [32000, .146], [42000, .17], [52000, .194], [62000, .219], [72000, .244], [100000, .261], [150000, .2735], [200000, .2835], [Infinity, .2935]], 6105],
  ['ext', 'Extremadura', [[12450, .0775], [20200, .0975], [24200, .16], [35200, .175], [60000, .21], [80200, .235], [99200, .24], [120200, .245], [Infinity, .25]], 5550],
  ['gal', 'Galicia', [[12985.35, .09], [21068.6, .1165], [35200, .149], [60000, .184], [Infinity, .225]], 5789],
  ['mad', 'Comunidad de Madrid', [[13362.22, .085], [19004.63, .107], [35425.68, .128], [57320.4, .174], [Infinity, .205]], 5956.65],
  ['mur', 'Región de Murcia', [[12450, .095], [20200, .112], [34000, .133], [60000, .179], [Infinity, .225]], 5550],
  ['rio', 'La Rioja', [[12450, .08], [20200, .106], [35200, .136], [40000, .178], [50000, .183], [60000, .19], [120000, .245], [Infinity, .27]], 5550],
  ['ceu', 'Ceuta o Melilla', null, 5550], ['for', 'País Vasco o Navarra', null, 5550]];
const ccaaOf = id => CCAA.find(c => c[0] === (id || '')) || CCAA[0];
const ccaaOpts = sel => CCAA.map(([id, n]) => `<option value="${id}" ${(sel || '') === id ? 'selected' : ''}>${id ? n : L('Sin elegir (media)', 'Not chosen (average)')}</option>`).join('');
const scaleOn = (sc, b) => { let t = 0, lo = 0; for (const [hi, r] of sc) { if (b <= lo) break; t += (Math.min(b, hi) - lo) * r; lo = hi; } return t; };
const margOn = (sc, b) => (sc.find(([hi]) => b <= hi) || sc[sc.length - 1])[1];
const esGrossNow = () => { const s = S.settings; return s.payMode === 'es' ? +s.grossAnnual || 0 : esGrossFromNet(toGBP(+s.netMonthly || 0, s.payCur || 'EUR'), +s.pagas || 12); };
/* ---------- Renta España: motor completo (normativa 2025, aplicada a 2026) ---------- */
// Deducción autonómica por alquiler de vivienda habitual (Manual práctico Renta 2025, AEAT). lim: [individual, conjunta] sobre base imponible general + ahorro; minus: restar mínimo personal y familiar.
const RENT_AUT = {
  and:{lim:[25000, 30000], r:[[.15, 1200, 'Menor de 35 o mayor de 65, víctima de violencia o con discapacidad', 'Under 35 or over 65, victim of violence or with a disability'], [.15, 1500, 'Con discapacidad', 'With a disability']]},
  ast:{lim:[35000, 45000], r:[[.10, 500, 'Cualquier inquilino', 'Any tenant'], [.30, 1500, 'Hasta 35 años, familia numerosa o monoparental, víctima de violencia o municipio en riesgo de despoblación', 'Up to 35, large or single-parent family, victim of violence or depopulated municipality']]},
  bal:{lim:[33000, 52800], r:[[.15, 530, 'Menor de 36, o mayor de 65 sin actividad laboral', 'Under 36, or over 65 not working'], [.20, 650, 'Menor de 30, discapacidad ≥33 %, familia numerosa o monoparental con 2+ hijos, o autónomo', 'Under 30, disability ≥33%, large or single-parent family with 2+ children, or self-employed']]},
  can:{lim:[46455, 61770], r:[[.24, 740, 'Cualquier inquilino con contrato de 1 año o más', 'Any tenant with a lease of 1 year or more'], [.24, 760, 'Menor de 40 o de 75 años o más', 'Under 40, or 75 or over']]},
  cnt:{ratio:.10, r:[[.10, 300, 'Menor de 36, 65 o más, o discapacidad ≥65 % (el alquiler debe superar el 10 % de tus ingresos)', 'Under 36, 65 or over, or disability ≥65% (rent must exceed 10% of your income)', 600]]},
  cyl:{lim:[18900, 31500], minus:true, r:[[.20, 459, 'Menor de 36', 'Under 36'], [.25, 612, 'Menor de 36 en municipio de hasta 10.000 habitantes', 'Under 36 in a town of up to 10,000 people']]},
  clm:{lim:[12500, 25000], minus:true, r:[[.15, 500, 'Menor de 36', 'Under 36'], [.20, 612, 'Menor de 36 en municipio pequeño (hasta 2.500 habitantes, o 10.000 alejado)', 'Under 36 in a small town']]},
  cat:{lim:[30000, 45000], minus:true, r:[[.10, 500, '35 o menos, 183+ días en paro, discapacidad ≥65 % o viudo/a de 65 o más', '35 or under, 183+ days unemployed, disability ≥65% or widowed 65+', 1000], [.10, 1000, 'Familia numerosa o monoparental', 'Large or single-parent family']]},
  val:{phase:[27000, 44000], r:[[.20, 800, 'Cualquier inquilino con contrato de 1 año o más', 'Any tenant with a lease of 1 year or more'], [.25, 950, 'Cumples una: 35 o menos, discapacidad o víctima de violencia de género', 'One of: 35 or under, disability, or gender-violence victim'], [.30, 1100, 'Cumples dos o más de esas condiciones', 'Two or more of those conditions']]},
  ext:{lim:[28000, 45000], r:[[.30, 1000, 'Menor de 36, familia numerosa o discapacidad ≥65 %', 'Under 36, large family or disability ≥65%'], [.30, 1500, 'Lo anterior, en municipio de menos de 3.000 habitantes', 'As above, in a town under 3,000 people']]},
  gal:{lim:[22000, 22000], r:[[.10, 300, '35 o menos (contrato desde 2003 y fianza depositada)', '35 or under (lease since 2003, deposit lodged)'], [.20, 600, '35 o menos con 2 o más hijos menores', '35 or under with 2+ children under 18']]},
  mad:{lim:[26414.22, 37322.2], ratio:.20, r:[[.30, 1237.2, 'Menor de 40, con la fianza depositada (el alquiler debe superar el 20 % de tus ingresos)', 'Under 40, deposit lodged (rent must exceed 20% of your income)']]},
  mur:{lim:[40000, 40000], minus:true, savMax:1800, r:[[.10, 300, '40 o menos, familia numerosa o discapacidad ≥65 %', '40 or under, large family or disability ≥65%']]},
  rio:{lim:[18030, 30050], savMax:1800, r:[[.10, 300, 'Menor de 36', 'Under 36'], [.20, 400, 'Menor de 36 en municipio pequeño', 'Under 36 in a small town']]},
};
const workNet = (g, ss, cuotas, mov, other) => { const rn = Math.max(0, g - ss - Math.min(Math.max(0, cuotas), 500)); const red = other > 6500 ? 0 : esRed(rn); return {rn, red, net:Math.max(0, rn - ES.gastos - (mov ? 2000 : 0) - red)}; };
function rentaCalc(P, joint) {
  const c = ccaaOf(P.ccaa), aut = c[2] || GEN_AUT, n = x => Math.max(0, +x || 0);
  const imput = n(P.vc) * (P.vcRev ? .011 : .02), rcm = n(P.rcm), gan = +P.gan || 0, other = rcm + Math.max(0, gan) + imput;
  const wg = n(P.gross) + n(P.p2gross), wss = n(P.ss) + n(P.p2ss);
  const w = workNet(wg, wss, n(P.cuotas), P.mov, other);
  let sp = null; if (joint && P.estado === 'cas') { sp = workNet(n(P.sGross), n(P.sSS), 0, false, 0); }
  const big = w.net + (sp ? sp.net : 0) + imput;
  const ppLim = Math.min(10000, .3 * (w.rn + (sp ? sp.rn : 0))), pp = Math.min(ppLim, Math.min(n(P.pp), 1500) + Math.min(n(P.ppEmp), 8500));
  const redConj = joint ? (P.estado === 'cas' ? 3400 : P.estado === 'mono' ? 2150 : 0) : 0;
  const blg = Math.max(0, big - pp - redConj);
  let sR = rcm, sG = gan; if (sR >= 0 && sG < 0) { const k = Math.min(-sG, sR * .25); sR -= k; sG = 0; } const bla = Math.max(0, sR + Math.max(0, sG));
  const kids = Math.max(0, Math.round(+P.kids || 0)), kids3 = Math.min(kids, Math.max(0, Math.round(+P.kids3 || 0)));
  const dm = [2400, 2700, 4000, 4500], share = joint || P.estado === 'mono' || P.share === 'full' ? 1 : .5;
  const desc = (Array.from({length:kids}, (_, i) => dm[Math.min(i, 3)]).reduce((a, b) => a + b, 0) + 2800 * kids3) * share;
  const age = P.age === '75' ? 2550 : P.age === '65' ? 1150 : 0;
  const minE = ES.minP + age + desc, minA = c[3] + age + desc;
  const part = (sc, m) => { const mg = Math.min(m, blg), ma = Math.min(m - mg, bla); return Math.max(0, scaleOn(sc, blg) - scaleOn(sc, mg)) + Math.max(0, scaleOn(SAV_B, bla) - scaleOn(SAV_B, ma)) / 2; };
  const cE = part(EST_B, minE), cA = part(aut, minA), cint = cE + cA;
  const bi = big + bla, bl = blg + bla;
  // Deducciones
  const hip = .15 * Math.min(n(P.mort), 9040);
  const alq15 = P.rentPre15 && bi < 24107.2 ? .1005 * Math.min(n(P.rent), bi <= 17707.2 ? 9040 : 9040 - 1.4125 * (bi - 17707.2)) : 0;
  const dB = Math.min(n(P.don), .1 * bl), don = .8 * Math.min(dB, 250) + (P.donRec ? .45 : .40) * Math.max(0, dB - 250);
  let autR = 0, autNote = '';
  const R = RENT_AUT[c[0]], ri = +P.rentRule;
  if (R && n(P.rent) > 0 && ri > 0 && R.r[ri - 1]) {
    const [pct, mx, , , mxJ] = R.r[ri - 1], base = R.minus ? bi - minE : bi, jj = joint ? 1 : 0;
    let cap = joint && mxJ ? mxJ : mx;
    if (R.lim && base > R.lim[jj]) { cap = 0; autNote = 'lim'; }
    if (R.phase) { const t = R.phase[jj]; if (base > t + 3000) { cap = 0; autNote = 'lim'; } else if (base > t) cap *= 1 - (base - t) / 3000; }
    if (R.savMax && bla > R.savMax) { cap = 0; autNote = 'lim'; }
    if (R.ratio && n(P.rent) <= R.ratio * bi) { cap = 0; autNote = 'ratio'; }
    autR = Math.min(pct * n(P.rent), cap);
  }
  const otherAut = n(P.otherAut);
  let cliq = Math.max(0, cint - hip - alq15 - don - autR - otherAut);
  const ceuta = c[0] === 'ceu' ? cliq * .6 : 0; cliq -= ceuta;
  let smi = 0; const rit = n(P.gross) + n(P.p2gross);
  if (rit < 18276 && other <= 6500) smi = Math.min(cliq, rit <= 16576 ? 340 : 340 - .2 * (rit - 16576));
  const cres = cliq - smi;
  const mat = P.matAnt ? 0 : Math.min(1200 * n(P.mat), wss) + Math.min(1000 * n(P.mat), n(P.matG));
  const ret = n(P.ret) + n(P.p2ret) + n(P.sret) + (sp ? n(P.sRet) : 0);
  const result = cres - mat - ret;
  const marg = margOn(EST_B, blg) + margOn(aut, blg);
  const oblig = wg > 22000 || (n(P.p2gross) > 1500 && wg > 15876) || rcm + Math.max(0, gan) > 1600 || imput > 1000;
  return {joint, w, sp, imput, big, pp, redConj, blg, bla, minE, minA, cE, cA, cint, hip, alq15, don, autR, autNote, otherAut, ceuta, smi, cres, mat, ret, result, marg, oblig, wg, wss, G:wg, cuota:cres};
}
function rentaInputs(over = {}) {
  const s = S.settings, R = S.renta || {}, has = k => R[k] !== '' && R[k] != null, G = esGrossNow();
  const est = {gross:!has('gross'), ss:!has('ss'), ret:!has('ret')};
  const gross = has('gross') ? +R.gross : G;
  const ss = has('ss') ? +R.ss : 12 * ES.ss * Math.min(gross / 12, ES.ssMax);
  const ret = has('ret') ? +R.ret : gross * (s.payMode === 'es' && !has('gross') ? esIrpf() : esTipo(gross, s.kids, s.kids3)) / 100;
  const sret = has('sret') ? +R.sret : .19 * Math.max(0, +R.rcm || 0);
  return {...R, ccaa:s.ccaa, kids:s.kids, kids3:s.kids3, gross, ss, ret, sret, estado:R.estado || 'ind', est, ...over};
}
const rentaBest = (over = {}) => { const P = rentaInputs(over), ind = rentaCalc(P, false), jnt = P.estado !== 'ind' ? rentaCalc(P, true) : null; return {P, ind, jnt, best:jnt && jnt.result < ind.result ? jnt : ind}; };
function rentaNow(over = {}) { const r = rentaBest(over).best; return over.G != null ? rentaCalc(rentaInputs({gross:over.G, ret:0}), false) : r; }
const steadyNet = () => S.settings.payMode === 'es' ? esNormalNet() : payslip(addKey(S.settings.firstPay || curKey(), 30)).net;
const incomeFor = key => S.cycles[key]?.income ?? payslip(key).net;

/* ---------- Cálculos del plan ---------- */
const activeFixed = () => S.fixed.filter(f => f.active);
const fixedTotal = () => sum(activeFixed().map(f => toGBP(+f.amount, f.cur)));
const varTotal = () => sum(S.budgets.map(b => +b.est));
const gbpFunds = () => S.funds.filter(f => f.cur === 'GBP');
const allocTotal = (alloc) => alloc ? sum(Object.values(alloc)) : sum(S.funds.map(f => toGBP(+f.alloc || 0, f.cur)));
const MP = key => S.monthPlan?.[key] || {};
const debtDue = key => (S.debts || []).flatMap(d => (d.schedule || []).filter(x => x.key === key).map(x => ({d, x, gbp:toGBP(+x.amount || 0, d.cur)})));
const debtGBP = key => sum(debtDue(key).map(r => r.gbp));
const fixedFor = key => fixedTotal() + debtGBP(key);
const estFor = (b, key) => +(MP(key).budgets?.[b.id] ?? b.est) || 0;
const varFor = key => sum(S.budgets.map(b => estFor(b, key)));
const allocFor = (key, base) => { const a = base ? {...base} : Object.fromEntries(S.funds.map(f => [f.id, toGBP(+f.alloc || 0, f.cur)])); for (const [id, v] of Object.entries(MP(key).funds || {})) if (fund(id)) a[id] = toGBP(+v || 0, fund(id).cur); return a; };
function defaultDist(key, inc) {
  const AL = allocFor(key), extra = (inc ?? incomeFor(key)) - fixedFor(key) - varFor(key) - allocTotal(AL);
  return Object.fromEntries(S.funds.filter(f => f.cur === 'GBP').map(f => [f.id, round2((AL[f.id] || 0) + (f.id === S.settings.extraTo ? extra : 0))]));
}
function confirmCobro(key, inc, dist) {
  const c = cyc(key), prev = c.dist;
  const first = !prev && !Object.entries(S.cycles).some(([k, x]) => k !== key && x.dist);
  if (prev) for (const [id, v] of Object.entries(prev)) { const f = fund(id); if (f) f.balance = round2(f.balance - v); }
  const kept = [];
  for (const [id, v] of Object.entries(dist)) {
    const f = fund(id); if (!f) continue;
    // Primer cobro: si ya pusiste el saldo a mano, no se suma dos veces
    if (first && +f.balance > 0 && Math.abs(+f.balance - v) <= Math.max(2, v * .02)) { kept.push(f.name); continue; }
    f.balance = round2(f.balance + v);
  }
  c.income = round2(inc); c.dist = dist;
  for (const r of debtDue(key)) if (!r.x.paid) r.x.reserved = true;
  if (!prev) c.moved = {};
  save();
  return {kept};
}
function transferPlan(key, dist) {
  dist ||= S.cycles[key]?.dist || defaultDist(key);
  const by = {}, add = (acc, v, what) => { if (!(v > 0.005)) return; (by[acc] ||= {acc, v:0, w:[]}); by[acc].v += v; by[acc].w.push(what); };
  for (const f of activeFixed()) add(f.account || MAINA(), toGBP(+f.amount, f.cur), 'gastos fijos');
  for (const o of Object.values(by)) o.w = [...new Set(o.w)];
  for (const x of debtDue(key)) add(x.d.account || MAINA(), x.gbp, 'pago a ' + x.d.name);
  add(SPENDA(), varFor(key), 'gasto del día a día');
  for (const [id, v] of Object.entries(dist)) { const f = fund(id); if (f) add(f.account || MAINA(), +v || 0, f.name + (f.account === 't212' ? (f.kind === 'invest' ? ' (Stocks ISA)' : ' (Cash ISA)') : '')); }
  const order = a => a === MAINA() ? 0 : a === SPENDA() ? 1 : 2;
  return Object.values(by).sort((a, b) => order(a.acc) - order(b.acc) || b.v - a.v);
}
function payDebt(d) {
  const nx = (d.schedule || []).find(x => !x.paid); if (!nx) return null;
  nx.paid = true; nx.reserved = false; nx.paidOn = ymd(today()); d.paid = round2((+d.paid || 0) + (+nx.amount || 0)); save(); return nx;
}
const debtReserved = d => (d.schedule || []).filter(x => x.reserved && !x.paid);
const debtLeft = d => Math.max(0, (+d.total || 0) - (+d.paid || 0));
const unassigned = key => incomeFor(key) - fixedFor(key) - varFor(key) - allocTotal(allocFor(key));
const fund = id => S.funds.find(f => f.id === id);
const MAINA = () => S.settings.mainAcc || 'monzo';
const SPENDA = () => S.settings.spendAcc || 'revolut';
const budget = id => S.budgets.find(b => b.id === id);
const fundGBP = f => toGBP(+f.balance, f.cur);
const savingsTarget = () => sum(S.funds.filter(f => f.kind === 'save' || f.kind === 'invest').map(f => toGBP(+f.alloc || 0, f.cur)));
function spentIn(key, bid) { return sum(S.tx.filter(t => t.cat === bid && inCycle(t, key)).map(t => toGBP(+t.amount, t.cur))); }
function cycleFrac(key) { const [a, b] = cycleRange(key); const n = dayDiff(a, b) + 1; return clamp((dayDiff(a, today()) + 1) / n, 0, 1); }
function cycleDaysLeft(key) { const [, b] = cycleRange(key); return Math.max(0, dayDiff(today(), b) + 1); }
function projection(key = curKey()) {
  const frac = cycleFrac(key);
  const rows = S.budgets.map(b => {
    const cc = S.cycles[key], spent = spentIn(key, b.id), est = +((cc?.closed && cc.prevEst?.[b.id] != null) ? cc.prevEst[b.id] : estFor(b, key)) || 0;
    const pace = frac > .2 && est > 0 ? spent / (est * frac) : 1;
    const proj = spent + Math.max(0, est * (1 - frac)) * clamp(pace, .6, 1.6);
    return {b, spent, est, pace, proj: Math.max(spent, proj)};
  });
  const est = sum(rows.map(r => r.est)), spent = sum(rows.map(r => r.spent)), proj = sum(rows.map(r => r.proj));
  const al = allocFor(key), target = Math.max(0, sum(S.funds.filter(f => f.kind === 'save' || f.kind === 'invest').map(f => al[f.id] || 0)) + unassigned(key));
  const projSave = target + (est - proj);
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
      const alloc = allocFor(key, usingB ? S.planB : null);
      const rest = incomeFor(key) - fixedFor(key) - varFor(key) - allocTotal(alloc);
      for (const [id, a] of Object.entries(alloc)) if (bal[id] !== undefined) bal[id] += +a || 0;
      const to = bal[S.settings.extraTo] !== undefined ? S.settings.extraTo : 'ahorro';
      if (bal[to] !== undefined) bal[to] += rest;
      const rf = refundInfo(); if (rf && rf.amount > 0 && !S.settings.refundReceived && rf.key === key && bal[to] !== undefined) bal[to] += rf.amount;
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
  if (ps && ps.net - sn > 60) L.push({tone:'good', icon:'invest', title:S.settings.payMode === 'es' ? TL(`Este mes cobras ${money(ps.net - sn)} de paga extra`, `This month you get ${money(ps.net - sn)} extra pay`) : `${pk === key ? 'Este mes' : 'Los primeros meses'} cobras unos ${money(ps.net - sn)} más de lo normal`, body:(S.settings.payMode === 'es' ? TL('Es tu paga extra.', 'It\'s your extra payment (paga extra).') : S.settings.taxBasis === 'month1' ? 'Es por el día extra de noviembre.' : 'Es por cómo funciona el PAYE acumulado en tu primer año fiscal.') + ' ' + TL(`No subas tu nivel de gasto: el extra va a ${fund(S.settings.extraTo)?.name || 'Ahorro'} por defecto.`, `Don't raise your spending: the extra goes to ${fund(S.settings.extraTo)?.name || 'Savings'} by default.`)});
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
    if (tot >= ef) L.push({tone:'good', icon:'save', title:'Colchón de emergencia completo', body:ESP() ? TL('Es momento de pasar al plan B: más dinero a Inversión, mejor en fondos indexados, que puedes traspasar sin pagar impuestos.', 'Time to move to plan B: more money to Investing, ideally in index funds, which you can switch without paying tax.') : 'Es momento de pasar al plan B: más dinero a Inversión, dentro de un Stocks and Shares ISA para no pagar impuestos por las ganancias.', go:'fondos', actLabel:'Ver plan B'});
    else { const fc = forecast(36); if (fc.efMonth) L.push({tone:'info', icon:'save', title:`Colchón completo en ${keyLabel(fc.efMonth)}`, body:`Llevas ${money(tot)} de ${money(ef)}. Al ritmo actual lo completas en ${dayDiff(today(), cycleRange(fc.efMonth)[0]) > 0 ? Math.max(1, Math.round(dayDiff(today(), cycleRange(fc.efMonth)[1]) / 30.4)) : 1} meses.`}); }
  }
  // Libra/euro
  const fa = fxAdvice();
  if (fa && fa.tone === 'good' && !ESP()) L.push({tone:'good', icon:'eur', title:fa.title, body:`1 £ = ${NF2.format(fa.r)} €. ${fa.body}`, go:'mercados', actLabel:'Ver libra/euro'});
  // Renta (España)
  if (ESP() && t.getMonth() >= 3 && t.getMonth() <= 5) { const rr = rentaNow(); if (rr.G > 0) L.push({tone:rr.result > 0 ? 'warn' : 'good', icon:'cal', title:rr.result > 0 ? TL(`Campaña de la Renta: te saldría a pagar unos ${money(rr.result)}`, `Tax return season: you'd pay about ${money(rr.result)}`) : TL(`Campaña de la Renta: te saldrían a devolver unos ${money(-rr.result)}`, `Tax return season: you'd get back about ${money(-rr.result)}`), body:TL('Se presenta hasta finales de junio. Revisa la simulación con tus datos fiscales reales.', 'File by the end of June. Check the estimate against your real tax data.'), go:'renta', actLabel:TL('Ver simulación', 'See estimate')}); }
  // ISA
  const m = t.getMonth();
  if (!ESP() && (m === 2 || (m === 3 && t.getDate() <= 5)) && S.funds.some(f => f.kind === 'invest' && f.balance > 0)) L.push({tone:'info', icon:'cal', title:'El año fiscal acaba el 5 de abril', body:'Lo que no metas en tu ISA antes de esa fecha no se acumula al año siguiente (límite de 20.000 £ por año).'});
  // Ocio alto
  const lei = budget('leisure');
  if (lei && lei.est > 300) L.push({tone:'info', icon:'leisure', title:'Idea para recortar ocio', body:`Tu ocio es ${money(lei.est)} al mes. Bajar 20 £ por semana son ${money(20 * 52)} más al año para tus fondos, sin dejar de salir.`});
  extraInsights(L);
  extraInsights2(L);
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
function toast(msg) { const t = $('#toast'); t.textContent = I18N.t(String(msg)); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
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

V.welcome = () => !I18N.chosen ? `<section class="view welcome">
  <img src="icons/icon.svg" width="112" height="112" alt="">
  <div><h1 class="page-title" style="font-size:38px">RaMoney</h1><p class="page-sub" style="margin-top:8px" data-noi18n>Elige tu idioma · Choose your language</p></div>
  <div style="display:grid;gap:10px" data-noi18n>
    <button class="btn" data-act="pickLang" data-arg="es">🇪🇸 Español</button>
    <button class="btn" data-act="pickLang" data-arg="en">🇬🇧 English</button>
  </div>
</section>` : `<section class="view welcome">
  <img src="icons/icon.svg" width="112" height="112" alt="">
  <div><h1 class="page-title" style="font-size:38px">RaMoney</h1><p class="page-sub" style="margin-top:8px">Tu dinero, repartido con intención. Fondos, gastos, previsión y un plan que se ajusta cada mes a la realidad.</p></div>
  <div style="display:grid;gap:10px">
    <button class="btn" data-go="setup">${L('Personalizar mi app (5 minutos)', 'Set up my app (5 minutes)')}</button>
    <button class="btn ghost" data-act="importPlan">Tengo un enlace o una copia</button>
  </div>
  <p class="xs mute">Tus datos se guardan solo en este móvil.</p>
</section>`;

V.inicio = () => {
  try { snapNW(); } catch (e) {}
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
  ${heroHTML}${!preStart() && !S.cycles[planKey()]?.dist ? `<div class="card paycta">
    <div class="row" style="gap:12px">${RAMON_HEAD(46)}<div class="grow"><div class="b">¿Ya has cobrado la nómina de ${keyLabel(planKey())}?</div><div class="small mute">Pon lo que te ha llegado y te la reparto entre tus fondos y cuentas.</div></div></div>
    <div class="btns"><button class="btn" data-act="startCycle">He cobrado</button><button class="btn ghost" data-act="askCobro">Díselo a Ramón</button></div>
  </div>` : ''}${preStart() ? '' : `<div class="hero">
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
  <button class="card rpromo" data-go="ramon">${RAMON_SVG(62, false)}<div class="grow" style="text-align:left"><div class="b">Habla con Ramón</div><div class="small mute">"cena 45 el viernes" o súbele tu extracto</div></div>${icon('chev')}</button>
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
      <div class="track"><i style="width:${clamp(p * 100, 0, 100)}%;background:${col}"></i>${isCur ? `<span class="pace" style="left:${pr.frac * 100}%"></span>` : ''}</div>${predHTML(key, r.b)}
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
  const key = planKey(), inc = incomeFor(key), fx = fixedFor(key), vt = varFor(key), un = unassigned(key), al = allocFor(key);
  const total = sum(S.funds.map(fundGBP));
  const fc = forecast(horizon);
  const parts = [{n:'Gastos fijos', v:fx, c:'#8A8FA8'}, {n:'Gasto variable', v:vt, c:'#B7B9C9'}, ...S.funds.filter(f => al[f.id] > 0).map(f => ({n:f.name, v:al[f.id], c:f.color})), ...(un > 0 ? [{n:'Sin asignar → ' + (fund(S.settings.extraTo)?.name || 'Ahorro'), v:un, c:'var(--line)'}] : [])];
  const ef = +S.settings.efTarget || 0, efNow = fundGBP(fund('ahorro') || {balance:0, cur:'GBP'}) + (fund('eur') ? fundGBP(fund('eur')) : 0);
  const last = fc.total[fc.total.length - 1] || 0;
  return `<section class="view">
  <div><h1 class="page-title">Fondos</h1><p class="page-sub">${ESP() ? L('Cada euro con un trabajo. Total ahorrado: ', 'Every euro has a job. Total saved: ') : 'Cada libra con un trabajo. Total ahorrado: '}<b class="num" style="color:var(--ink)">${money(total)}</b></p></div>
  <div class="card list" style="padding-block:4px">${S.funds.map(f => `<button class="item" data-act="editFund" data-arg="${f.id}">${swatch(f)}<div class="grow"><div class="t">${esc(f.name)}</div><div class="s">${MP(key).funds?.[f.id] != null ? `<b style="color:var(--warn)">${money(+MP(key).funds[f.id], f.cur)} este mes</b> (normal ${money(f.alloc, f.cur)})` : f.alloc ? `+${money(f.alloc, f.cur)} al mes` : 'Sin aportación fija'} · ${esc(accName(f.account))}</div>${f.target > 0 ? `<div class="mini-bar" style="margin-top:6px"><i style="width:${clamp(f.balance / f.target * 100, 0, 100)}%;background:${f.color}"></i></div>` : ''}</div><div style="text-align:right"><div class="v num">${money(f.balance, f.cur)}</div>${f.target > 0 ? `<div class="xs mute num">de ${money(f.target, f.cur)}</div>` : ''}</div></button>`).join('')}</div>
  <div class="btns"><button class="btn ghost" data-act="transfer">${icon('swap')} Mover dinero</button><button class="btn ghost" data-act="editFund" data-arg="">Nuevo fondo</button></div>
  ${debtsCard()}
  ${monthPlanCard()}
  ${ef > 0 ? `<div class="card"><div class="row between"><div><div class="b">Colchón de emergencia</div><div class="xs mute">${NEWU() ? (fund('eur') ? L(`Ahorro + euros en ${accName(fund('eur').account)}`, `Savings + euros in ${accName(fund('eur').account)}`) : L('Tu fondo de Ahorro', 'Your Savings fund')) : 'Ahorro + euros en ING'}</div></div><span class="status ${efNow >= ef ? 'good' : 'warn'}">${pct(clamp(efNow / ef, 0, 1) * 100)}</span></div>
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
${ESP() ? `<div><h1 class="page-title">${L('Mercados', 'Markets')}</h1><p class="page-sub">${L('Tus acciones y los grandes índices.', 'Your shares and the major indices.')}</p></div>` : `  <div><h1 class="page-title">Mercados</h1><p class="page-sub">Libra/euro, tus acciones y los grandes índices.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="small mute b">Libra → Euro</div><div class="amount num" style="font-size:30px">${fa ? '1 £ = ' + NF2.format(fa.r).replace(/(\d)$/, '$1') + ' €' : '—'}</div>${fa ? `<div class="small b ${fa.chg30 >= 0 ? 'pos' : 'neg'}">${fa.chg30 >= 0 ? '▲' : '▼'} ${NF2.format(Math.abs(fa.chg30))} % en 30 días</div>` : '<div class="small mute">Conéctate para cargar el tipo de cambio</div>'}</div>
    <button class="btn ghost sm" data-act="fxRefresh">Actualizar</button></div>
    <div class="seg">${[[30,'1M'],[90,'3M'],[365,'1A'],[1830,'5A']].map(([d, l]) => `<button class="${d === fxRange ? 'on' : ''}" data-act="fxRange" data-arg="${d}">${l}</button>`).join('')}</div>
    <div class="chart" id="fxChart"></div>
    ${fa ? `<div class="insight ${fa.tone}" style="border:0;background:var(--card2)"><span class="ic">${icon('eur')}</span><div><h3>${esc(fa.title)}</h3><p>${esc(fa.body)}</p></div></div>
    <div class="kpis"><div class="kpi"><span>Mínimo 1 año</span><b class="num">${NF2.format(fa.mn)}</b></div><div class="kpi"><span>Media 3 meses</span><b class="num">${NF2.format(fa.ma90)}</b></div><div class="kpi"><span>Máximo 1 año</span><b class="num">${NF2.format(fa.mx)}</b></div></div>` : ''}
    ${ing ? `<div class="row between card flat" style="padding:14px"><div><div class="small mute b">${NEWU() ? L(`Tu cuenta en euros (${accName(ing.account)})`, `Your euro account (${accName(ing.account)})`) : 'Tu cuenta ING'}</div><div class="b num" style="font-size:18px">${money(ing.balance, 'EUR', true)}</div><div class="xs mute">≈ ${money(fundGBP(ing), 'GBP', true)} hoy</div></div><button class="btn sm" data-act="transfer" data-arg="eur">Comprar euros</button></div>` : ''}
    <label class="f">Calculadora<div class="row"><input class="inp num" id="fxCalc" inputmode="decimal" placeholder="Libras" style="flex:1"><b class="num" id="fxOut" style="min-width:110px;text-align:right">= 0 €</b></div></label>
  </div>
`}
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
    <button class="btn ${cp.dist ? 'ghost' : ''}" data-act="startCycle">${cp.dist ? 'Revisar cobro y reparto' : 'He cobrado: repartir'}</button>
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
    <div class="row between"><div class="b">Recordatorios</div><span class="status ${subJSON ? 'good' : 'warn'}">${subJSON ? 'Activados' : 'Sin activar'}</span></div>
    <p class="small mute">Notificaciones los domingos a las 15:00, el día 14 para cerrar el mes y el día de cobro.</p>
    <button class="btn" data-go="avisos">Notificaciones</button>
    <div class="btns"><button class="btn ghost" data-act="gcal">Google Calendar</button><button class="btn ghost" data-act="ics">Archivo .ics</button></div>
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
  <div class="card" style="display:grid;gap:10px">
    <div class="row between"><div><div class="b">${L('Idioma', 'Language')}</div><div class="xs mute">${L('Cambia toda la app y el asistente (Ramón en español, Luna en inglés).', 'Changes the whole app and the assistant (Ramón in Spanish, Luna in English).')}</div></div></div>
    <div class="seg" data-noi18n><button class="${EN ? '' : 'on'}" data-act="setLang" data-arg="es">Español</button><button class="${EN ? 'on' : ''}" data-act="setLang" data-arg="en">English</button></div>
    <div class="row between" style="margin-top:4px"><div><div class="b">${L('País', 'Country')}</div><div class="xs mute">${L('Moneda e impuestos de la app.', 'The app\'s currency and taxes.')}</div></div></div>
    <div class="seg" data-noi18n><button class="${ESP() ? '' : 'on'}" data-act="setCountry" data-arg="uk">🇬🇧 ${L('Reino Unido', 'United Kingdom')}</button><button class="${ESP() ? 'on' : ''}" data-act="setCountry" data-arg="es">🇪🇸 ${L('España', 'Spain')}</button></div>
  </div>
  <div class="card row between" style="gap:12px"><div><div class="b">${L('Tutorial', 'App tour')}</div><div class="xs mute">${L(`Vuelve a ver cómo funciona la app, con ${ASSIST}.`, `See how the app works again, with ${ASSIST}.`)}</div></div><button class="btn ghost sm" data-act="tour">${L('Ver', 'Watch')}</button></div>
  ${s.payMode === 'net' ? `<div class="card" style="display:grid;gap:12px"><div class="b">${L('Lo que cobras', 'What you earn')}</div>
    <div class="grid2"><label class="f">${L('Neto al mes', 'Net per month')}<input class="inp num" inputmode="decimal" data-set="netMonthly" value="${esc(s.netMonthly)}"></label><label class="f">${L('Moneda', 'Currency')}<select class="inp" data-set="payCur"><option value="GBP" ${s.payCur !== 'EUR' ? 'selected' : ''}>£</option><option value="EUR" ${s.payCur === 'EUR' ? 'selected' : ''}>€</option></select></label></div>
    <label class="f">${L('Día de cobro', 'Payday')}<input class="inp num" inputmode="numeric" data-set="payday" value="${esc(s.payday)}"></label></div>` : ''}
${ESP() ? `<div class="card" style="display:grid;gap:12px"><div class="b">${L('Tú y tu nómina', 'You and your pay')}</div><label class="f">${L('Nombre', 'Name')}<input class="inp" data-set="name" value="${esc(s.name)}"></label>
    <label class="f">${L('Comunidad donde vives', 'Region where you live')}<select class="inp" data-set="ccaa" data-noi18n>${ccaaOpts(s.ccaa)}</select></label>
    <div class="f">${L('¿Cómo pones tu sueldo?', 'How do you enter your salary?')}<div class="seg"><button class="${s.payMode === 'es' ? 'on' : ''}" data-act="setPayES" data-arg="es">${L('Bruto anual', 'Gross yearly')}</button><button class="${s.payMode !== 'es' ? 'on' : ''}" data-act="setPayES" data-arg="net">${L('Neto al mes', 'Net per month')}</button></div></div>
    ${s.payMode === 'es' ? `<div class="grid2"><label class="f">${L('Sueldo bruto anual (€)', 'Gross yearly salary (€)')}<input class="inp num" inputmode="decimal" data-set="grossAnnual" value="${esc(s.grossAnnual)}"></label><label class="f">${L('Día de cobro', 'Payday')}<input class="inp num" inputmode="numeric" data-set="payday" value="${esc(s.payday)}"></label></div>
    <label class="f">${L('Pagas al año', 'Payments per year')}<select class="inp" data-set="pagas"><option value="12" ${+s.pagas !== 14 ? 'selected' : ''}>${L('12 (extras prorrateadas)', '12 (extras spread monthly)')}</option><option value="14" ${+s.pagas === 14 ? 'selected' : ''}>${L('14 (extra en junio y diciembre)', '14 (extra in June and December)')}</option></select></label>
    <div class="grid2"><label class="f">${L('Hijos', 'Children')}<input class="inp num" inputmode="numeric" data-set="kids" value="${esc(s.kids || 0)}"></label><label class="f">${L('De ellos, menores de 3', 'Of them, under 3')}<input class="inp num" inputmode="numeric" data-set="kids3" value="${esc(s.kids3 || 0)}"></label></div>
    <label class="f">${L('Retención IRPF de tu nómina (%)', 'Income tax withheld on your payslip (%)')}<input class="inp num" inputmode="decimal" data-set="irpfPct" value="${esc(s.irpfPct ?? '')}" placeholder="${L('Auto', 'Auto')}: ${NF2.format(esTipo(s.grossAnnual, s.kids, s.kids3))} %"></label>
    <div class="scroll"><table class="t"><thead><tr><th>${L('Cobro', 'Payday')}</th><th>${L('Bruto', 'Gross')}</th><th>${L('Seg. Social', 'Social Security')}</th><th>IRPF</th><th>${L('Neto', 'Net')}</th></tr></thead><tbody>${months.map(k => { const p = payslip(k), c = S.cycles[k]; return `<tr><td>${MES[+k.split('-')[1] - 1]} ${k.slice(2, 4)}</td><td>${money(p.gross)}</td><td>${money(p.ni)}</td><td>${money(p.tax)}</td><td class="b">${c?.income != null ? money(c.income) + ' ✓' : money(p.net)}${p.actual ? ' *' : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="xs mute">${L(`Estimación con el cálculo de retenciones de la Agencia Tributaria 2026 (contrato indefinido, sin otros pagadores) y Seguridad Social del trabajador del 6,50 %. Si tu nómina pone otro % de IRPF, escríbelo arriba. Tu nómina real manda: confírmala cada mes en Revisión.`, `Estimate using the Spanish Tax Agency 2026 withholding method (permanent contract, single employer) and 6.50% employee Social Security. If your payslip shows a different IRPF %, enter it above. Your real payslip wins: confirm it every month in Review.`)}</p>` : ''}</div>` : `  <div class="card" style="display:grid;gap:12px">
    <div class="b">Tú y tu nómina</div>
    <label class="f">Nombre<input class="inp" data-set="name" value="${esc(s.name)}"></label>
    <div class="grid2"><label class="f">Sueldo bruto anual (£)<input class="inp num" inputmode="decimal" data-set="grossAnnual" value="${esc(s.grossAnnual)}"></label><label class="f">Día de cobro<input class="inp num" inputmode="numeric" data-set="payday" value="${esc(s.payday)}"></label></div>
    <div class="grid2"><label class="f">Pensión (% aportas tú)<input class="inp num" inputmode="decimal" data-set="pensionPct" value="${esc(s.pensionPct)}"></label><label class="f">Primer cobro (AAAA-MM)<input class="inp" data-set="firstPay" value="${esc(s.firstPay)}" placeholder="2026-12"></label></div>
    <label class="f">Días extra en el primer cobro<input class="inp num" inputmode="numeric" data-set="firstExtraDays" value="${esc(s.firstExtraDays)}"></label>
    <label class="f">Primera nómina con pensión (AAAA-MM)<input class="inp" data-set="pensionStart" value="${esc(s.pensionStart || '')}" placeholder="Ya se descuenta"></label>
    <label class="f">${L('Dónde vives', 'Where you live')}<select class="inp" data-set="scot"><option value="" ${s.scot ? '' : 'selected'}>${L('Inglaterra, Gales o Irlanda del Norte', 'England, Wales or Northern Ireland')}</option><option value="1" ${s.scot ? 'selected' : ''}>${L('Escocia (tramos escoceses)', 'Scotland (Scottish bands)')}</option></select></label>
    <label class="f">Ingresos con impuestos previos este año fiscal (£)<input class="inp num" inputmode="decimal" data-set="prevTaxable" value="${esc(s.prevTaxable)}"></label>
    <label class="f">Cómo te calcula el impuesto la empresa<select class="inp" data-set="taxBasis"><option value="cumulative" ${(s.taxBasis || 'cumulative') === 'cumulative' ? 'selected' : ''}>Acumulado (código 1257L): pagas menos los primeros meses</option><option value="month1" ${s.taxBasis === 'month1' ? 'selected' : ''}>Mes a mes (1257L M1/W1/X): te lo devuelven después</option></select></label>
    ${(() => { const rf = refundInfo(); return rf ? `<div class="card flat" style="display:grid;gap:8px"><div class="row between"><span class="b">Devolución prevista de Hacienda</span><b class="num pos">${money(rf.amount)}</b></div><div class="grid2"><label class="f">Mes en que la esperas<input class="inp" data-set="refundKey" value="${esc(rf.key)}" placeholder="2027-07"></label><label class="f">¿Ya la has recibido?<select class="inp" data-set="refundReceived"><option value="" ${!s.refundReceived ? 'selected' : ''}>Todavía no</option><option value="1" ${s.refundReceived ? 'selected' : ''}>Sí</option></select></label></div><p class="xs mute">Es la exención de abril a noviembre que no has usado. La previsión la suma a ${esc(fund(s.extraTo)?.name || 'Ahorro')} ese mes.</p></div>` : ''; })()}
    <div class="scroll"><table class="t"><thead><tr><th>Cobro</th><th>Bruto</th><th>Pensión</th><th>Impuesto</th><th>NI</th><th>Neto</th></tr></thead><tbody>${months.map(k => { const p = payslip(k), c = S.cycles[k]; return `<tr><td>${MES[+k.split('-')[1] - 1]} ${k.slice(2, 4)}</td><td>${money(p.gross)}</td><td>${money(p.pension)}</td><td>${money(p.tax)}</td><td>${money(p.ni)}</td><td class="b">${c?.income != null ? money(c.income) + ' ✓' : money(p.net)}${p.actual ? ' *' : ''}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="xs mute">${s.scot ? L('Con tramos de Escocia 2026/27 (código S1257L). ', 'With Scottish 2026/27 bands (code S1257L). ') : ''}${L(`Estimación con código 1257L ${(s.taxBasis || 'cumulative') === 'month1' ? 'mes a mes (M1)' : 'acumulado'}, pensión de auto-enrolment sobre ingresos cualificados y tipos 2026/27. Tu nómina real manda: confírmala cada mes en Revisión`, `Estimate with tax code 1257L ${(s.taxBasis || 'cumulative') === 'month1' ? 'month by month (M1)' : 'cumulative'}, auto-enrolment pension on qualifying earnings and 2026/27 rates. Your real payslip wins: confirm it every month in Review`)}.</p>
  </div>`}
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
  <p class="xs mute" style="text-align:center">RaMoney 3.1 · ${L('hecho para ti', 'made for you')}</p>
</section>`;
};

/* ---------- Render ---------- */
function render() {
  let r = route();
  if (!S.settings.ready && r !== 'setup') r = 'welcome';
  if (!V[r]) r = 'inicio';
  $('#view').innerHTML = V[r]();
  $$('#tabs [data-go]').forEach(b => b.classList.toggle('on', b.dataset.go === r));
  $('#tabs').hidden = r === 'welcome' || r === 'setup'; $('#top').hidden = r === 'welcome' || r === 'setup';
  const c = S.cycles[curKey()] || {};
  $('#revDot').hidden = !(pendingCloses().length || (!preStart() && c.income == null && (S.settings.grossAnnual > 0 || S.settings.netMonthly > 0)) || (today().getDay() === 0 && !S.weeks[weekKey(today())]));
  try { if (!$('#revDot').hidden) navigator.setAppBadge?.(); else navigator.clearAppBadge?.(); } catch (e) {}
  after(r);
}
function after(r) {
  afterExtra(r);
  if (r === 'setup') afterSetup();
  if (r === 'fondos') {
    const fc = forecast(horizon);
    const ser = S.funds.map(f => ({name:f.name, color:f.color, data:fc.series[f.id]}));
    ser.push({name:'Total', color:'currentColor', data:fc.total, w:1.4, dash:true, main:true});
    lineChart($('#fcChart'), {labels:fc.labels, series:ser, xfmt:(k, long) => long ? keyLabel(k) : MES[+k.split('-')[1] - 1] + (k.endsWith('-01') ? ' ' + k.slice(2, 4) : '')});
    $$('[data-planb]').forEach(i => i.onchange = () => { S.planB[i.dataset.planb] = parseNum(i.value); save(); render(); });
  }
  if (r === 'mercados') {
    if ($('#fxChart')) drawFX();
    const calc = $('#fxCalc'); if (calc) calc.oninput = () => { $('#fxOut').textContent = '= ' + money(parseNum(calc.value) * rateEUR(), 'EUR', true); };
    tv($('#tvMarkets'), 'market-overview', {dateRange:'12M', showChart:true, showSymbolLogo:true, showFloatingTooltip:true, plotLineColorGrowing:'#6D5BFF', plotLineColorFalling:'#FF7A59', belowLineFillColorGrowing:'rgba(109,91,255,0.12)', belowLineFillColorFalling:'rgba(255,122,89,0.12)', belowLineFillColorGrowingBottom:'rgba(109,91,255,0)', belowLineFillColorFallingBottom:'rgba(255,122,89,0)', symbolActiveColor:'rgba(109,91,255,0.12)', tabs:[
      {title:'Índices', symbols:[{s:'FOREXCOM:SPXUSD', d:'S&P 500'}, {s:'FOREXCOM:NSXUSD', d:'Nasdaq 100'}, {s:'FOREXCOM:DJI', d:'Dow Jones'}, {s:'FOREXCOM:UKXGBP', d:'FTSE 100'}, {s:'INDEX:DEU40', d:'DAX'}, {s:'INDEX:NKY', d:'Nikkei 225'}]},
      {title:'Europa', symbols:[{s:'FOREXCOM:UKXGBP', d:'FTSE 100'}, {s:'INDEX:DEU40', d:'DAX'}, {s:'INDEX:CAC40', d:'CAC 40'}, {s:'BME:IBC', d:'IBEX 35'}, {s:'TVC:SX5E', d:'Euro Stoxx 50'}]},
      {title:'Divisas', symbols:[{s:'FX:GBPEUR', d:'GBP/EUR'}, {s:'FX:GBPUSD', d:'GBP/USD'}, {s:'FX:EURUSD', d:'EUR/USD'}, {s:'BITSTAMP:BTCUSD', d:'Bitcoin'}, {s:'TVC:GOLD', d:'Oro'}]},
    ]});
    loadFX().then(() => { if (route() === 'mercados' && $('#fxChart')) drawFX(); });
    refreshQuotes();
  }
  if (r === 'ajustes') {
    $$('[data-set]').forEach(i => i.onchange = () => {
      const k = i.dataset.set, num = ['grossAnnual','payday','pensionPct','prevTaxable','firstExtraDays','efTarget','growth','alpha','netMonthly','pagas','kids','kids3'].includes(k);
      S.settings[k] = num ? parseNum(i.value) : k === 'irpfPct' ? (i.value.trim() === '' ? '' : parseNum(i.value)) : k === 'refundReceived' || k === 'scot' ? !!i.value : i.value.trim();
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
      if (old) { t.ack = true; Object.assign(old, t); } else S.tx.push(t);
      save(); closeSheet(); render();
      if (isDuplicate(t)) { toast('Ojo: ya tienes un gasto igual de ayer u hoy'); return; }
      if (isUnusual(t)) { toast(`Gasto inusual: mucho más alto de lo normal en ${budget(t.cat)?.name || 'esta categoría'}`); return; }
      if (t.fund) { const f = fund(t.fund); toast(`−${money(amount, t.cur, true)} de ${f.name} · quedan ${money(f.balance, f.cur, true)}`); }
      else { const b = budget(t.cat), k = cycleKeyOf(parseYMD(t.date)); toast(`${b.name}: te quedan ${money(Math.max(0, b.est - spentIn(k, b.id)), 'GBP', true)} este mes`); }
    };
    if (!isNew) $('#delTx', sh).onclick = () => { const old = S.tx.find(x => x.id === t.id); if (old) undoFundEffect(old); S.tx = S.tx.filter(x => x.id !== t.id); save(); closeSheet(); render(); toast('Gasto eliminado'); };
  });
}
function applyFundEffect(t) { if (!t.fund) return; const f = fund(t.fund); if (!f) return; const a = f.cur === t.cur ? t.amount : fromGBP(toGBP(t.amount, t.cur), f.cur); t.fundAmt = round2(a); f.balance = round2(f.balance - a); }
function undoFundEffect(t) { if (!t.fund || t.fundAmt == null) return; const f = fund(t.fund); if (f) f.balance = round2(f.balance + t.fundAmt); }

function fixedSheet(id) {
  const f = S.fixed.find(x => x.id === id) || {id:uid(), name:'', amount:'', cur:'GBP', day:1, account:MAINA(), kind:'sub', active:true};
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
      const na = parseNum($('#fa', sh).value); if (!isNew && na !== +f.amount) { f.prevAmount = +f.amount; f.changedAt = ymd(today()); }
      Object.assign(f, {name, amount:na, cur:$('#fc', sh).value, day:clamp(parseInt($('#fd', sh).value) || 1, 1, 31), account:$('#fac', sh).value, kind:$('#fk', sh).value});
      if (isNew) S.fixed.push(f);
      save(); closeSheet(); render(); toast(isNew ? 'Gasto fijo añadido' : 'Guardado');
    };
    if (!isNew) $('#dl', sh).onclick = () => { S.fixed = S.fixed.filter(x => x !== f); save(); closeSheet(); render(); toast('Gasto fijo eliminado'); };
  });
}

function fundSheet(id) {
  const f = fund(id) || {id:'f' + uid(), name:'', icon:'other', color:PALETTE[S.funds.length % PALETTE.length], alloc:0, balance:0, cur:'GBP', target:0, account:MAINA(), kind:'spend'};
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
    <div class="card flat" style="display:grid;gap:4px"><div class="row between small"><span class="mute b">Gastos fijos</span><b class="num">${money(fixedTotal(), 'GBP', true)}</b></div>${debtDue(key).map(r => `<div class="row between small"><span class="mute b">Pago a ${esc(r.d.name)} (${money(+r.x.amount, r.d.cur)})</span><b class="num">${money(r.gbp, 'GBP', true)}</b></div>`).join('')}<div class="row between small"><span class="mute b">Gasto variable (${esc(accName(SPENDA()))})</span><b class="num">${money(varFor(key))}</b></div></div>
    <div><div class="small b mute" style="margin-bottom:6px">Reparto a tus fondos</div><div class="list" id="dist"></div></div>
    <div class="row between card flat" style="padding:12px 14px"><span class="b">Queda sin repartir</span><b class="num" id="rest"></b></div>
    <button class="btn" id="ok">${prev ? 'Actualizar reparto' : 'Confirmar y repartir'}</button>
    <div class="card flat" style="display:grid;gap:6px"><div class="small b mute">Dónde va cada libra</div><div id="xfer" style="display:grid;gap:4px"></div></div>`, sh => {
    const vals = {};
    const draw = () => {
      const inc = parseNum($('#inc', sh).value);
      const AL = allocFor(key), base = allocTotal(AL);
      const extra = inc - fixedFor(key) - varFor(key) - base;
      $('#dist', sh).innerHTML = S.funds.filter(f => f.cur === 'GBP').map(f => {
        const v = vals[f.id] ?? (prev ? prev[f.id] ?? 0 : (AL[f.id] || 0) + (f.id === S.settings.extraTo ? round2(extra) : 0));
        return `<label class="item" style="padding:6px 0"><i class="dot" style="background:${f.color}"></i><span class="grow small b">${esc(f.name)}${f.id === S.settings.extraTo && extra > 0 && !prev ? ` <span class="xs pos">(+${money(extra)} extra)</span>` : ''}</span><input class="inp num" style="width:120px;min-height:42px;text-align:right" inputmode="decimal" data-f="${f.id}" value="${esc(round2(v))}"></label>`;
      }).join('');
      $$('[data-f]', sh).forEach(i => i.oninput = () => { vals[i.dataset.f] = parseNum(i.value); rest(); });
      rest();
    };
    const rest = () => { const inc = parseNum($('#inc', sh).value); const d = sum($$('[data-f]', sh).map(i => parseNum(i.value))); const r = inc - fixedFor(key) - varFor(key) - d; $('#rest', sh).textContent = money(r, 'GBP', true); $('#rest', sh).className = 'num ' + (r < -1 ? 'neg' : '');
      const tp = transferPlan(key, Object.fromEntries($$('[data-f]', sh).map(i => [i.dataset.f, parseNum(i.value)])));
      $('#xfer', sh).innerHTML = tp.map(o => `<div class="row between small"><span><b>${esc(accName(o.acc))}</b> <span class="xs mute">${esc(o.w.join(', '))}</span></span><b class="num">${money(o.v, 'GBP', true)}</b></div>`).join('') + '<p class="xs mute">La nómina llega a Monzo: desde ahí mueve el resto a cada cuenta.</p>'; };
    $('#inc', sh).oninput = () => { for (const k in vals) delete vals[k]; draw(); };
    draw();
    $('#ok', sh).onclick = () => {
      const dist = Object.fromEntries($$('[data-f]', sh).map(i => [i.dataset.f, parseNum(i.value)]));
      const r = confirmCobro(key, parseNum($('#inc', sh).value), dist);
      closeSheet(); sayTransfers(key, true, r.kept); location.hash = 'ramon'; render(); toast('Nómina confirmada y repartida');
    };
  });
}

/* Revisión semanal */
function weeklySheet() {
  const t = today(), mon = parseYMD(weekKey(t)), key = curKey();
  const inWeek = x => { const d = parseYMD(x.date); return d >= mon && d <= addDays(mon, 6); };
  const logged = Object.fromEntries(S.budgets.map(b => [b.id, sum(S.tx.filter(x => x.cat === b.id && inWeek(x)).map(x => toGBP(x.amount, x.cur)))]));
  openSheet(`<h2>Revisión de la semana</h2>
    ${NEWU() ? `<p class="small mute">${L(`Del ${fmtDay(mon)} al ${fmtDay(addDays(mon, 6))}. Mira tu ${accName(SPENDA())} y escribe cuánto gastaste de verdad en cada cosa. La diferencia con lo apuntado se ajusta sola.`, `From ${fmtDay(mon)} to ${fmtDay(addDays(mon, 6))}. Check your ${accName(SPENDA())} and enter what you really spent on each thing. Any difference from what you logged adjusts itself.`)}</p>` : `<p class="small mute">Del ${fmtDay(mon)} al ${fmtDay(addDays(mon, 6))}. Mira tu Revolut y escribe cuánto gastaste de verdad en cada cosa. La diferencia con lo apuntado se ajusta sola.</p>`}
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
  const plannedDist = c.dist || Object.fromEntries(Object.entries(allocFor(key)).filter(([id]) => fund(id)?.cur === 'GBP'));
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
      if ($('#keepFx', sh).checked) $$('[data-fx]', sh).forEach(i => { const f = S.fixed.find(x => x.id === i.dataset.fx), v = parseNum(i.value); if (f && v !== +f.amount) { f.prevAmount = +f.amount; f.changedAt = ymd(today()); f.amount = v; } });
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
    $('#file', sh).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const o = JSON.parse(await f.text()); if (o.ramoney === 'enc1') { closeSheet(); location.hash = 'copia'; toast('Es una copia cifrada: elígela aquí y pon tu contraseña'); } else importObj(o); } catch (er) { toast('No se pudo leer el archivo'); } };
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
  if (route() === 'cobro' || route() === 'cierre') { const a = route(); history.replaceState(null, '', '#revision'); render(); if (S.settings.ready) a === 'cobro' ? startCycleSheet() : closeSheetCycle(pendingCloses()[0] || curKey()); return; }
  window.scrollTo(0, 0); render();
});

function mergeObj(o) {
  if (!o || typeof o !== 'object') throw 0;
  S.debts ||= []; S.monthPlan ||= {};
  for (const d of o.debts || []) { const i = S.debts.findIndex(x => x.id === d.id); if (i >= 0) S.debts[i] = {...S.debts[i], ...d, paid:S.debts[i].paid, schedule:d.schedule.map(x => ({...x, paid:S.debts[i].schedule?.find(y => y.key === x.key)?.paid || false}))}; else S.debts.push({paid:0, ...d}); }
  for (const ac of o.accounts || []) { const i = S.accounts.findIndex(x => x.id === ac.id); if (i >= 0) S.accounts[i] = {...S.accounts[i], ...ac}; else S.accounts.push(ac); }
  for (const [fid, acc] of Object.entries(o.fundAccounts || {})) { const f = fund(fid); if (f && S.accounts.some(x => x.id === acc)) f.account = acc; }
  for (const [k, v] of Object.entries(o.monthPlan || {})) S.monthPlan[k] = {funds:{...(S.monthPlan[k]?.funds || {}), ...(v.funds || {})}, budgets:{...(S.monthPlan[k]?.budgets || {}), ...(v.budgets || {})}};
  save(); toast('Plan actualizado');
}
function debtsCard() {
  const ds = S.debts || []; if (!ds.length) return `<button class="btn ghost" data-act="editDebt" data-arg="">Añadir una deuda</button>`;
  return `<div class="card" style="display:grid;gap:12px"><div class="row between"><div class="b">Deudas</div><button class="btn ghost sm" data-act="editDebt" data-arg="">Añadir</button></div>
  ${ds.map(d => { const left = debtLeft(d), nx = (d.schedule || []).find(x => !x.paid); return `<button class="item" style="width:100%;text-align:left;padding:0" data-act="editDebt" data-arg="${d.id}"><div class="grow"><div class="row between"><span class="b">${esc(d.name)}</span><span class="num b">${left > 0 ? 'Quedan ' + money(left, d.cur) : '¡Pagada!'}</span></div>
    <div class="mini-bar" style="margin:8px 0 6px"><i style="width:${clamp((+d.paid || 0) / (+d.total || 1) * 100, 0, 100)}%;background:var(--good)"></i></div>
    <div class="xs mute">${money(+d.paid || 0, d.cur)} pagados de ${money(+d.total || 0, d.cur)}${nx ? (nx.reserved ? ` · <b style="color:var(--ink)">${money(+nx.amount, d.cur)} apartados en ${esc(accName(d.account || 'monzo'))}</b>, pendientes de enviar` : ` · Próximo: ${money(+nx.amount, d.cur)} en ${keyLabel(nx.key)} (≈ ${money(toGBP(+nx.amount, d.cur))})`) : ''}</div></div></button>`; }).join('')}
  <p class="xs mute">Cada pago se descuenta solo al repartir la nómina de ese mes, como un gasto fijo más.</p></div>`;
}
function monthPlanCard() {
  const ks = Object.keys(S.monthPlan || {}).filter(k => k >= planKey()).sort(); if (!ks.length) return '';
  const nm = id => fund(id)?.name || budget(id)?.name || id;
  return `<div class="card" style="display:grid;gap:8px"><div class="b">Meses con plan especial</div>
  ${ks.map(k => { const m = S.monthPlan[k], it = [...Object.entries(m.funds || {}).map(([id, v]) => `${esc(nm(id))} ${money(+v, fund(id)?.cur)} (normal ${money(+fund(id)?.alloc || 0, fund(id)?.cur)})`), ...Object.entries(m.budgets || {}).map(([id, v]) => `${esc(nm(id))} ${money(+v)} (normal ${money(+budget(id)?.est || 0)})`)]; return `<div class="row between small" style="align-items:flex-start;gap:10px"><span class="b" style="white-space:nowrap">${keyLabel(k)}</span><span class="mute" style="text-align:right">${it.join(' · ')}</span><button class="btn ghost sm" data-act="delMonthPlan" data-arg="${k}" aria-label="Quitar">✕</button></div>`; }).join('')}
  <p class="xs mute">Lo que no se reparte (o falta) se ajusta en ${esc(fund(S.settings.extraTo)?.name || 'Ahorro')}. Ese mes vuelve solo a lo normal al siguiente.</p></div>`;
}
function debtSheet(id) {
  const d0 = (S.debts || []).find(x => x.id === id), isNew = !d0;
  const d = d0 ? JSON.parse(JSON.stringify(d0)) : {id:'d' + uid(), name:'', cur:'EUR', total:0, paid:0, schedule:[{key:planKey(), amount:0}]};
  const rows = () => d.schedule.map((x, i) => `<div class="row" style="gap:8px"><select class="inp" data-sk="${i}">${Array.from({length:24}, (_, j) => addKey(planKey(), j - 2)).map(k => `<option value="${k}" ${k === x.key ? 'selected' : ''}>${keyLabel(k)}</option>`).join('')}</select><input class="inp num" style="width:110px" inputmode="decimal" data-sa="${i}" value="${esc(x.amount)}"><span class="xs ${x.paid ? 'pos' : 'mute'}" style="width:62px">${x.paid ? 'Pagado' : x.reserved ? 'Apartado' : ''}</span></div>`).join('');
  openSheet(`<h2>${isNew ? 'Nueva deuda' : esc(d.name)}</h2>
    <div class="grid2"><label class="f">Con quién<input class="inp" id="dn" value="${esc(d.name)}" placeholder="Mamá"></label><label class="f">Moneda<select class="inp" id="dc"><option value="EUR" ${d.cur === 'EUR' ? 'selected' : ''}>€</option><option value="GBP" ${d.cur === 'GBP' ? 'selected' : ''}>£</option></select></label></div>
    <div class="grid2"><label class="f">Total<input class="inp num" id="dt" inputmode="decimal" value="${esc(d.total)}"></label><label class="f">Ya pagado<input class="inp num" id="dp" inputmode="decimal" value="${esc(d.paid)}"></label></div>
    <div class="small b mute">Pagos previstos (por ciclo de nómina)</div><div id="srows" style="display:grid;gap:8px">${rows()}</div>
    <button class="btn ghost sm" id="addr">Añadir pago</button>
    <button class="btn" id="sv">Guardar</button>
    ${isNew ? '' : '<button class="btn ghost" id="pay">Marcar el próximo pago como hecho</button><button class="btn danger" id="dl">Eliminar deuda</button>'}`, sh => {
    const read = () => { d.name = $('#dn', sh).value.trim(); d.cur = $('#dc', sh).value; d.total = parseNum($('#dt', sh).value); d.paid = parseNum($('#dp', sh).value); $$('[data-sk]', sh).forEach(e => d.schedule[+e.dataset.sk].key = e.value); $$('[data-sa]', sh).forEach(e => d.schedule[+e.dataset.sa].amount = parseNum(e.value)); };
    $('#addr', sh).onclick = () => { read(); const last = d.schedule[d.schedule.length - 1]; d.schedule.push({key:last ? addKey(last.key, 1) : planKey(), amount:0}); $('#srows', sh).innerHTML = rows(); };
    $('#sv', sh).onclick = () => { read(); if (!d.name) { toast('Ponle un nombre'); return; } d.schedule = d.schedule.filter(x => +x.amount > 0).sort((a, b) => a.key < b.key ? -1 : 1); S.debts ||= []; if (isNew) S.debts.push(d); else Object.assign(d0, d); save(); closeSheet(); render(); toast('Deuda guardada'); };
    const pay = $('#pay', sh); if (pay) pay.onclick = () => { const nx = payDebt(d0); if (!nx) { toast('No quedan pagos pendientes'); return; } closeSheet(); render(); toast(`Apuntado: ${money(+nx.amount, d0.cur)} a ${d0.name}`); };
    const dl = $('#dl', sh); if (dl) dl.onclick = () => confirmSheet('¿Eliminar esta deuda?', 'Se quitarán sus pagos previstos del plan.', 'Eliminar', () => { S.debts = S.debts.filter(x => x !== d0); save(); render(); }, true);
  });
}
function checkPlanLink() {
  const h = location.hash;
  if (h.startsWith('#add=')) { history.replaceState(null, '', location.pathname + '#fondos'); try { mergeObj(JSON.parse(b64urlDecode(h.slice(5)))); } catch (e) { toast('El enlace no es válido'); } render(); return true; }
  if (!h.startsWith('#plan=')) return false;
  history.replaceState(null, '', location.pathname + '#inicio');
  try { const obj = JSON.parse(b64urlDecode(h.slice(6))); render(); importObj(obj, true); }
  catch (e) { render(); toast('El enlace del plan no es válido'); }
  return true;
}

/* ---------- Extras: almacén de fotos (IndexedDB) ---------- */
const IDB = (() => {
  let dbp;
  const db = () => dbp ||= new Promise((res, rej) => { const r = indexedDB.open('ramoney', 1); r.onupgradeneeded = () => r.result.createObjectStore('img'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const run = async (mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction('img', mode), rq = fn(t.objectStore('img')); t.oncomplete = () => res(rq?.result); t.onerror = () => rej(t.error); }); };
  return {
    get: k => run('readonly', s => s.get(k)).catch(() => null),
    put: (k, v) => run('readwrite', s => s.put(v, k)).catch(() => null),
    del: k => run('readwrite', s => s.delete(k)).catch(() => null),
    all: async () => { try { const keys = await run('readonly', s => s.getAllKeys()); const vals = await run('readonly', s => s.getAll()); return Object.fromEntries(keys.map((k, i) => [k, vals[i]])); } catch (e) { return {}; } },
  };
})();
const loaded = {};
function loadScript(src) { return loaded[src] ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => { delete loaded[src]; rej(new Error('script')); }; document.head.appendChild(s); }); }
async function compress(file, max = 1500, q = .72) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', q);
}
function fillImgs(root = document) { $$('img[data-img]', root).forEach(async im => { const v = await IDB.get(im.dataset.img); if (v) im.src = v; }); }

/* ---------- Tickets y garantías ---------- */
const STORES = [
  [/tesco/i, 'Tesco', 'food', 30, 0], [/sainsbury/i, "Sainsbury's", 'food', 30, 0], [/asda/i, 'Asda', 'food', 30, 0], [/lidl/i, 'Lidl', 'food', 30, 0], [/aldi/i, 'Aldi', 'food', 30, 0],
  [/co-?op/i, 'Co-op', 'food', 30, 0], [/waitrose/i, 'Waitrose', 'food', 30, 0], [/morrisons/i, 'Morrisons', 'food', 30, 0], [/m\s?&\s?s|marks\s*(and|&)\s*spencer/i, 'M&S', 'food', 35, 0],
  [/boots/i, 'Boots', 'buffer', 35, 0], [/primark/i, 'Primark', 'buffer', 28, 0], [/argos/i, 'Argos', 'buffer', 30, 12], [/currys/i, 'Currys', 'buffer', 21, 12], [/john\s*lewis/i, 'John Lewis', 'buffer', 35, 24],
  [/amazon/i, 'Amazon', 'buffer', 30, 12], [/zara/i, 'Zara', 'buffer', 30, 0], [/h\s?&\s?m/i, 'H&M', 'buffer', 30, 0], [/ikea/i, 'IKEA', 'buffer', 365, 0], [/uniqlo/i, 'Uniqlo', 'buffer', 30, 0],
  [/apple/i, 'Apple', 'buffer', 14, 12], [/decathlon/i, 'Decathlon', 'buffer', 365, 24], [/tk\s?maxx/i, 'TK Maxx', 'buffer', 28, 0],
  [/pret|costa|starbucks|caff[eè] nero|nando|wagamama|pizza|burger|pub\b|bar\b|restaurant|kitchen|grill/i, null, 'leisure', 0, 0],
  [/tfl|trainline|uber|bolt|national rail|gwr|avanti/i, null, 'transport', 0, 0],
];
const MONTHS_EN = {jan:0, feb:1, mar:2, apr:3, may:4, jun:5, jul:6, aug:7, sep:8, oct:9, nov:10, dec:11, ene:0, abr:3, ago:7, dic:11};
function parseReceipt(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const out = {store:'', amount:0, date:ymd(today()), cat:'buffer', ret:30, war:0};
  const st = STORES.find(s => s[0].test(text));
  if (st) { out.store = st[1] || ''; out.cat = st[2]; out.ret = st[3]; out.war = st[4]; }
  if (!out.store) out.store = (lines.find(l => (l.match(/[a-z]/gi) || []).length >= 3 && !/receipt|welcome|vat|tel|www|http/i.test(l)) || '').slice(0, 40);
  const nums = l => (l.match(/\d{1,4}[.,]\d{2}(?!\d)/g) || []).map(x => parseFloat(x.replace(',', '.')));
  const totalLine = lines.find(l => /(^|\s)(total|balance\s*due|amount\s*due|to\s*pay|grand\s*total|importe|total\s*a\s*pagar)/i.test(l) && !/sub\s*-?total|vat|points|saving|items?/i.test(l) && nums(l).length);
  const all = lines.flatMap(nums).filter(v => v < 5000);
  out.amount = totalLine ? Math.max(...nums(totalLine)) : (all.length ? Math.max(...all) : 0);
  let m = text.match(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\b/);
  if (m) { let [, d, mo, y] = m.map(Number); if (y < 100) y += 2000; if (mo > 12) [d, mo] = [mo, d]; const dt = new Date(y, mo - 1, d); if (!isNaN(dt) && dt <= addDays(today(), 1) && y > 2000) out.date = ymd(dt); }
  else if ((m = text.match(/\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|ene|abr|ago|dic)[a-z]*\.?\s*(\d{2,4})\b/i))) { let y = +m[3]; if (y < 100) y += 2000; out.date = ymd(new Date(y, MONTHS_EN[m[2].toLowerCase()], +m[1])); }
  if (!budget(out.cat)) out.cat = S.budgets[0]?.id;
  return out;
}
async function ocr(dataURL, onProg) {
  await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
  const r = await window.Tesseract.recognize(dataURL, 'eng', {logger: m => { if (m.status === 'recognizing text') onProg?.(m.progress); }});
  return r.data.text || '';
}
const addMonths = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
const retDate = r => r.ret > 0 ? addDays(parseYMD(r.date), +r.ret) : null;
const warDate = r => r.war > 0 ? addMonths(parseYMD(r.date), +r.war) : null;
function gcalURL(title, d, details) { const a = icsDate(d); const b = icsDate(addDays(d, 1)); return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${a}/${b}&details=${encodeURIComponent(details || '')}`; }

function receiptSheet(id) {
  const old = S.receipts.find(r => r.id === id);
  const r = old ? {...old} : {id:uid(), store:'', amount:'', cur:'GBP', date:ymd(today()), cat:'buffer', fund:null, ret:30, war:0, notes:'', txId:null, hasImg:false};
  let img = null;
  openSheet(`<h2>${old ? 'Ticket' : 'Nuevo ticket'}</h2>
    <label class="btn ghost" style="position:relative;overflow:hidden">${icon('cam')} ${old?.hasImg ? 'Cambiar foto' : 'Hacer foto o elegir imagen'}<input type="file" accept="image/*" capture="environment" id="ph" style="position:absolute;inset:0;opacity:0"></label>
    <img id="prev" ${old?.hasImg ? `data-img="${r.id}"` : 'hidden'} alt="" style="width:100%;max-height:260px;object-fit:contain;border-radius:16px;background:var(--card2)">
    <div id="ocrSt" class="small mute" hidden></div>
    <label class="f">Tienda<input class="inp" id="rs" value="${esc(r.store)}"></label>
    <div class="grid2"><label class="f">Importe (£)<input class="inp num" id="ra" inputmode="decimal" value="${esc(r.amount)}"></label><label class="f">Fecha<input class="inp" type="date" id="rd" value="${esc(r.date)}"></label></div>
    <label class="f">Categoría<select class="inp" id="rc">${S.budgets.map(b => `<option value="b:${b.id}" ${!r.fund && r.cat === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}${S.funds.map(f => `<option value="f:${f.id}" ${r.fund === f.id ? 'selected' : ''}>Fondo: ${esc(f.name)}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f">Días para devolver<input class="inp num" id="rr" inputmode="numeric" value="${esc(r.ret)}"></label><label class="f">Garantía (meses)<input class="inp num" id="rw" inputmode="numeric" value="${esc(r.war)}"></label></div>
    <label class="f">Notas<input class="inp" id="rn" value="${esc(r.notes)}" placeholder="Qué compraste, nº de pedido…"></label>
    ${old ? '' : '<label class="row small b"><input type="checkbox" id="mk" checked style="width:20px;height:20px;accent-color:var(--brand)"> Apuntarlo también como gasto</label>'}
    <button class="btn" id="sv">${old ? 'Guardar' : 'Guardar ticket'}</button>
    ${old ? `<div class="btns">${retDate(old) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${gcalURL('Último día para devolver: ' + old.store, addDays(retDate(old), -2), old.notes)}">Aviso devolución</a>` : ''}${warDate(old) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${gcalURL('Fin de garantía: ' + old.store, addDays(warDate(old), -14), old.notes)}">Aviso garantía</a>` : ''}</div><button class="btn danger" id="dl">Eliminar ticket</button>` : ''}
    <p class="xs mute">La foto se lee en tu móvil, sin enviarla a ningún servidor. En Reino Unido tienes 30 días para devolver un producto defectuoso aunque la tienda diga otra cosa.</p>`, sh => {
    fillImgs(sh);
    $('#ph', sh).onchange = async e => {
      const f = e.target.files[0]; if (!f) return;
      img = await compress(f); const pv = $('#prev', sh); pv.src = img; pv.hidden = false;
      const stEl = $('#ocrSt', sh); stEl.hidden = false; stEl.textContent = 'Leyendo el ticket…';
      try {
        const txt = await ocr(img, p => stEl.textContent = `Leyendo el ticket… ${Math.round(p * 100)} %`);
        const p = parseReceipt(txt);
        if (p.store) $('#rs', sh).value = p.store;
        if (p.amount) $('#ra', sh).value = String(p.amount).replace('.', ',');
        $('#rd', sh).value = p.date; $('#rr', sh).value = p.ret; $('#rw', sh).value = p.war; $('#rc', sh).value = 'b:' + p.cat;
        stEl.textContent = p.amount ? 'Listo. Revisa que los datos sean correctos.' : 'No he encontrado el total: escríbelo tú.';
      } catch (er) { stEl.textContent = 'No se pudo leer el ticket (¿sin conexión?). Rellena los datos a mano.'; }
    };
    $('#sv', sh).onclick = async () => {
      const amount = parseNum($('#ra', sh).value), [k, cid] = $('#rc', sh).value.split(':');
      Object.assign(r, {store:$('#rs', sh).value.trim() || 'Ticket', amount, date:$('#rd', sh).value || ymd(today()), cat:k === 'b' ? cid : null, fund:k === 'f' ? cid : null, ret:parseInt($('#rr', sh).value) || 0, war:parseInt($('#rw', sh).value) || 0, notes:$('#rn', sh).value.trim()});
      if (img) { await IDB.put(r.id, img); r.hasImg = true; }
      if (!old && $('#mk', sh)?.checked && amount) {
        const t = {id:uid(), date:r.date, ts:Date.now(), amount, cur:'GBP', cat:r.cat, fund:r.fund, desc:r.store, receipt:r.id};
        applyFundEffect(t); S.tx.push(t); r.txId = t.id;
      }
      if (old) Object.assign(old, r); else S.receipts.push(r);
      save(); closeSheet(); render(); toast(old ? 'Ticket guardado' : (r.txId ? 'Ticket guardado y gasto apuntado' : 'Ticket guardado'));
    };
    if (old) $('#dl', sh).onclick = () => confirmSheet('¿Eliminar este ticket?', 'El gasto que creó se mantiene.', 'Eliminar', () => { S.receipts = S.receipts.filter(x => x.id !== old.id); IDB.del(old.id); save(); render(); }, true);
  });
}
V.tickets = () => {
  const t = today();
  const list = S.receipts.slice().sort((a, b) => a.date < b.date ? 1 : -1);
  const dl = [];
  list.forEach(r => { const a = retDate(r), w = warDate(r); if (a && a >= t && dayDiff(t, a) <= 21) dl.push({r, d:a, k:'Devolución'}); if (w && w >= t && dayDiff(t, w) <= 60) dl.push({r, d:w, k:'Garantía'}); });
  dl.sort((a, b) => a.d - b.d);
  const active = list.filter(r => (warDate(r) && warDate(r) >= t)).length;
  return `<section class="view">
  <div><h1 class="page-title">Tickets y garantías</h1><p class="page-sub">Haz una foto: se apunta el gasto y te avisamos antes de que acaben los plazos.</p></div>
  <button class="btn" data-act="newReceipt">${icon('cam')} Escanear ticket</button>
  <div class="kpis"><div class="kpi"><span>Tickets</span><b class="num">${list.length}</b></div><div class="kpi"><span>Garantías activas</span><b class="num">${active}</b></div><div class="kpi"><span>Vencen pronto</span><b class="num">${dl.length}</b></div></div>
  ${dl.length ? `<div class="sec-title"><h2>Plazos que vencen pronto</h2></div><div class="card list" style="padding-block:4px">${dl.map(x => { const n = dayDiff(t, x.d); return `<button class="item" data-act="editReceipt" data-arg="${x.r.id}"><span class="swatch" style="background:${n <= 3 ? 'var(--bad)' : 'var(--warn)'}">${icon('cal')}</span><div class="grow"><div class="t">${esc(x.k)} · ${esc(x.r.store)}</div><div class="s">Hasta el ${fmtDay(x.d)} ${x.d.getFullYear()}${x.r.notes ? ' · ' + esc(x.r.notes) : ''}</div></div><div class="v ${n <= 3 ? 'neg' : ''}">${n === 0 ? 'hoy' : n + ' d'}</div></button>`; }).join('')}</div>` : ''}
  <div class="sec-title"><h2>Todos los tickets</h2></div>
  ${list.length ? `<div class="card list" style="padding-block:4px">${list.map(r => `<button class="item" data-act="editReceipt" data-arg="${r.id}">${r.hasImg ? `<img data-img="${r.id}" alt="" style="width:42px;height:42px;border-radius:12px;object-fit:cover;background:var(--card2);flex:none">` : `<span class="swatch" style="background:var(--card2);color:var(--ink)">${icon('receipt')}</span>`}<div class="grow"><div class="t">${esc(r.store)}</div><div class="s">${fmtDay(parseYMD(r.date))}${warDate(r) ? ' · garantía hasta ' + fmtDay(warDate(r)) + ' ' + warDate(r).getFullYear() : ''}</div></div><div class="v num">${money(r.amount, r.cur, true)}</div></button>`).join('')}</div>` : '<div class="card empty">Aún no tienes tickets. Guarda los de compras grandes, ropa y electrónica.</div>'}
</section>`;
};

/* ---------- Modelo de gasto (aprende semana a semana) ---------- */
const SEASON = {leisure:{11:1.35, 6:1.1, 7:1.1}, buffer:{11:1.5, 10:1.15}, food:{11:1.15}, transport:{11:1.1}};
function seasonal(bid, month) {
  const prior = (SEASON[bid] || {})[month] || 1;
  const w = weeklySeries(bid); if (!w || w.tot.length < 40) return prior;
  const by = {}; w.tot.forEach((v, i) => { const m = addDays(w.w0, i * 7).getMonth(); (by[m] ||= []).push(v); });
  const mean = sum(w.tot) / w.tot.length; if (!by[month] || by[month].length < 3 || mean <= 0) return prior;
  const learned = sum(by[month]) / by[month].length / mean;
  return .5 * prior + .5 * clamp(learned, .5, 2);
}
function weeklySeries(bid) {
  const txs = S.tx.filter(t => t.cat === bid); if (!txs.length) return null;
  const first = txs.reduce((m, t) => t.date < m ? t.date : m, txs[0].date);
  const w0 = parseYMD(weekKey(parseYMD(first))), n = Math.round(dayDiff(w0, parseYMD(weekKey(today()))) / 7);
  const tot = Array(Math.max(0, n)).fill(0);
  txs.forEach(t => { const i = Math.floor(dayDiff(w0, parseYMD(t.date)) / 7); if (i >= 0 && i < n) tot[i] += toGBP(t.amount, t.cur); });
  return {w0, tot};
}
function weeklyModel(bid) {
  const w = weeklySeries(bid); if (!w) return {weeks:0};
  const n = w.tot.length; if (n < 3) return {weeks:n};
  const ds = w.tot.map((v, i) => v / (SEASON[bid]?.[addDays(w.w0, i * 7).getMonth()] || 1));
  let lvl = ds[0]; ds.forEach(v => lvl = .3 * v + .7 * lvl);
  const mean = sum(ds) / n, sd = Math.sqrt(ds.reduce((x, v) => x + (v - mean) ** 2, 0) / (n - 1));
  return {weeks:n, level:lvl, sd:Math.max(sd, lvl * .12)};
}
function predictCycle(key, b) {
  const m = weeklyModel(b.id), spent = spentIn(key, b.id);
  if (!m.level && m.level !== 0) return {learning:true, weeks:m.weeks};
  const [a, e] = cycleRange(key), from = today() > a ? today() : a;
  const wl = Math.max(0, dayDiff(from, e) + 1) / 7, sf = seasonal(b.id, from.getMonth());
  const mu = m.level * sf * wl, s = m.sd * sf * Math.sqrt(wl);
  return {lo:spent + Math.max(0, mu - 1.28 * s), mid:spent + mu, hi:spent + mu + 1.28 * s, weeks:m.weeks};
}
function predHTML(key, b) {
  if (key !== curKey()) return '';
  const p = predictCycle(key, b);
  if (p.learning) return `<div class="xs mute">Aprendiendo tu gasto: ${p.weeks}/3 semanas</div>`;
  const over = p.hi > b.est * 1.05, under = p.hi < b.est * .9;
  return `<div class="xs ${over ? 'neg' : under ? 'pos' : 'mute'} b">Probable al cierre: ${money(p.lo)} – ${money(p.hi)}</div>`;
}

/* ---------- Detector de gastos raros y subidas ---------- */
function isUnusual(t) {
  if (t.adj || t.amount <= 30) return false;
  const h = S.tx.filter(x => x.id !== t.id && x.cat === t.cat && !x.adj && x.amount > 0).map(x => toGBP(x.amount, x.cur));
  if (h.length < 6) return false;
  const s = h.slice().sort((a, b) => a - b), med = s[Math.floor(s.length / 2)], mean = sum(h) / h.length, sd = Math.sqrt(h.reduce((x, v) => x + (v - mean) ** 2, 0) / h.length);
  const v = toGBP(t.amount, t.cur);
  return v > 3 * med && v > mean + 2.5 * sd;
}
function isDuplicate(t) {
  return S.tx.some(x => x.id !== t.id && !x.adj && x.amount === t.amount && (x.desc || '') === (t.desc || '') && Math.abs(dayDiff(parseYMD(x.date), parseYMD(t.date))) <= 1);
}
function extraInsights(L) {
  const t = today();
  // Subidas de precio de gastos fijos
  for (const f of S.fixed) if (f.prevAmount != null && f.changedAt && dayDiff(parseYMD(f.changedAt), t) <= 45 && f.amount !== f.prevAmount) {
    const d = (f.amount - f.prevAmount); L.push({tone:d > 0 ? 'warn' : 'good', icon:'sub', title:`${f.name} ${d > 0 ? 'ha subido' : 'ha bajado'} de precio`, body:`Pasa de ${money(f.prevAmount, f.cur, true)} a ${money(f.amount, f.cur, true)}: ${d > 0 ? '+' : '−'}${money(Math.abs(toGBP(d, f.cur)) * 12)} al año.${d > 0 && f.kind === 'sub' ? ' Buen momento para pensar si la sigues usando.' : ''}`});
  }
  // Gastos raros de los últimos 7 días
  for (const x of S.tx) if (!x.ack && dayDiff(parseYMD(x.date), t) <= 7 && (isUnusual(x) || isDuplicate(x))) {
    const dup = isDuplicate(x);
    L.push({tone:'warn', icon:'alert', title:dup ? `¿Gasto duplicado? ${x.desc || ''}` : `Gasto inusual en ${budget(x.cat)?.name || 'un fondo'}`, body:dup ? `Hay dos gastos de ${money(x.amount, x.cur, true)} iguales en días seguidos. Si es un error, bórralo.` : `${money(x.amount, x.cur, true)} ${x.desc ? 'en ' + x.desc : ''} es mucho más de lo normal en esta categoría.`, act:'editTx', arg:x.id, actLabel:'Revisar'});
  }
  // Plazos de devolución
  for (const r of S.receipts) { const a = retDate(r); if (a && a >= t && dayDiff(t, a) <= 3) L.push({tone:'warn', icon:'receipt', title:`Último${dayDiff(t, a) === 0 ? ' día hoy' : 's días'} para devolver: ${r.store}`, body:`Hasta el ${fmtDay(a)}. ${r.notes || ''}`, act:'editReceipt', arg:r.id, actLabel:'Ver ticket'}); }
  // Predicción por encima del presupuesto
  if (!preStart()) for (const b of S.budgets) { const p = predictCycle(curKey(), b); if (!p.learning && p.lo > b.est * 1.05 && b.est > 0) L.push({tone:'warn', icon:'bulb', title:`${b.name}: probablemente te pases`, body:`Con tu ritmo de las últimas semanas acabarás el mes entre ${money(p.lo)} y ${money(p.hi)}, por encima de tus ${money(b.est)}.`}); }
  // Copia de seguridad
  const lb = S.settings.lastBackup;
  if (S.tx.length > 10 && (!lb || dayDiff(parseYMD(lb), t) > 30)) L.push({tone:'info', icon:'save', title:'Haz una copia de seguridad', body:lb ? `La última fue el ${fmtDay(parseYMD(lb))}.` : 'Aún no has guardado ninguna. Tus datos solo están en este móvil.', go:'copia', actLabel:'Hacer copia'});
  // Viajes próximos sin comprar
  for (const tr of (S.trips || [])) { if (tr.paid) continue; const d = dayDiff(t, parseYMD(tr.date)); if (d >= 14 && d <= 42) { L.push({tone:'info', icon:'travel', title:`Buen momento para comprar: ${tr.name}`, body:`Sales el ${fmtDay(parseYMD(tr.date))}. Entre 3 y 6 semanas antes suele estar el mejor precio en vuelos cortos.`, go:'viajes', actLabel:'Ver viaje'}); break; } }
}

/* ---------- Simulador ¿y si…? ---------- */
const esAnnualNet = G => G - 12 * ES.ss * Math.min(G / 12, ES.ssMax) - G * esTipo(G, S.settings.kids, S.settings.kids3) / 100;
const bonusKeep = () => ESP() ? (() => { const G = +S.settings.grossAnnual || 0; return G > 0 ? Math.max(.4, Math.min(.85, (esAnnualNet(G + 3000) - esAnnualNet(G)) / 3000)) : .75; })() : !NEWU() || (+S.settings.grossAnnual || 0) > TAX.basic + TAX.pa ? .53 : .72;
const SIM = {rent:null, gross:null, bonus:0, bonusKey:'', leisureW:null, plan:'A', H:24};
function simForecast(ov) {
  const keep = S; S = JSON.parse(JSON.stringify(keep));
  try {
    if (ov) {
      const rent = S.fixed.find(f => f.kind === 'home' && f.active); if (rent && ov.rent != null) rent.amount = ov.rent;
      if (ov.gross != null) S.settings.grossAnnual = ov.gross;
      const lei = S.budgets.find(b => b.id === 'leisure'); if (lei && ov.leisureW != null) lei.est = ov.leisureW * 52 / 12;
      if (ov.plan === 'B') { S.funds.forEach(f => { if (S.planB[f.id] != null) f.alloc = S.planB[f.id]; }); S.settings.autoB = false; }
      if (ov.bonus > 0 && ov.bonusKey) { const c = (S.cycles[ov.bonusKey] ||= {income:null}); c.income = (c.income ?? payslip(ov.bonusKey).net) + ov.bonus * bonusKeep(); }
    }
    return forecast(ov?.H || SIM.H);
  } finally { S = keep; }
}
V.simulador = () => {
  const rent = S.fixed.find(f => f.kind === 'home' && f.active), lei = budget('leisure');
  if (SIM.rent == null) SIM.rent = rent ? +rent.amount : 0;
  if (SIM.gross == null) SIM.gross = +S.settings.grossAnnual || 0;
  if (SIM.leisureW == null) SIM.leisureW = lei ? Math.round(lei.est * 12 / 52) : 0;
  if (!SIM.bonusKey) SIM.bonusKey = addKey(planKey(), 3);
  const base = simForecast(null), sc = simForecast(SIM), H = SIM.H;
  const d = sc.total[H - 1] - base.total[H - 1];
  const opts = Array.from({length: H}, (_, i) => addKey(planKey(), i));
  return `<section class="view">
  <div><h1 class="page-title">Simulador</h1><p class="page-sub">Cambia lo que quieras y mira qué pasa con tus fondos. No se guarda nada.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div class="b">Resultado en ${H} meses</div><div class="seg" style="width:150px">${[12, 24, 36].map(h => `<button class="${h === H ? 'on' : ''}" data-act="simH" data-arg="${h}">${h}m</button>`).join('')}</div></div>
    <div class="kpis"><div class="kpi"><span>Plan actual</span><b class="num">${money(base.total[H - 1])}</b></div><div class="kpi"><span>Con cambios</span><b class="num">${money(sc.total[H - 1])}</b></div><div class="kpi"><span>Diferencia</span><b class="num ${d >= 0 ? 'pos' : 'neg'}">${d >= 0 ? '+' : ''}${money(d)}</b></div></div>
    <div class="chart" id="simChart"></div>
    <div class="legend"><span><i class="dot" style="background:var(--mute)"></i>Plan actual</span><span><i class="dot" style="background:#6D5BFF"></i>Con cambios</span></div>
    <div class="small mute">Colchón completo: ${base.efMonth ? keyLabel(base.efMonth) : 'más tarde'} → <b style="color:var(--ink)">${sc.efMonth ? keyLabel(sc.efMonth) : 'más tarde'}</b></div>
  </div>
  <div class="card" style="display:grid;gap:14px">
    <label class="f">Alquiler al mes: <b style="color:var(--ink)">${money(SIM.rent, 'GBP', true)}</b><input type="range" min="${NEWU() ? 0 : 500}" max="${NEWU() ? Math.max(1600, Math.ceil(SIM.rent * 2 / 100) * 100) : 1600}" step="5" value="${SIM.rent}" data-sim="rent"></label>
    ${NEWU() && S.settings.payMode === 'net' ? '' : `<label class="f">Sueldo bruto anual: <b style="color:var(--ink)">${money(SIM.gross)}</b><input type="range" min="${NEWU() ? Math.min(30000, Math.floor(SIM.gross / 2 / 1000) * 1000) : 30000}" max="${NEWU() ? Math.max(90000, Math.ceil(SIM.gross * 1.5 / 1000) * 1000) : 90000}" step="500" value="${SIM.gross}" data-sim="gross"></label>`}
    <label class="f">Ocio por semana: <b style="color:var(--ink)">${money(SIM.leisureW)}</b><input type="range" min="0" max="200" step="5" value="${SIM.leisureW}" data-sim="leisureW"></label>
    <div class="grid2"><label class="f">Bonus bruto (£)<input class="inp num" inputmode="decimal" value="${SIM.bonus || ''}" placeholder="5000" data-sim="bonus"></label><label class="f">Mes del bonus<select class="inp" data-sim="bonusKey">${opts.map(k => `<option value="${k}" ${k === SIM.bonusKey ? 'selected' : ''}>${keyLabel(k)}</option>`).join('')}</select></label></div>
    <div class="f" style="display:grid;gap:6px"><span>Reparto</span><div class="seg"><button class="${SIM.plan === 'A' ? 'on' : ''}" data-act="simPlan" data-arg="A">Plan actual</button><button class="${SIM.plan === 'B' ? 'on' : ''}" data-act="simPlan" data-arg="B">Plan B desde ya</button></div></div>
    <button class="btn ghost" data-act="simReset">Volver a mis datos</button>
    ${ESP() ? `<p class="xs mute">${L(`El bonus se calcula con lo que te quedaría tras IRPF y Seguridad Social: te llevas un ${Math.round(bonusKeep() * 100)} %.`, `The bonus is calculated with what you'd keep after IRPF and Social Security: you keep ${Math.round(bonusKeep() * 100)} %.`)}</p>` : !NEWU() ? '<p class="xs mute">El bonus se calcula con un 47 % de impuestos y NI, porque con tu sueldo cae en el tramo del 40 %.</p>' : `<p class="xs mute">${bonusKeep() < .6 ? L('El bonus se calcula con un 47 % de impuestos, NI y pensión, porque con tu sueldo cae en el tramo del 40 %.', 'The bonus is calculated with 47 % tax, NI and pension, because with your salary it falls in the 40 % band.') : L('El bonus se calcula con un 28 % de impuestos y NI (tramo básico del 20 %).', 'The bonus is calculated with 28 % tax and NI (20 % basic band).')}</p>`}
  </div>
</section>`;
};

/* ---------- Viajes ---------- */
const TRV = () => (S.travel ||= {from:'LON', to:'MAD', every:6, cost:120, nights:3});
const PLACE = () => TRV().place; // undefined = configuración original de Ramón
const placeName = () => PLACE() ?? 'España';
function tripCoverage() {
  const f = fund('viajes'); if (!f) return {};
  const trips = (S.trips || []).filter(t => !t.paid).sort((a, b) => a.date < b.date ? -1 : 1);
  let bal = +f.balance, last = planKey(); const res = {};
  const startKey = S.cycles[planKey()]?.dist ? addKey(planKey(), 1) : planKey();
  let k = startKey;
  for (const t of trips) { const tk = cycleKeyOf(parseYMD(t.date)); while (k <= tk) { bal += +f.alloc || 0; k = addKey(k, 1); } bal -= +t.cost || 0; res[t.id] = bal; }
  return res;
}
const skyURL = t => { const tr = TRV(), a = parseYMD(t.date), b = parseYMD(t.ret || t.date), f = d => `${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`; return tr.to ? `https://www.skyscanner.net/transport/flights/${tr.from.toLowerCase()}/${tr.to.toLowerCase()}/${f(a)}/${f(b)}/` : 'https://www.skyscanner.net/'; };
const gflURL = t => { const tr = TRV(); return `https://www.google.com/travel/flights?q=${encodeURIComponent(`Flights from ${tr.from} to ${tr.to || PLACE() || t.name} on ${t.date} through ${t.ret || t.date}`)}`; };
V.viajes = () => {
  const tr = TRV(), f = fund('viajes'), t0 = today();
  const trips = (S.trips || []).slice().sort((a, b) => a.date < b.date ? -1 : 1);
  const cov = tripCoverage();
  const up = trips.filter(t => parseYMD(t.date) >= t0), past = trips.filter(t => parseYMD(t.date) < t0).reverse().slice(0, 6);
  const paidReal = (S.trips || []).filter(t => t.paid && t.kind === 'es').map(t => +t.cost);
  const avg = paidReal.length ? sum(paidReal) / paidReal.length : null;
  const yearCost = sum(up.filter(t => dayDiff(t0, parseYMD(t.date)) <= 365).map(t => +t.cost));
  const advice = t => { const n = dayDiff(t0, parseYMD(t.date)); return t.paid ? ['good', 'Pagado'] : n > 56 ? ['info', 'Aún pronto'] : n >= 14 ? ['good', 'Compra ahora'] : ['bad', 'Compra ya']; };
  return `<section class="view">
  <div><h1 class="page-title">Viajes</h1><p class="page-sub">${PLACE() === undefined ? 'Tus vuelos a España y las vacaciones, pagados con tu fondo de Viajes.' : PLACE() ? L(`Tus vuelos a ${PLACE()} y tus vacaciones, pagados con tu fondo de Viajes.`, `Your flights to ${PLACE()} and your holidays, paid from your Travel fund.`) : L('Tus viajes y vacaciones, pagados con tu fondo de Viajes.', 'Your trips and holidays, paid from your Travel fund.')}</p></div>
  <div class="kpis"><div class="kpi"><span>Fondo Viajes</span><b class="num">${money(f?.balance || 0)}</b></div><div class="kpi"><span>Entra al mes</span><b class="num">${money(f?.alloc || 0)}</b></div><div class="kpi"><span>Próx. 12 meses</span><b class="num">${money(yearCost)}</b></div></div>
  <div class="btns"><button class="btn" data-act="editTrip" data-arg="">Añadir viaje</button>${PLACE() === undefined ? '<button class="btn ghost" data-act="genTrips">Planificar España</button>' : PLACE() && +tr.every > 0 ? `<button class="btn ghost" data-act="genTrips">${L(`Planificar ${esc(PLACE())}`, `Plan ${esc(PLACE())}`)}</button>` : ''}</div>
  ${up.length ? `<div class="card list" style="padding-block:4px">${up.map(t => { const a = advice(t), c = cov[t.id]; return `<button class="item" data-act="editTrip" data-arg="${t.id}"><span class="swatch" style="background:${t.kind === 'es' ? '#2F9BFF' : '#FF7A59'}">${icon('travel')}</span><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${fmtDay(parseYMD(t.date))}${t.ret ? ' – ' + fmtDay(parseYMD(t.ret)) : ''} · ${money(t.cost)}${!t.paid && c != null ? ` · <span class="${c >= 0 ? 'pos' : 'neg'}">${c >= 0 ? 'cubierto' : 'faltan ' + money(-c)}</span>` : ''}</div></div><span class="status ${a[0]}">${a[1]}</span></button>`; }).join('')}</div>` : (PLACE() === undefined ? '<div class="card empty">Pulsa "Planificar España" y te propongo un viaje cada ' + esc(tr.every) + ' semanas.</div>' : `<div class="card empty">${PLACE() && +tr.every > 0 ? L(`Pulsa «Planificar ${esc(PLACE())}» y te propongo un viaje cada ${esc(tr.every)} semanas.`, `Tap "Plan ${esc(PLACE())}" and I'll suggest a trip every ${esc(tr.every)} weeks.`) : L('Añade tus próximos viajes y te digo cuándo comprar los vuelos y si te llega con tu fondo.', 'Add your upcoming trips and I\'ll tell you when to buy the flights and whether your fund covers them.')}</div>`)}
  <div class="card" style="display:grid;gap:10px">
    <div class="b">Cuándo comprar</div>
    <p class="small mute">En vuelos cortos dentro de Europa, el precio suele ser más bajo entre 3 y 8 semanas antes de volar. Los martes y miércoles suelen ser los días más baratos para viajar, y los viernes y domingos los más caros. Cada viaje tiene botones para ver los precios de ese día en Skyscanner y en Google Flights.</p>
    ${avg ? (PLACE() === undefined ? `<p class="small">Tus vuelos a España te salen de media por <b>${money(avg)}</b>.</p>` : `<p class="small">${L(`Tus vuelos a ${esc(placeName() || 'casa')} te salen de media por <b>${money(avg)}</b>.`, `Your flights to ${esc(placeName() || 'home')} cost <b>${money(avg)}</b> on average.`)}</p>`) : ''}
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Preferencias</div>
    <div class="grid2"><label class="f">Desde (aeropuerto)<input class="inp" data-trv="from" value="${esc(tr.from)}" placeholder="LON, STN, LGW…"></label><label class="f">Hasta<input class="inp" data-trv="to" value="${esc(tr.to)}" placeholder="MAD, BCN, AGP…"></label></div>
    <div class="grid2"><label class="f">Cada (semanas)<input class="inp num" inputmode="numeric" data-trv="every" value="${esc(tr.every)}"></label><label class="f">Coste estimado (£)<input class="inp num" inputmode="decimal" data-trv="cost" value="${esc(tr.cost)}"></label></div>
  </div>
  ${past.length ? `<div class="sec-title"><h2>Anteriores</h2></div><div class="card list" style="padding-block:4px">${past.map(t => `<button class="item" data-act="editTrip" data-arg="${t.id}"><div class="grow"><div class="t">${esc(t.name)}</div><div class="s">${fmtDay(parseYMD(t.date))}</div></div><div class="v num">${money(t.cost)}</div></button>`).join('')}</div>` : ''}
</section>`;
};
function tripSheet(id) {
  const old = (S.trips || []).find(t => t.id === id), tr = TRV();
  const t = old ? {...old} : {id:uid(), name:PLACE() === undefined ? 'España' : PLACE() || L('Viaje', 'Trip'), kind:PLACE() === '' ? 'vac' : 'es', date:ymd(addDays(today(), 30)), ret:ymd(addDays(today(), 30 + tr.nights)), cost:tr.cost, paid:false};
  openSheet(`<h2>${old ? esc(old.name) : 'Nuevo viaje'}</h2>
    <label class="f">Nombre<input class="inp" id="tn" value="${esc(t.name)}"></label>
    <div class="seg">${PLACE() === '' ? '' : `<button data-k="es" class="${t.kind === 'es' ? 'on' : ''}">${PLACE() === undefined ? 'España' : esc(PLACE())}</button>`}<button data-k="vac" class="${t.kind === 'vac' ? 'on' : ''}">Vacaciones</button></div>
    <div class="grid2"><label class="f">Ida<input class="inp" type="date" id="td" value="${esc(t.date)}"></label><label class="f">Vuelta<input class="inp" type="date" id="tr" value="${esc(t.ret || '')}"></label></div>
    <label class="f">${t.paid ? 'Coste real (£)' : 'Coste estimado (£)'}<input class="inp num" id="tc" inputmode="decimal" value="${esc(t.cost)}"></label>
    ${old ? `<div class="btns"><a class="btn ghost" href="${skyURL(old)}" target="_blank" rel="noopener">Skyscanner</a><a class="btn ghost" href="${gflURL(old)}" target="_blank" rel="noopener">Google Flights</a></div>` : ''}
    ${old && !old.paid ? '<button class="btn" id="pay">Ya lo he comprado: descontar del fondo</button>' : ''}
    <button class="btn ${old && !old.paid ? 'ghost' : ''}" id="sv">Guardar</button>
    ${old ? '<button class="btn danger" id="dl">Eliminar viaje</button>' : ''}`, sh => {
    $$('[data-k]', sh).forEach(b => b.onclick = () => { t.kind = b.dataset.k; $$('[data-k]', sh).forEach(x => x.classList.toggle('on', x === b)); });
    const read = () => Object.assign(t, {name:$('#tn', sh).value.trim() || 'Viaje', date:$('#td', sh).value, ret:$('#tr', sh).value, cost:parseNum($('#tc', sh).value)});
    $('#sv', sh).onclick = () => { read(); if (old) Object.assign(old, t); else (S.trips ||= []).push(t); save(); closeSheet(); render(); };
    const pay = $('#pay', sh);
    if (pay) pay.onclick = () => { read(); t.paid = true; const x = {id:uid(), date:ymd(today()), ts:Date.now(), amount:t.cost, cur:'GBP', cat:null, fund:'viajes', desc:'Vuelos ' + t.name}; applyFundEffect(x); S.tx.push(x); t.txId = x.id; Object.assign(old, t); save(); closeSheet(); render(); toast(`−${money(t.cost)} del fondo Viajes`); };
    if (old) $('#dl', sh).onclick = () => { S.trips = S.trips.filter(x => x.id !== old.id); save(); closeSheet(); render(); };
  });
}
function genTrips() {
  const tr = TRV(); S.trips ||= [];
  const fut = S.trips.filter(t => t.kind === 'es' && parseYMD(t.date) >= today()).sort((a, b) => a.date < b.date ? -1 : 1);
  let d = fut.length ? addDays(parseYMD(fut[fut.length - 1].date), 7 * tr.every) : addDays(today(), 21);
  while (d.getDay() !== 4) d = addDays(d, 1); // jueves
  let n = 0;
  while (dayDiff(today(), d) <= 183) { S.trips.push({id:uid(), name:`${placeName()} · ${MESL[d.getMonth()]}`, kind:'es', date:ymd(d), ret:ymd(addDays(d, tr.nights || 3)), cost:+tr.cost || 120, paid:false}); n++; d = addDays(d, 7 * tr.every); }
  save(); render(); toast(n ? `${n} viajes planificados para los próximos 6 meses` : 'Ya tienes los próximos 6 meses planificados');
}

/* ---------- Copia cifrada ---------- */
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function deriveKey(pw, salt, use) { const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({name:'PBKDF2', salt, iterations:250000, hash:'SHA-256'}, base, {name:'AES-GCM', length:256}, false, [use]); }
async function encryptBackup(pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(pw, salt, 'encrypt');
  const data = new TextEncoder().encode(JSON.stringify({state:S, imgs:await IDB.all()}));
  const ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, data));
  return JSON.stringify({ramoney:'enc1', created:new Date().toISOString(), salt:b64e(salt), iv:b64e(iv), data:b64e(ct)});
}
async function decryptBackup(obj, pw) {
  const key = await deriveKey(pw, b64d(obj.salt), 'decrypt');
  const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv:b64d(obj.iv)}, key, b64d(obj.data));
  return JSON.parse(new TextDecoder().decode(pt));
}
async function restoreEncrypted(obj, pw) {
  const r = await decryptBackup(obj, pw);
  for (const [k, v] of Object.entries(r.imgs || {})) await IDB.put(k, v);
  importObj(r.state);
}
V.copia = () => `<section class="view">
  <div><h1 class="page-title">Copia cifrada</h1><p class="page-sub">Tus datos y las fotos de tus tickets, cifrados con una contraseña que solo sabes tú.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Guardar copia</div>
    <label class="f">Contraseña<input class="inp" type="password" id="bp1" autocomplete="new-password"></label>
    <label class="f">Repite la contraseña<input class="inp" type="password" id="bp2" autocomplete="new-password"></label>
    <button class="btn" data-act="doBackup">Guardar en Google Drive</button>
    <p class="xs mute">Se abrirá el menú de compartir de Android: elige <b>Drive</b>. Si no aparece, se descargará el archivo y puedes subirlo tú. Sin la contraseña nadie puede leerlo, ni siquiera tú: apúntala en un sitio seguro.</p>
    ${S.settings.lastBackup ? `<div class="status good">Última copia: ${fmtDay(parseYMD(S.settings.lastBackup))}</div>` : ''}
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Recuperar copia</div>
    <input type="file" id="bf" class="inp" style="padding-top:12px" accept=".ramoney,application/json,.json">
    <label class="f">Contraseña<input class="inp" type="password" id="bp3" autocomplete="current-password"></label>
    <button class="btn ghost" data-act="doRestore">Recuperar</button>
  </div>
</section>`;

/* ---------- Bolsa de práctica (dinero ficticio, precios reales) ---------- */
const PAPER = () => (S.paper ||= {cash:10000, startCash:10000, start:null, pos:{}, trades:[], hist:[], bench:null});
const QC = {};
async function quote(sym) {
  const k = S.settings.finnhub; if (!k) throw new Error('nokey');
  if (QC[sym] && Date.now() - QC[sym].at < 60e3) return QC[sym];
  const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(sym)}&token=${encodeURIComponent(k)}`);
  const j = await r.json();
  if (!j || !j.c) throw new Error('nosym');
  return (QC[sym] = {c:j.c, dp:j.dp, at:Date.now()});
}
const usdToGBP = v => v / rateUSD();
const rp = (n, dec) => `${(dec || Math.abs(n) < 100 ? NF2 : NF0).format(n)} RP`;
async function refreshPaper() {
  const p = PAPER(); if (!S.settings.finnhub) return;
  const syms = Object.keys(p.pos);
  await Promise.all([...syms, 'SPY'].map(s => quote(s).catch(() => null)));
  const val = paperValue();
  const d = ymd(today()); if (p.hist.length && p.hist[p.hist.length - 1][0] === d) p.hist[p.hist.length - 1][1] = val; else p.hist.push([d, val]);
  if (!p.bench && QC.SPY) p.bench = QC.SPY.c;
  save(); if (route() === 'practica') render();
}
function paperValue() { const p = PAPER(); return p.cash + sum(Object.entries(p.pos).map(([s, x]) => x.shares * usdToGBP(QC[s]?.c || x.last || x.costUSD))); }
V.practica = () => {
  const p = PAPER(), val = paperValue(), ret = (val / p.startCash - 1) * 100;
  const bench = p.bench && QC.SPY ? (QC.SPY.c / p.bench - 1) * 100 : null;
  const POP = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'TSLA', 'SPY', 'QQQ', 'VOO'];
  return `<section class="view">
  <div><h1 class="page-title">Bolsa de práctica</h1><p class="page-sub">Invierte con ${rp(p.startCash)} (RaPoints, 1 RP = 1 £) a precios reales y aprende sin arriesgar nada.</p></div>
  ${S.settings.finnhub ? '' : `<div class="insight info"><span class="ic">${icon('bulb')}</span><div><h3>Necesito una clave gratuita para los precios en vivo</h3><p>Regístrate gratis en <a href="https://finnhub.io/register" target="_blank" rel="noopener">finnhub.io</a>, copia tu "API key" y pégala aquí. Se guarda solo en tu móvil.</p><div class="row" style="margin-top:8px"><input class="inp" id="fhk" placeholder="Tu clave de Finnhub" style="flex:1"><button class="btn sm" data-act="saveKey">Guardar</button></div></div></div>`}
  <div class="hero" style="padding-bottom:18px">
    <div class="label">Tu cartera en RaPoints</div>
    <div class="big num">${rp(val)}</div>
    <div class="meta"><span class="pill">${ret >= 0 ? '▲' : '▼'} ${NF2.format(Math.abs(ret))} % total</span>${bench != null ? `<span class="pill">S&P 500: ${bench >= 0 ? '+' : ''}${NF2.format(bench)} %</span>` : ''}<span class="pill">Disponible ${rp(p.cash)}</span></div>
  </div>
  ${p.hist.length > 1 ? '<div class="card"><div class="chart" id="paperChart"></div></div>' : ''}
  <div class="btns"><button class="btn" data-act="paperBuy" data-arg="">Comprar</button><button class="btn ghost" data-act="paperRefresh">Actualizar precios</button></div>
  <div class="chips">${POP.map(s => `<button class="chip" data-act="paperBuy" data-arg="${s}">${s}</button>`).join('')}</div>
  <div class="sec-title"><h2>Tus posiciones</h2></div>
  ${Object.keys(p.pos).length ? `<div class="card list" style="padding-block:4px">${Object.entries(p.pos).map(([s, x]) => { const c = QC[s]?.c || x.last || x.costUSD, v = x.shares * usdToGBP(c), pl = (c / x.costUSD - 1) * 100; return `<button class="item" data-act="paperPos" data-arg="${s}"><span class="swatch" style="background:var(--brand-soft);color:var(--brand-ink);font-weight:800;font-size:11px">${esc(s.slice(0, 4))}</span><div class="grow"><div class="t">${esc(s)}</div><div class="s">${NF2.format(x.shares)} acc. · ${money(c, 'USD', true)}${QC[s]?.dp != null ? ` · <span class="${QC[s].dp >= 0 ? 'pos' : 'neg'}">${QC[s].dp >= 0 ? '+' : ''}${NF2.format(QC[s].dp)} % hoy</span>` : ''}</div></div><div style="text-align:right"><div class="v num">${rp(v)}</div><div class="xs b ${pl >= 0 ? 'pos' : 'neg'}">${pl >= 0 ? '+' : ''}${NF2.format(pl)} %</div></div></button>`; }).join('')}</div>` : '<div class="card empty">Aún no has comprado nada. Prueba con un fondo indexado como SPY o VOO: es lo que harías de verdad en tu ISA.</div>'}
  ${p.trades.length ? `<div class="sec-title"><h2>Operaciones</h2></div><div class="card list" style="padding-block:4px">${p.trades.slice(-12).reverse().map(t => `<div class="item"><div class="grow"><div class="t">${t.side === 'buy' ? 'Compra' : 'Venta'} ${esc(t.sym)}</div><div class="s">${fmtDay(parseYMD(t.date))} · ${NF2.format(t.shares)} a ${money(t.price, 'USD', true)}</div></div><div class="v num ${t.side === 'sell' ? 'pos' : ''}">${t.side === 'buy' ? '−' : '+'}${rp(t.gbp)}</div></div>`).join('')}</div>` : ''}
  <button class="btn danger" data-act="paperReset">Empezar de nuevo</button>
  <p class="xs mute">Precios de Finnhub (acciones y fondos de EE. UU., en dólares, convertidos a libras al cambio del día). Sin comisiones. Los RaPoints valen como libras para que la rentabilidad sea realista, pero no se mueve dinero real.</p>
</section>`;
};
function paperBuySheet(sym) {
  const p = PAPER();
  openSheet(`<h2>Comprar</h2>
    <label class="f">Ticker<input class="inp" id="ps" value="${esc(sym || '')}" placeholder="AAPL, VOO…" autocapitalize="characters"></label>
    <div class="small b" id="pq">${sym ? 'Buscando precio…' : ''}</div>
    <label class="f">Importe en RaPoints · tienes ${rp(p.cash)}<input class="inp num" id="pa" inputmode="decimal" placeholder="500"></label>
    <div class="small mute" id="pn"></div>
    <button class="btn" id="go">Comprar</button>`, sh => {
    let q = null;
    const look = async () => { const s = $('#ps', sh).value.trim().toUpperCase(); if (!s) return; $('#pq', sh).textContent = 'Buscando precio…'; try { q = await quote(s); q.sym = s; $('#pq', sh).innerHTML = `${esc(s)}: ${money(q.c, 'USD', true)} <span class="${q.dp >= 0 ? 'pos' : 'neg'}">${q.dp >= 0 ? '+' : ''}${NF2.format(q.dp || 0)} % hoy</span>`; calc(); } catch (e) { q = null; $('#pq', sh).textContent = e.message === 'nokey' ? 'Añade tu clave de Finnhub para ver precios.' : 'No encuentro ese ticker (solo EE. UU.).'; } };
    const calc = () => { const a = parseNum($('#pa', sh).value); $('#pn', sh).textContent = q && a ? `≈ ${NF2.format(a / usdToGBP(q.c))} acciones` : ''; };
    $('#ps', sh).onchange = look; $('#pa', sh).oninput = calc; if (sym) look();
    $('#go', sh).onclick = () => {
      const a = parseNum($('#pa', sh).value);
      if (!q) { toast('Primero elige un ticker con precio'); return; }
      if (!a || a > p.cash + .001) { toast('Importe no válido'); return; }
      const sh_ = a / usdToGBP(q.c), x = p.pos[q.sym] ||= {shares:0, costUSD:q.c};
      x.costUSD = (x.costUSD * x.shares + q.c * sh_) / (x.shares + sh_); x.shares += sh_; x.last = q.c;
      p.cash = round2(p.cash - a); p.start ||= ymd(today());
      p.trades.push({date:ymd(today()), sym:q.sym, side:'buy', shares:sh_, price:q.c, gbp:a});
      save(); closeSheet(); refreshPaper(); render(); toast(`Comprado ${q.sym} por ${rp(a)}`);
    };
  });
}
function paperPosSheet(sym) {
  const p = PAPER(), x = p.pos[sym]; if (!x) return;
  const c = QC[sym]?.c || x.last || x.costUSD, v = x.shares * usdToGBP(c);
  openSheet(`<h2>${esc(sym)}</h2><div class="tv" id="tvP" style="height:300px"></div>
    <div class="kpis"><div class="kpi"><span>Acciones</span><b class="num">${NF2.format(x.shares)}</b></div><div class="kpi"><span>Coste medio</span><b class="num">${money(x.costUSD, 'USD', true)}</b></div><div class="kpi"><span>Valor</span><b class="num">${rp(v)}</b></div></div>
    <label class="f">Vender (RaPoints)<input class="inp num" id="sa" inputmode="decimal" value="${esc(round2(v))}"></label>
    <div class="btns"><button class="btn ghost" id="more">Comprar más</button><button class="btn" id="sell">Vender</button></div>`, sh => {
    tv($('#tvP', sh), 'symbol-overview', {symbols:[[sym, sym + '|12M']], chartType:'area', lineColor:'#6D5BFF', topColor:'rgba(109,91,255,0.25)', bottomColor:'rgba(109,91,255,0)', dateRanges:['1d|1', '1m|30', '3m|60', '12m|1D', '60m|1W', 'all|1M']});
    $('#more', sh).onclick = () => paperBuySheet(sym);
    $('#sell', sh).onclick = () => {
      const a = Math.min(parseNum($('#sa', sh).value), v); if (!a) return;
      const n = a / usdToGBP(c); x.shares -= n; if (x.shares < 1e-6 || a >= v - .01) delete p.pos[sym];
      p.cash = round2(p.cash + a); p.trades.push({date:ymd(today()), sym, side:'sell', shares:n, price:c, gbp:a});
      save(); closeSheet(); render(); toast(`Vendido ${sym} por ${rp(a)}`);
    };
  });
}

/* ---------- Menú Más ---------- */
function moreSheet() {
  const G = [
    ['Herramientas', [['ramon', 'sub', 'Ramón', 'Tu asistente de gastos'], ['tickets', 'receipt', 'Tickets y garantías', 'Foto, gasto automático y plazos'], ['simulador', 'sim', 'Simulador', '¿Y si cambia el alquiler o llega el bonus?'], ['viajes', 'travel', 'Viajes', ESP() ? L('Tus escapadas y cuándo comprar', 'Your trips and when to book') : 'Vuelos a España y cuándo comprar'], ['practica', 'invest', 'Bolsa de práctica', 'Invierte RaPoints a precios reales']]],
    ['Tu dinero', [['cuentas', 'swap', 'Dónde está mi dinero', 'Cada cuenta y cada bote'], ['patrimonio', 'save', 'Patrimonio', ESP() ? L('Todo tu dinero en una cifra', 'All your money in one number') : 'Libras y euros en una cifra'], ['resumen', 'cal', 'Resumen anual', 'Tu año en números'], ['intereses', 'bulb', 'Intereses', 'Compara tu cuenta de ahorro'], ...(ESP() ? [] : [['pension', 'buffer', 'Pensión', 'Aportaciones y proyección']])]],
    ESP() ? [L('España', 'Spain'), [['nomina', 'check', L('Comprobar nómina', 'Check payslip'), L('IRPF y Seguridad Social', 'IRPF and Social Security')], ['renta', 'cal', L('Tu Renta', 'Your tax return'), L('Calcúlala con tus datos reales', 'Work it out with your real figures')], ['invertir', 'invest', L('Invertir en España', 'Investing in Spain'), L('Fondos indexados y planes de pensiones', 'Index funds and pension plans')]]] :
    ['Reino Unido', [['nomina', 'check', 'Comprobar nómina', 'Código fiscal e impuestos'], ['isa', 'invest', 'ISA', 'Tu límite de 20.000 £'], ['credito', 'sub', 'Historial de crédito', 'Pasos para construirlo']]],
    ['App', [['avisos', 'cal', 'Notificaciones', 'Domingo, cierre y cobro'], ['seguridad', 'lock', 'Bloqueo', 'Huella o PIN'], ['copia', 'save', 'Copia cifrada', 'Guárdala en Google Drive'], ['ajustes', 'gear', 'Ajustes', 'Nómina, plan y datos']]],
  ];
  openSheet(`<h2>Más</h2>${G.map(([g, items]) => `<div class="small b mute" style="margin-bottom:-4px">${g}</div><div class="tiles">${items.map(([r, ic, t, s]) => `<button class="tile" data-go="${r}">${r === 'ramon' ? RAMON_HEAD(38) : `<span class="swatch" style="background:var(--brand-soft);color:var(--brand-ink)">${icon(ic)}</span>`}<b>${t}</b><span class="xs mute">${s}</span></button>`).join('')}</div>`).join('')}`);
}

/* ---------- Extras: render y acciones ---------- */
function afterExtra(r) {
  if (r === 'renta') { $$('[data-rt]').forEach(i => i.onchange = () => { const k = i.dataset.rt; if (k === 'ccaa') S.settings.ccaa = i.value; else (S.renta ||= {})[k] = i.tagName === 'SELECT' ? i.value : i.value.trim() === '' ? '' : parseNum(i.value); save(); const y = scrollY; render(); scrollTo(0, y); }); $$('[data-rsec]').forEach(d => d.ontoggle = () => { d.open ? RT_OPEN.add(d.dataset.rsec) : RT_OPEN.delete(d.dataset.rsec); }); }
  afterExtra2(r);
  afterRamon(r);
  if (r === 'tickets') fillImgs();
  if (r === 'simulador') {
    const base = simForecast(null), sc = simForecast(SIM);
    lineChart($('#simChart'), {labels:base.labels, series:[{name:'Actual', color:'#9A9DB2', data:base.total, dash:true}, {name:'Con cambios', color:'#6D5BFF', data:sc.total, main:true}], xfmt:(k, long) => long ? keyLabel(k) : MES[+k.split('-')[1] - 1]});
    $$('[data-sim]', $('#view')).forEach(i => { i.onchange = () => { const k = i.dataset.sim; SIM[k] = k === 'bonusKey' ? i.value : parseNum(i.value); setTimeout(render); }; if (i.type === 'range') i.oninput = () => { i.previousSibling && (i.parentElement.querySelector('b').textContent = i.dataset.sim === 'gross' ? money(+i.value) : money(+i.value, 'GBP', i.dataset.sim === 'rent')); }; });
  }
  if (r === 'viajes') $$('[data-trv]').forEach(i => i.onchange = () => { const k = i.dataset.trv; TRV()[k] = ['every', 'cost'].includes(k) ? parseNum(i.value) : i.value.trim().toUpperCase(); save(); toast('Guardado'); });
  if (r === 'practica') {
    const p = PAPER();
    if (p.hist.length > 1) lineChart($('#paperChart'), {labels:p.hist.map(h => h[0]), series:[{name:'Cartera', color:'#6D5BFF', data:p.hist.map(h => h[1]), main:true}], xfmt:(d, long) => long ? fmtDay(parseYMD(d)) : fmtDay(parseYMD(d))});
    if (S.settings.finnhub && !Object.keys(QC).length) refreshPaper();
  }
}
Object.assign(ACT, {
  more: () => moreSheet(),
  newReceipt: () => receiptSheet(),
  editReceipt: el => receiptSheet(el.dataset.arg),
  simH: el => { SIM.H = +el.dataset.arg; render(); },
  simPlan: el => { SIM.plan = el.dataset.arg; render(); },
  simReset: () => { Object.assign(SIM, {rent:null, gross:null, bonus:0, bonusKey:'', leisureW:null, plan:'A'}); render(); },
  editTrip: el => tripSheet(el.dataset.arg),
  genTrips: () => genTrips(),
  doBackup: async () => {
    const a = $('#bp1').value, b = $('#bp2').value;
    if (a.length < 6) { toast('Usa una contraseña de al menos 6 caracteres'); return; }
    if (a !== b) { toast('Las contraseñas no coinciden'); return; }
    toast('Cifrando…');
    const txt = await encryptBackup(a), name = `ramoney-copia-${ymd(today())}.ramoney`;
    const file = new File([txt], name, {type:'application/octet-stream'});
    let ok = false;
    try { if (navigator.canShare?.({files:[file]})) { await navigator.share({files:[file], title:'Copia de RaMoney'}); ok = true; } } catch (e) { if (e.name === 'AbortError') return; }
    if (!ok) download(name, txt, 'application/octet-stream');
    S.settings.lastBackup = ymd(today()); save(); render(); toast('Copia cifrada lista');
  },
  doRestore: async () => {
    const f = $('#bf').files[0], pw = $('#bp3').value;
    if (!f) { toast('Elige el archivo de la copia'); return; }
    try { const obj = JSON.parse(await f.text()); if (obj.ramoney === 'enc1') await restoreEncrypted(obj, pw); else importObj(obj); }
    catch (e) { toast('Contraseña incorrecta o archivo dañado'); }
  },
  saveKey: () => { S.settings.finnhub = $('#fhk').value.trim(); save(); render(); refreshPaper(); },
  paperBuy: el => paperBuySheet(el.dataset.arg),
  paperPos: el => paperPosSheet(el.dataset.arg),
  paperRefresh: async () => { for (const k in QC) delete QC[k]; toast('Actualizando…'); await refreshPaper(); render(); },
  paperReset: () => confirmSheet('¿Empezar de nuevo?', 'Se borra tu cartera de práctica y vuelves a tener 10.000 RaPoints.', 'Empezar de nuevo', () => { S.paper = null; PAPER(); save(); render(); }, true),
});

/* ========== Primer año en Reino Unido ========== */
const TY = (d = today()) => (d.getMonth() > 3 || (d.getMonth() === 3 && d.getDate() >= 6)) ? d.getFullYear() : d.getFullYear() - 1;
const tyEnd = ty => new Date(ty + 1, 3, 5);
const tyLabel = ty => `${ty}/${String(ty + 1).slice(2)}`;

/* ---------- Comprobador de nómina ---------- */
function taxCodeInfo(code) {
  const c0 = String(code || '').toUpperCase().replace(/\s+/g, '');
  if (!c0) return null;
  const pre = /^[SC](?=\d|BR|D[01]|0T|K)/.test(c0) ? c0[0] : '', r = taxCodeInfo0(c0.slice(pre.length));
  if (pre === 'S' && !S.settings.scot) return {tone:'warn', title:L('Tu código empieza por S: Escocia', 'Your code starts with S: Scotland'), body:L('Hacienda te tiene como residente en Escocia, con tramos escoceses. Si vives allí, cámbialo en Ajustes → Dónde vives. Si no, actualiza tu dirección en tu Personal Tax Account de HMRC.', 'HMRC has you as a Scottish resident, with Scottish bands. If you live there, change it in Settings → Where you live. If not, update your address in your HMRC Personal Tax Account.')};
  if (S.settings.scot && pre !== 'S') return {tone:'warn', title:L('Tu código no empieza por S', 'Your code doesn\'t start with S'), body:L('Si vives en Escocia, el código debería ser S1257L. Actualiza tu dirección en tu Personal Tax Account de HMRC para que te apliquen los tramos escoceses.', 'If you live in Scotland, your code should be S1257L. Update your address in your HMRC Personal Tax Account so Scottish bands are used.')};
  return r;
}
function taxCodeInfo0(c) {
  const emerg = /(W1|M1|X)$/.test(c), base = c.replace(/(W1|M1|X)$/, '');
  if (base === '1257L' && !emerg) return {tone:'good', title:'Código fiscal correcto', body:'1257L es el código estándar: te da la exención completa de 12.570 £ al año, calculada de forma acumulada.'};
  if (base === '1257L' && emerg) return {tone:'warn', title:'Código de emergencia (1257L ' + c.slice(5) + ')', body:'Hacienda aún no tiene tus datos completos y cada mes se calcula por separado. No pierdes dinero a largo plazo, pero los primeros meses no recuperas la exención acumulada. Entra en tu cuenta de HMRC (Personal Tax Account) y confirma que este es tu único trabajo.'};
  if (base === 'BR') return {tone:'bad', title:'Código BR: pagas 20 % desde la primera libra', body:'Se usa cuando Hacienda cree que tienes otro trabajo. Si este es tu único empleo, llama a HMRC o actualízalo en tu Personal Tax Account: te devolverán lo pagado de más.'};
  if (base === '0T') return {tone:'bad', title:'Código 0T: sin exención', body:'No se te aplica la exención de 12.570 £. Suele pasar cuando falta el P45 o la lista de nuevo empleado. Pide a RR. HH. el Starter Checklist o contacta con HMRC.'};
  if (/^D[01]$/.test(base)) return {tone:'bad', title:'Código ' + base, body:'Todo tu sueldo tributa al ' + (base === 'D0' ? '40 %' : '45 %') + '. Es casi seguro un error para tu caso: contacta con HMRC.'};
  if (/^K\d+/.test(base)) return {tone:'warn', title:'Código K', body:'Significa que Hacienda te suma ingresos (por ejemplo, beneficios en especie o deudas). Revisa en tu Personal Tax Account de dónde sale.'};
  const m = base.match(/^(\d+)[LMNT]$/);
  if (m) { const allow = +m[1] * 10; return {tone:allow < 12570 ? 'warn' : 'info', title:`Código ${base}: exención de ${money(allow)}`, body:allow < 12570 ? 'Es menor que la estándar (12.570 £). Puede ser por beneficios en especie o un ajuste de años anteriores. Compruébalo en tu Personal Tax Account.' : 'Exención superior a la estándar, por ejemplo por Marriage Allowance o gastos de trabajo.'}; }
  return {tone:'warn', title:'Código poco habitual', body:'No lo reconozco. Compruébalo en tu Personal Tax Account de HMRC.'};
}
let slipKey = null;
V.nomina = () => {
  if (ESP()) return esNominaView();
  const key = slipKey || planKey(), e = payslipBasis(key, S.settings.taxBasis || 'cumulative'), saved = S.payslips?.[key] || {};
  const opts = Array.from({length: 6}, (_, i) => addKey(planKey(), i - 3)).filter(k => !S.settings.firstPay || k >= S.settings.firstPay);
  return `<section class="view">
  <div><h1 class="page-title">Comprobador de nómina</h1><p class="page-sub">Copia las cifras de tu payslip y te digo si todo cuadra. En el primer año los errores son habituales.</p></div>
  <div class="card" style="display:grid;gap:12px">
    <label class="f">Nómina de<select class="inp" id="slK">${opts.map(k => `<option value="${k}" ${k === key ? 'selected' : ''}>${keyLabel(k)}${S.payslips?.[k] ? ' ✓' : ''}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f">Bruto (Gross pay)<input class="inp num" inputmode="decimal" data-sl="gross" value="${esc(saved.gross ?? '')}" placeholder="${round2(e.gross)}"></label><label class="f">Código fiscal<input class="inp" data-sl="code" value="${esc(saved.code ?? '')}" placeholder="1257L" autocapitalize="characters"></label></div>
    <div class="grid2"><label class="f">Impuesto (PAYE / Tax)<input class="inp num" inputmode="decimal" data-sl="tax" value="${esc(saved.tax ?? '')}" placeholder="${round2(e.tax)}"></label><label class="f">National Insurance<input class="inp num" inputmode="decimal" data-sl="ni" value="${esc(saved.ni ?? '')}" placeholder="${round2(e.ni)}"></label></div>
    <div class="grid2"><label class="f">Pensión (tu parte)<input class="inp num" inputmode="decimal" data-sl="pension" value="${esc(saved.pension ?? '')}" placeholder="${round2(e.pension)}"></label><label class="f">Neto (Net pay)<input class="inp num" inputmode="decimal" data-sl="net" value="${esc(saved.net ?? '')}" placeholder="${round2(e.net)}"></label></div>
    <button class="btn" data-act="checkSlip">Comprobar</button>
  </div>
  <div id="slRes" style="display:grid;gap:10px">${saved.gross != null ? slipResult(key, saved) : ''}</div>
  <p class="xs mute">El cálculo esperado usa el código 1257L acumulado, la pensión de auto-enrolment sobre ingresos cualificados y tus ingresos previos de este año fiscal. Diferencias de 1 o 2 libras son normales por redondeos.</p>
</section>`;
};
function slipResult(key, s) {
  if (ESP()) return esSlipResult(key, s);
  const noPen = s.pension == null || +s.pension === 0;
  const e = payslipBasis(key, S.settings.taxBasis || 'cumulative', {gross:s.gross, pension:noPen ? 0 : s.pension}), rows = [['Bruto', 'gross'], ['Impuesto', 'tax'], ['National Insurance', 'ni'], ['Pensión', 'pension'], ['Neto', 'net']];
  const ci = taxCodeInfo(s.code);
  const diffs = rows.map(([l, k]) => ({l, k, real:+s[k] || 0, exp:e[k], d:(+s[k] || 0) - e[k]}));
  const worse = x => x.k === 'net' || x.k === 'gross' ? x.d < 0 : x.d > 0;
  const bad = diffs.filter(x => s[x.k] !== '' && s[x.k] != null && Math.abs(x.d) > 3 && worse(x));
  const good = diffs.filter(x => (x.k === 'tax' || x.k === 'ni') && s[x.k] != null && x.d < -3);
  const taxOver = diffs.find(x => x.k === 'tax').d;
  return `${ci ? insightHTML({tone:ci.tone, icon:ci.tone === 'good' ? 'check' : 'alert', title:ci.title, body:ci.body}) : ''}
  <div class="card scroll"><table class="t"><thead><tr><th></th><th>Tu nómina</th><th>Esperado</th><th>Diferencia</th></tr></thead><tbody>${diffs.map(x => `<tr><td>${x.l}</td><td>${money(x.real, 'GBP', true)}</td><td>${money(x.exp, 'GBP', true)}</td><td class="${Math.abs(x.d) > 3 ? (x.k === 'net' || x.k === 'gross' ? (x.d < 0 ? 'neg' : 'pos') : (x.d > 0 ? 'neg' : 'pos')) : 'mute'} b">${Math.abs(x.d) <= 3 ? '✓' : (x.d > 0 ? '+' : '') + money(x.d, 'GBP', true)}</td></tr>`).join('')}</tbody></table></div>
  ${bad.length ? insightHTML({tone:taxOver > 3 ? 'bad' : 'warn', icon:'alert', title:taxOver > 3 ? `Pagas ${money(taxOver, 'GBP', true)} más de impuesto de lo esperado` : 'Hay diferencias con lo esperado', body:taxOver > 3 && /(W1|M1|X)$/.test(String(s.code || '').replace(/\s/g, '')) ? 'Es por el código mes a mes (X): no es un error de tu nómina y lo pagado de más te lo devolverán. Pulsa «Ajustar la app a cálculo mes a mes» para que la app lo tenga en cuenta.' : taxOver > 3 ? 'Lo más habitual en el primer cobro es un código de emergencia o que no se usó tu P45/Starter Checklist. Si el código no es 1257L, revísalo en tu Personal Tax Account de HMRC: lo pagado de más se devuelve solo en las siguientes nóminas cuando se corrige.' : 'Puede deberse a días extra, horas, beneficios o un porcentaje de pensión distinto. Si no lo entiendes, pregunta a RR. HH.'}) : insightHTML({tone:'good', icon:'check', title:'Tu nómina cuadra', body:good.length ? `Coincide con lo esperado y pagas algo menos en ${good.map(x => `${x.l} (${money(-x.d, 'GBP', true)})`).join(' y ')}, lo que te favorece. Suele ser algún complemento que no cotiza.` : 'Impuesto, NI y pensión coinciden con lo esperado.'})}
  ${noPen ? insightHTML({tone:'warn', icon:'alert', title:'Aún no te descuentan pensión', body:`Es normal: la empresa puede retrasar la inscripción automática hasta 3 meses. La app ya cuenta con que empiece en ${keyLabel(S.settings.pensionStart || addKey(key, 1))}; puedes cambiarlo en Ajustes.`}) : ''}
  ${/(W1|M1|X)$/.test(String(s.code || '').replace(/\s/g, '')) && (S.settings.taxBasis || 'cumulative') !== 'month1' ? `<button class="btn" data-act="setM1">Ajustar la app a cálculo mes a mes</button>` : ''}
  ${/^[SC]?1257L$/.test(String(s.code || '').replace(/\s/g, '')) && S.settings.taxBasis === 'month1' ? `<button class="btn" data-act="setCum">Ajustar la app a cálculo acumulado</button>` : ''}
  ${s.net && S.cycles[key]?.income == null ? `<button class="btn ghost" data-act="slipUse" data-arg="${key}">Usar ${money(+s.net, 'GBP', true)} como cobro de ${keyLabel(key)}</button>` : ''}`;
}

/* ---------- España: comprobar nómina e invertir ---------- */
const esBase = G => { const ssA = 12 * ES.ss * Math.min(G / 12, ES.ssMax), rn = Math.max(0, G - ssA); return Math.max(0, rn - ES.gastos - esRed(rn)); };
const esMarg = G => rentaNow({G:+G || 0}).marg;
const esMarg0 = G => { const b = esBase(+G || 0); return (ES.esc.find(([hi]) => b <= hi) || ES.esc[ES.esc.length - 1])[1]; };
function esExpected(key, gross) {
  const s = S.settings, G = s.payMode === 'es' && +s.grossAnnual > 0 ? +s.grossAnnual : gross * (+s.pagas === 14 ? 14 : 12);
  const tipo = s.payMode === 'es' ? esIrpf() : esTipo(G, s.kids, s.kids3), m = +key.split('-')[1];
  const extra = +s.pagas === 14 && (m === 6 || m === 12);
  const ss = ES.ss * Math.min(G / 12, ES.ssMax) * (extra && s.payMode !== 'es' ? .5 : 1);
  return {gross, ni:ss, tax:gross * tipo / 100, net:gross - ss - gross * tipo / 100, tipo};
}
function esNominaView() {
  const key = slipKey || planKey(), saved = S.payslips?.[key] || {}, e = payslip(key);
  const opts = Array.from({length: 6}, (_, i) => addKey(planKey(), i - 3));
  return `<section class="view">
  <div><h1 class="page-title">${L('Comprobar nómina', 'Check your payslip')}</h1><p class="page-sub">${L('Copia las cifras de tu nómina y te digo si la retención de IRPF y la Seguridad Social cuadran.', 'Copy the figures from your payslip and I\'ll tell you if the IRPF withholding and Social Security add up.')}</p></div>
  <div class="card" style="display:grid;gap:12px">
    <label class="f">${L('Nómina de', 'Payslip for')}<select class="inp" id="slK">${opts.map(k => `<option value="${k}" ${k === key ? 'selected' : ''}>${keyLabel(k)}${S.payslips?.[k] ? ' ✓' : ''}</option>`).join('')}</select></label>
    <div class="grid2"><label class="f">${L('Total devengado (bruto)', 'Total earned (gross)')}<input class="inp num" inputmode="decimal" data-sl="gross" value="${esc(saved.gross ?? '')}" placeholder="${round2(e.gross)}"></label><label class="f">${L('Retención IRPF (€)', 'IRPF withheld (€)')}<input class="inp num" inputmode="decimal" data-sl="tax" value="${esc(saved.tax ?? '')}" placeholder="${round2(e.tax)}"></label></div>
    <div class="grid2"><label class="f">${L('Seguridad Social (tu parte)', 'Social Security (your part)')}<input class="inp num" inputmode="decimal" data-sl="ni" value="${esc(saved.ni ?? '')}" placeholder="${round2(e.ni)}"></label><label class="f">${L('Líquido a percibir (neto)', 'Net pay')}<input class="inp num" inputmode="decimal" data-sl="net" value="${esc(saved.net ?? '')}" placeholder="${round2(e.net)}"></label></div>
    <button class="btn" data-act="checkSlip">${L('Comprobar', 'Check')}</button>
  </div>
  <div id="slRes" style="display:grid;gap:10px">${saved.gross != null ? slipResult(key, saved) : ''}</div>
  <p class="xs mute">${L('La Seguridad Social del trabajador es un 6,50 % (contingencias comunes 4,70 %, desempleo 1,55 %, formación 0,10 % y MEI 0,15 %). El IRPF esperado usa el cálculo de retenciones de la Agencia Tributaria 2026. Diferencias de pocos céntimos son redondeos.', 'Employee Social Security is 6.50% (common contingencies 4.70%, unemployment 1.55%, training 0.10% and MEI 0.15%). Expected IRPF uses the Spanish Tax Agency 2026 withholding method. A few cents of difference is rounding.')}</p>
</section>`;
}
function esSlipResult(key, s) {
  const g = +s.gross || 0, e = esExpected(key, g);
  const rows = [[L('Bruto', 'Gross'), 'gross'], ['IRPF', 'tax'], [L('Seguridad Social', 'Social Security'), 'ni'], [L('Neto', 'Net'), 'net']];
  const diffs = rows.map(([l, k]) => ({l, k, has:s[k] != null && s[k] !== '', real:+s[k] || 0, exp:e[k], d:(+s[k] || 0) - e[k]}));
  const realPct = g > 0 && s.tax != null ? s.tax / g * 100 : null, dPct = realPct == null ? 0 : realPct - e.tipo;
  const yr = g * (+S.settings.pagas === 14 ? 14 : 12) * dPct / 100;
  const ssD = diffs.find(x => x.k === 'ni');
  let ins;
  if (realPct == null) ins = {tone:'info', icon:'bulb', title:L('Añade la retención de IRPF', 'Add the IRPF withheld'), body:L('Así te digo si te retienen lo que toca.', 'Then I can tell you if they withhold the right amount.')};
  else if (dPct < -1.5) ins = {tone:'warn', icon:'alert', title:L(`Te retienen un ${NF2.format(realPct)} % y te tocaría un ${NF2.format(e.tipo)} %`, `They withhold ${NF2.format(realPct)}% and you'd expect ${NF2.format(e.tipo)}%`), body:L(`Cobras más ahora, pero en la Renta podrías tener que pagar unos ${money(-yr)}. Si no quieres sustos, pide a RR. HH. que te suban la retención (modelo 145) o guarda esa diferencia en Ahorro.`, `You get more now, but you might have to pay about ${money(-yr)} in your tax return. To avoid surprises, ask HR to raise your withholding (form 145) or keep that difference in Savings.`)};
  else if (dPct > 1.5) ins = {tone:'good', icon:'check', title:L(`Te retienen un ${NF2.format(realPct)} %, más de lo esperado (${NF2.format(e.tipo)} %)`, `They withhold ${NF2.format(realPct)}%, more than expected (${NF2.format(e.tipo)}%)`), body:L(`No pierdes ese dinero: lo normal es que Hacienda te devuelva unos ${money(yr)} en la Renta. Puede deberse a que pediste más retención, a un contrato temporal (mínimo 2 %) o a que la empresa no tiene tus datos familiares (modelo 145).`, `You don't lose it: you'd normally get about ${money(yr)} back in your tax return. It may be because you asked for more withholding, a temporary contract (2% minimum) or because your employer doesn't have your family details (form 145).`)};
  else ins = {tone:'good', icon:'check', title:L(`Tu retención de IRPF (${NF2.format(realPct)} %) cuadra`, `Your IRPF withholding (${NF2.format(realPct)}%) adds up`), body:L('Está en línea con lo que calcula la Agencia Tributaria para tu sueldo.', 'It\'s in line with what the Tax Agency works out for your salary.')};
  return `${insightHTML(ins)}
  <div class="card scroll"><table class="t"><thead><tr><th></th><th>${L('Tu nómina', 'Your payslip')}</th><th>${L('Esperado', 'Expected')}</th><th>${L('Diferencia', 'Difference')}</th></tr></thead><tbody>${diffs.map(x => `<tr><td>${x.l}</td><td>${x.has ? money(x.real, 'GBP', true) : '—'}</td><td>${money(x.exp, 'GBP', true)}</td><td class="${!x.has || Math.abs(x.d) <= 3 ? 'mute' : (x.k === 'net' || x.k === 'gross' ? (x.d < 0 ? 'neg' : 'pos') : (x.d > 0 ? 'neg' : 'pos'))} b">${!x.has ? '' : Math.abs(x.d) <= 3 ? '✓' : (x.d > 0 ? '+' : '') + money(x.d, 'GBP', true)}</td></tr>`).join('')}</tbody></table></div>
  ${ssD.has && Math.abs(ssD.d) > 3 ? insightHTML({tone:'info', icon:'bulb', title:L('La Seguridad Social no coincide', 'Social Security doesn\'t match'), body:L('Suele ser por horas extra, pluses o por cómo se prorratean las pagas extra en la base de cotización. Si la diferencia se repite, pregunta a RR. HH.', 'It\'s usually overtime, bonuses or how extra payments are spread in the contribution base. If it keeps happening, ask HR.')}) : ''}
  ${s.net && S.cycles[key]?.income == null ? `<button class="btn ghost" data-act="slipUse" data-arg="${key}">${L(`Usar ${money(+s.net, 'GBP', true)} como cobro de ${keyLabel(key)}`, `Use ${money(+s.net, 'GBP', true)} as ${keyLabel(key)} pay`)}</button>` : ''}`;
}
const RT_OPEN = new Set(['tu', 'trabajo']);
V.renta = () => {
  const s = S.settings, R = (S.renta ||= {}), {P, ind, jnt, best} = rentaBest(), yr = new Date().getFullYear(), c = ccaaOf(s.ccaa), RA = RENT_AUT[c[0]];
  const pay = best.result > 0, estL = [P.est.gross && L('bruto', 'gross'), P.est.ss && L('Seguridad Social', 'Social Security'), P.est.ret && L('retenciones', 'withholding')].filter(Boolean);
  const inp = (k, label, ph, hint) => `<label class="f">${label}<input class="inp num" inputmode="decimal" data-rt="${k}" value="${esc(R[k] ?? '')}" placeholder="${esc(ph)}">${hint ? `<span class="xs mute" style="font-weight:400">${hint}</span>` : ''}</label>`;
  const sel = (k, label, opts) => `<label class="f">${label}<select class="inp" data-rt="${k}">${opts.map(([v, t]) => `<option value="${v}" ${String(R[k] ?? '') === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
  const yn = (k, label) => sel(k, label, [['', 'No'], ['1', L('Sí', 'Yes')]]);
  const sec = (id, title, body) => `<details class="card" data-rsec="${id}" ${RT_OPEN.has(id) ? 'open' : ''} style="display:block"><summary class="b" style="cursor:pointer">${title}</summary><div style="display:grid;gap:12px;margin-top:12px">${body}</div></details>`;
  const row = (l, v, b) => Math.abs(v) < .005 && !b ? '' : `<tr><td>${l}</td><td class="${b ? 'b' : ''}" style="text-align:right">${money(v, 'GBP', true)}</td></tr>`;
  const e0 = rentaInputs();
  return `<section class="view">
  <div><h1 class="page-title">${L('Tu Renta', 'Your tax return')}</h1><p class="page-sub">${L(`Declaración de ${yr}, que se presenta de abril a junio de ${yr + 1}. Con tus datos reales, el cálculo sigue paso a paso el de la Agencia Tributaria.`, `${yr} return, filed April to June ${yr + 1}. With your real figures, it follows the Tax Agency's calculation step by step.`)}</p></div>
  <div class="hero"><div class="label">${pay ? L('Te sale a pagar', 'You pay') : L('Te sale a devolver', 'You get back')}${jnt ? (best.joint ? L(' (conjunta)', ' (joint)') : L(' (individual)', ' (individual)')) : ''}</div><div class="big num">${money(Math.abs(best.result))}</div><div class="label">${estL.length ? L(`Aún con datos estimados: ${estL.join(', ')}`, `Still using estimates for: ${estL.join(', ')}`) : L('Con los datos que has puesto', 'With the figures you entered')}</div></div>
  ${estL.length ? insightHTML({tone:'warn', icon:'alert', title:L('Para que sea fiable, pon tus cifras reales', 'For a reliable result, enter your real figures'), body:L('Están en el certificado de retenciones que te da tu empresa o en tus datos fiscales de Renta Web (apartado «Rendimientos del trabajo»): íntegros, Seguridad Social y retenciones.', 'They are on the withholding certificate from your employer or in your tax data on Renta Web ("Rendimientos del trabajo"): gross, Social Security and withholding.')}) : ''}
  ${jnt ? insightHTML({tone:'info', icon:'bulb', title:best.joint ? L(`Te conviene la conjunta: ${money(ind.result - jnt.result)} mejor`, `Joint is better for you: ${money(ind.result - jnt.result)} less`) : L('Te conviene la individual', 'Individual is better for you'), body:L(`Individual: ${ind.result > 0 ? 'pagas' : 'te devuelven'} ${money(Math.abs(ind.result))}. Conjunta: ${jnt.result > 0 ? 'pagas' : 'te devuelven'} ${money(Math.abs(jnt.result))}.`, `Individual: ${ind.result > 0 ? 'you pay' : 'you get back'} ${money(Math.abs(ind.result))}. Joint: ${jnt.result > 0 ? 'you pay' : 'you get back'} ${money(Math.abs(jnt.result))}.`)}) : ''}
  ${sec('tu', L('1. Tú y tu familia', '1. You and your family'), `
    <label class="f">${L('Comunidad donde vivías el 31 de diciembre', 'Region you lived in on 31 December')}<select class="inp" data-rt="ccaa" data-noi18n>${ccaaOpts(s.ccaa)}</select></label>
    ${sel('age', L('Edad a 31 de diciembre', 'Age on 31 December'), [['', L('Menos de 65', 'Under 65')], ['65', L('De 65 a 74', '65 to 74')], ['75', L('75 o más', '75 or over')]])}
    ${sel('estado', L('Situación', 'Situation'), [['ind', L('Soltero/a, o casado/a declarando por separado', 'Single, or married filing separately')], ['cas', L('Casado/a (comparar con la conjunta)', 'Married (compare with joint)')], ['mono', L('Madre o padre solo con hijos (comparar con la conjunta)', 'Single parent with children (compare with joint)')]])}
    ${P.estado === 'cas' ? `<div class="grid2">${inp('sGross', L('Bruto de tu pareja (€)', 'Partner\'s gross (€)'), '0')}${inp('sSS', L('Su Seguridad Social (€)', 'Their Social Security (€)'), '0')}</div>${inp('sRet', L('Sus retenciones (€)', 'Their withholding (€)'), '0')}` : ''}
    <p class="xs mute">${L(`Hijos: ${s.kids || 0} (menores de 3: ${s.kids3 || 0}). Se cambian en Ajustes.`, `Children: ${s.kids || 0} (under 3: ${s.kids3 || 0}). Change them in Settings.`)}</p>
    ${+s.kids > 0 && P.estado === 'ind' ? sel('share', L('¿Los hijos cuentan también para tu ex o tu pareja?', 'Do the children also count for your ex or partner?'), [['', L('Sí, a medias', 'Yes, half each')], ['full', L('No, solo para mí', 'No, only me')]]) : ''}`)}
  ${sec('trabajo', L('2. Tu trabajo (certificado de retenciones)', '2. Your job (withholding certificate)'), `
    <div class="grid2">${inp('gross', L('Rendimientos íntegros (€)', 'Gross earnings (€)'), round2(e0.gross), L('Incluye la retribución en especie', 'Includes benefits in kind'))}${inp('ss', L('Seguridad Social (€)', 'Social Security (€)'), round2(e0.ss))}</div>
    <div class="grid2">${inp('ret', L('Retenciones IRPF (€)', 'IRPF withheld (€)'), round2(e0.ret))}${inp('cuotas', L('Sindicato o colegio obligatorio (€)', 'Union or professional body (€)'), '0')}</div>
    ${yn('mov', L('¿Te mudaste de ciudad este año o el anterior por un nuevo trabajo? (+2.000 € de gastos)', 'Did you move city this year or last for a new job? (+€2,000 expenses)'))}
    <p class="small b" style="margin:4px 0 -4px">${L('Segundo pagador o paro (SEPE)', 'Second payer or unemployment benefit')}</p>
    <div class="grid2">${inp('p2gross', L('Íntegros (€)', 'Gross (€)'), '0')}${inp('p2ss', L('Seguridad Social (€)', 'Social Security (€)'), '0')}</div>${inp('p2ret', L('Retenciones (€)', 'Withholding (€)'), '0')}`)}
  ${sec('ahorro', L('3. Ahorro e inversiones', '3. Savings and investments'), `
    <div class="grid2">${inp('rcm', L('Intereses y dividendos (€)', 'Interest and dividends (€)'), '0')}${inp('gan', L('Ganancia o pérdida al vender (€)', 'Gain or loss on sales (€)'), '0', L('En negativo si perdiste', 'Negative if you lost'))}</div>
    ${inp('sret', L('Retenciones del ahorro (€)', 'Withholding on savings (€)'), round2(e0.sret), L('El banco suele retener un 19 % de los intereses', 'Banks usually withhold 19% of interest'))}`)}
  ${sec('casa', L('4. Vivienda', '4. Home'), `
    ${inp('rent', L('Alquiler de tu vivienda pagado en el año (€)', 'Rent you paid for your home this year (€)'), '0')}
    ${RA ? sel('rentRule', L(`Deducción de ${c[1]} por alquiler`, `${c[1]} rent deduction`), [['0', L('No cumplo los requisitos', 'I don\'t qualify')], ...RA.r.map((x, i) => [i + 1, `${Math.round(x[0] * 100)} %, ${L('máx.', 'max')} ${money(x[1], 'GBP')}: ${L(x[2], x[3])}`])]) : `<p class="xs mute">${s.ccaa ? L('Tu comunidad no tiene una deducción general por alquiler.', 'Your region has no general rent deduction.') : L('Elige tu comunidad para ver su deducción por alquiler.', 'Choose your region to see its rent deduction.')}</p>`}
    ${best.autNote === 'lim' ? `<p class="xs" style="color:var(--bad)">${L('Tus ingresos superan el límite de tu comunidad para esta deducción.', 'Your income is above your region\'s limit for this deduction.')}</p>` : best.autNote === 'ratio' ? `<p class="xs" style="color:var(--bad)">${L('El alquiler no llega al mínimo de tus ingresos que exige tu comunidad.', 'Your rent is below the share of income your region requires.')}</p>` : ''}
    ${yn('rentPre15', L('¿Tu contrato de alquiler es anterior a 2015?', 'Is your lease from before 2015?'))}
    ${inp('mort', L('Hipoteca de vivienda comprada antes de 2013: pagado en el año (€)', 'Mortgage on a home bought before 2013: paid this year (€)'), '0')}
    <div class="grid2">${inp('vc', L('Valor catastral de otras viviendas tuyas sin alquilar (€)', 'Cadastral value of other homes you own, not rented (€)'), '0')}${sel('vcRev', L('¿Revisado desde 1994?', 'Revised since 1994?'), [['1', L('Sí (1,1 %)', 'Yes (1.1%)')], ['', L('No (2 %)', 'No (2%)')]])}</div>`)}
  ${sec('otros', L('5. Plan de pensiones, donativos y familia', '5. Pension plan, donations and family'), `
    <div class="grid2">${inp('pp', L('Tus aportaciones a planes de pensiones (€)', 'Your pension plan contributions (€)'), '0')}${inp('ppEmp', L('Lo que aportó tu empresa (€)', 'What your employer paid in (€)'), '0')}</div>
    <div class="grid2">${inp('don', L('Donativos a ONG (€)', 'Donations to charities (€)'), '0')}${yn('donRec', L('¿A la misma ONG 3 años seguidos?', 'Same charity 3 years running?'))}</div>
    ${+s.kids3 > 0 ? `<div class="grid2">${inp('mat', L('Hijos menores de 3 (si eres madre y trabajas)', 'Children under 3 (working mothers)'), '0')}${inp('matG', L('Guardería pagada (€)', 'Nursery fees paid (€)'), '0')}</div>${yn('matAnt', L('¿Ya cobras los 100 € al mes por adelantado?', 'Do you already get €100 a month in advance?'))}` : ''}
    ${inp('otherAut', L('Otras deducciones de tu comunidad (€)', 'Other regional deductions (€)'), '0', L('Nacimiento, estudios, gimnasio… según tu comunidad', 'Births, studies, gym… depending on your region'))}`)}
  <div class="card scroll"><div class="b" style="margin-bottom:6px">${L('Así sale', 'How it works out')}${jnt ? (best.joint ? L(' (conjunta)', ' (joint)') : L(' (individual)', ' (individual)')) : ''}</div><table class="t"><tbody>
    ${row(L('Rendimiento neto del trabajo', 'Net employment income'), best.w.net + (best.sp ? best.sp.net : 0))}${row(L('Imputación de inmuebles', 'Imputed property income'), best.imput)}${row(L('Plan de pensiones', 'Pension plan'), -best.pp)}${row(L('Reducción por conjunta', 'Joint filing reduction'), -best.redConj)}
    ${row(L('Base liquidable general', 'General taxable base'), best.blg, true)}${row(L('Base del ahorro', 'Savings base'), best.bla)}${row(L('Mínimo personal y familiar', 'Personal and family allowance'), best.minE)}
    ${row(L('Cuota estatal', 'State tax'), best.cE)}${row(L('Cuota autonómica', 'Regional tax'), best.cA)}${row(L('Cuota íntegra', 'Gross tax'), best.cint, true)}
    ${row(L('Deducción por alquiler de tu comunidad', 'Regional rent deduction'), -best.autR)}${row(L('Alquiler anterior a 2015', 'Pre-2015 lease'), -best.alq15)}${row(L('Hipoteca anterior a 2013', 'Pre-2013 mortgage'), -best.hip)}${row(L('Donativos', 'Donations'), -best.don)}${row(L('Otras autonómicas', 'Other regional'), -best.otherAut)}${row(L('Ceuta y Melilla (60 %)', 'Ceuta and Melilla (60%)'), -best.ceuta)}
    ${row(L('Deducción para sueldos bajos', 'Low-salary deduction'), -best.smi)}${row(L('Cuota resultante', 'Resulting tax'), best.cres, true)}${row(L('Deducción por maternidad', 'Maternity deduction'), -best.mat)}${row(L('Retenciones ya pagadas', 'Tax already withheld'), -best.ret)}
    ${row(pay ? L('A pagar', 'To pay') : L('A devolver', 'To get back'), Math.abs(best.result), true)}
  </tbody></table></div>
  ${!best.oblig ? insightHTML({tone:'good', icon:'check', title:L('Probablemente no estás obligado a declarar', 'You probably don\'t have to file'), body:pay ? L('Con tus ingresos no es obligatorio y, como te saldría a pagar, puedes no presentarla.', 'With your income it isn\'t compulsory and, since you\'d pay, you can skip it.') : L('No es obligatorio, pero te sale a devolver: preséntala para cobrarlo.', 'It isn\'t compulsory, but you\'d get money back: file it to claim it.')}) : ''}
  ${best.smi > 0 ? insightHTML({tone:'info', icon:'bulb', title:L(`Tienes derecho a la deducción para sueldos bajos (${money(best.smi)})`, `You qualify for the low-salary deduction (${money(best.smi)})`), body:L('Revisa que el borrador de Renta Web la incluya en «deducciones generales»: a veces hay que marcarla a mano.', 'Check that the Renta Web draft includes it under "deducciones generales": sometimes you must tick it yourself.')}) : ''}
  <div class="card" style="display:grid;gap:8px"><div class="b">${L('Cómo presentarla', 'How to file it')}</div>
    <p class="small mute">${L('La app no puede presentar la declaración por ti: se hace en la web de la Agencia Tributaria. Te lleva 10 minutos:', 'The app can\'t file for you: it\'s done on the Tax Agency website. It takes about 10 minutes:')}</p>
    <p class="small">1. ${L('Entra en Renta Web con Cl@ve, certificado digital o tu número de referencia.', 'Log in to Renta Web with Cl@ve, a digital certificate or your reference number.')}</p>
    <p class="small">2. ${L('Abre el borrador y compara el resultado con el de aquí.', 'Open the draft and compare its result with this one.')}</p>
    <p class="small">3. ${L('Si el tuyo es mejor, casi siempre es porque faltan deducciones de tu comunidad (alquiler, hijos…) o la de sueldos bajos: añádelas en el borrador.', 'If yours is better, it\'s almost always missing regional deductions (rent, children…) or the low-salary one: add them to the draft.')}</p>
    <p class="small">4. ${L('Preséntala antes del 30 de junio. Si sale a pagar, puedes pagar en dos plazos (60 % ahora y 40 % en noviembre).', 'File by 30 June. If you owe, you can pay in two parts (60% now and 40% in November).')}</p>
  </div>
  <p class="xs mute">${L(`Cálculo con las escalas de 2026 y las reglas del manual de la Renta 2025 de la Agencia Tributaria (mínimos, reducciones, deducción por alquiler de cada comunidad, plan de pensiones, donativos, maternidad y sueldos bajos). No cubre: autónomos, alquileres que cobras, venta de una vivienda, criptomonedas, discapacidad, familia numerosa, pensiones compensatorias ni el régimen foral de País Vasco y Navarra. La revisaré cuando Hacienda publique el manual de 2026.`, `Calculated with the 2026 scales and the rules in the Tax Agency's 2025 tax return manual (allowances, reductions, each region's rent deduction, pension plan, donations, maternity and low-salary deductions). Not covered: self-employment, rent you receive, selling a home, crypto, disability, large families, maintenance payments or the Basque and Navarre systems. I'll update it when the 2026 manual comes out.`)}</p>
</section>`;
};
V.invertir = () => {
  const G = esGrossNow();
  const mg = esMarg(G), inv = S.funds.find(f => f.kind === 'invest');
  const box = (t, b) => `<div class="card" style="display:grid;gap:8px"><div class="b">${t}</div>${b}</div>`, p = x => `<p class="small mute">${x}</p>`;
  return `<section class="view">
  <div><h1 class="page-title">${L('Invertir en España', 'Investing in Spain')}</h1><p class="page-sub">${L('Lo básico para que tu fondo Inversión trabaje y pagues los menos impuestos posibles.', 'The basics so your Investing fund works and you pay as little tax as possible.')}</p></div>
  ${box(L('1. Primero, el colchón', '1. Emergency fund first'), p(L(`Antes de invertir, ten de 3 a 6 meses de gastos en una cuenta remunerada (mira «Intereses»). ${inv?.alloc ? `Ahora apartas ${money(inv.alloc)} al mes para invertir.` : ''}`, `Before investing, keep 3 to 6 months of costs in an interest-paying account (see "Interest"). ${inv?.alloc ? `You're setting aside ${money(inv.alloc)} a month to invest.` : ''}`)))}
  ${box(L('2. Fondos indexados', '2. Index funds'), p(L('Compran todo el mercado (por ejemplo, el MSCI World o el S&P 500) con comisiones muy bajas. Su gran ventaja en España: puedes <b>traspasar</b> de un fondo a otro sin pagar impuestos hasta que vendas. Los ETF no tienen esta ventaja.', 'They buy the whole market (for example the MSCI World or the S&P 500) with very low fees. Their big advantage in Spain: you can <b>switch</b> from one fund to another without paying tax until you sell. ETFs don\'t have this advantage.')) + p(L('Dónde: MyInvestor, Indexa Capital (gestión automática), Openbank, Renta 4 o Finizens. Busca comisiones totales por debajo del 0,5 % al año y aporta lo mismo cada mes, sin mirar el momento.', 'Where: MyInvestor, Indexa Capital (robo-advisor), Openbank, Renta 4 or Finizens. Look for total fees under 0.5% a year and invest the same amount every month, without timing the market.')))}
  ${box(L('3. Plan de pensiones', '3. Pension plan'), p(L(`Lo que aportas (hasta 1.500 € al año, más lo que ponga tu empresa en un plan de empleo, hasta 10.000 € en total) se resta de tu base del IRPF. Con tu sueldo, tu tipo marginal (estatal más autonómico) es de un <b>${Math.round(mg * 100)} %</b>: aportar 1.500 € te ahorraría unos <b>${money(1500 * mg)}</b> en la Renta.`, `What you contribute (up to €1,500 a year, plus what your employer puts into a workplace plan, up to €10,000 in total) is deducted from your IRPF base. With your salary, your marginal rate is about <b>${Math.round(mg * 100)}%</b>: contributing €1,500 would save you about <b>${money(1500 * mg)}</b> on your tax return.`)) + p(L('A cambio, el dinero queda bloqueado hasta la jubilación (salvo paro, enfermedad grave o aportaciones con más de 10 años) y al sacarlo tributa como sueldo. Si tu empresa tiene plan de empleo y te iguala aportaciones, aprovéchalo primero.', 'In exchange, the money is locked until retirement (except unemployment, serious illness or contributions older than 10 years) and is taxed as salary when you take it out. If your employer has a workplace plan and matches contributions, use that first.')))}
  ${box(L('4. Cómo tributan las ganancias', '4. How gains are taxed'), `<div class="scroll"><table class="t"><thead><tr><th>${L('Ganancia al año', 'Yearly gain')}</th><th>${L('Tipo', 'Rate')}</th></tr></thead><tbody>${[['0 – 6.000 €', '19 %'], ['6.000 – 50.000 €', '21 %'], ['50.000 – 200.000 €', '23 %'], ['200.000 – 300.000 €', '27 %'], [L('Más de 300.000 €', 'Over €300,000'), '30 %']].map(([a, b]) => `<tr><td>${a}</td><td class="b">${b}</td></tr>`).join('')}</tbody></table></div>` + p(L('Solo pagas cuando vendes y ganas dinero, y las pérdidas compensan ganancias. Intereses y dividendos tributan en la misma escala.', 'You only pay when you sell at a profit, and losses offset gains. Interest and dividends are taxed on the same scale.')))}
  <p class="xs mute">${L('Información general con las normas de 2026, no es asesoramiento financiero. Toda inversión puede perder valor.', 'General information based on 2026 rules, not financial advice. Any investment can lose value.')}</p>
</section>`;
};

/* ---------- ISA ---------- */
V.isa = () => {
  const ty = TY(), end = tyEnd(ty), lim = 20000;
  const list = (S.isa ||= []).filter(x => TY(parseYMD(x.date)) === ty);
  const used = sum(list.map(x => +x.amount)), left = Math.max(0, lim - used), days = dayDiff(today(), end);
  const inv = fund('inversion');
  return `<section class="view">
  <div><h1 class="page-title">ISA</h1><p class="page-sub">Hasta 20.000 £ al año que no pagan impuestos ni por intereses, ni por dividendos, ni por ganancias.</p></div>
  <div class="card goal">
    <div class="ring">${ring(used / lim, 'var(--brand)')}<b class="num" style="font-size:16px">${pct(used / lim * 100)}</b></div>
    <div style="display:grid;gap:4px"><div class="small mute b">Año fiscal ${tyLabel(ty)}</div><div class="amount num">${money(used)} <span class="small mute">de ${money(lim)}</span></div><div class="small">Te quedan <b>${money(left)}</b> y <b>${days} días</b> (hasta el 5 de abril).</div></div>
  </div>
  <button class="btn" data-act="isaAdd">Apuntar aportación</button>
  ${list.length ? `<div class="card list" style="padding-block:4px">${list.slice().reverse().map(x => `<div class="item"><span class="swatch" style="background:${x.type === 'cash' ? 'var(--good)' : 'var(--brand)'}">${icon(x.type === 'cash' ? 'save' : 'invest')}</span><div class="grow"><div class="t">${x.type === 'cash' ? 'Cash ISA' : 'Stocks and Shares ISA'}</div><div class="s">${fmtDay(parseYMD(x.date))}${x.note ? ' · ' + esc(x.note) : ''}</div></div><div class="v num">${money(x.amount)}</div><button class="icon-btn" style="width:36px;height:36px" data-act="isaDel" data-arg="${x.id}" aria-label="Eliminar">${icon('trash')}</button></div>`).join('')}</div>` : ''}
  <div class="card" style="display:grid;gap:8px">
    <div class="b">Cómo usarlo en tu plan</div>
    <p class="small mute">Cuando completes el colchón, abre un <b>Stocks and Shares ISA</b> (por ejemplo en Vanguard, Trading 212 o InvestEngine) y haz ahí la aportación mensual de tu fondo Inversión${inv?.alloc ? ` (${money(inv.alloc)} al mes ahora, más con el plan B)` : ''}. Un fondo indexado global de bajo coste es la opción sencilla.</p>
    <p class="small mute">Si tu colchón supera lo que cubre el ahorro sin impuestos (tus primeras 1.000 £ de intereses al año no tributan), un <b>Cash ISA</b> evita pagar impuestos por los intereses.</p>
    <p class="small mute">El límite no se acumula: lo que no uses antes del 5 de abril se pierde ese año.</p>
  </div>
</section>`;
};
function isaSheet() {
  openSheet(`<h2>Aportación al ISA</h2>
    <div class="seg"><button data-t="ss" class="on">Stocks and Shares</button><button data-t="cash">Cash ISA</button></div>
    <div class="grid2"><label class="f">Importe (£)<input class="inp num" id="ia" inputmode="decimal"></label><label class="f">Fecha<input class="inp" type="date" id="id" value="${ymd(today())}"></label></div>
    <label class="f">Nota<input class="inp" id="in" placeholder="Vanguard, Trading 212…"></label>
<p class="xs mute">Solo lleva la cuenta del límite. El dinero sigue contando en tu fondo de Inversión o Ahorro.</p>
    <button class="btn" id="ok">Guardar</button>`, sh => {
    let type = 'ss';
    $$('[data-t]', sh).forEach(b => b.onclick = () => { type = b.dataset.t; $$('[data-t]', sh).forEach(x => x.classList.toggle('on', x === b)); });
    $('#ok', sh).onclick = () => {
      const a = parseNum($('#ia', sh).value); if (!a) { toast('Escribe un importe'); return; }
      (S.isa ||= []).push({id:uid(), date:$('#id', sh).value || ymd(today()), amount:a, type, note:$('#in', sh).value.trim()});
      save(); closeSheet(); render(); toast('Aportación apuntada');
    };
  });
}

/* ---------- Pensión ---------- */
const PEN = () => (S.pension ||= {pot:0, potDate:'', employerPct:3, age:25, retire:68, growth:4, extraPct:0});
function pensionMonthly(extraPct = 0) {
  const g = (+S.settings.grossAnnual || 0) / 12, q = Math.max(0, Math.min(g, TAX.qeU / 12) - TAX.qeL / 12), P = PEN();
  const you = ((+S.settings.pensionPct || 0) + extraPct) / 100 * q, emp = (+P.employerPct || 0) / 100 * q;
  return {you, emp, total:you + emp, netCost:you * .8};
}
function pensionProjection(extraPct = 0) {
  const P = PEN(), m = pensionMonthly(extraPct), years = Math.max(1, (+P.retire || 68) - (+P.age || 25));
  const r = Math.pow(1 + (+P.growth || 4) / 100, 1 / 12);
  let pot = estPot(), out = [];
  for (let y = 0; y <= years; y++) { out.push(pot); for (let i = 0; i < 12; i++) pot = pot * r + m.total; }
  return out;
}
function estPot() {
  const P = PEN(); if (P.potDate) { const mths = Math.max(0, Math.round(dayDiff(parseYMD(P.potDate), today()) / 30.4)); return +P.pot + mths * pensionMonthly().total; }
  const fp = S.settings.firstPay; if (!fp) return +P.pot || 0;
  let n = 0, k = fp; while (k <= curKey() && n < 600) { if (S.cycles[k]?.income != null || k < curKey()) n++; k = addKey(k, 1); }
  return (+P.pot || 0) + n * pensionMonthly().total;
}
let penExtra = 0;
V.pension = () => {
  const P = PEN(), m = pensionMonthly(), base = pensionProjection(0), alt = pensionProjection(penExtra), mx = pensionMonthly(penExtra);
  const yrs = base.length - 1;
  return `<section class="view">
  <div><h1 class="page-title">Pensión</h1><p class="page-sub">Tu plan de empresa (auto-enrolment). Es dinero tuyo, con aportación extra de la empresa y desgravación fiscal.</p></div>
  <div class="kpis"><div class="kpi"><span>Aportas tú</span><b class="num">${money(m.you)}/mes</b></div><div class="kpi"><span>Aporta la empresa</span><b class="num">${money(m.emp)}/mes</b></div><div class="kpi"><span>Bote estimado</span><b class="num">${money(estPot())}</b></div></div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div><div class="b">A los ${esc(P.retire)} años</div><div class="xs mute">En dinero de hoy (rentabilidad real del ${esc(P.growth)} %)</div></div><div class="amount num">${money(base[yrs])}</div></div>
    <div class="chart" id="penChart"></div>
    <label class="f">Si aportas un ${penExtra} % más: <b style="color:var(--ink)">${money(alt[yrs])}</b> (+${money(alt[yrs] - base[yrs])})<input type="range" min="0" max="10" step="1" value="${penExtra}" id="penX"></label>
    <p class="small mute">Te costaría ${money(mx.netCost - m.netCost)} al mes de tu neto, porque Hacienda pone el 20 %. Como estás justo en el límite del tramo del 40 % (50.270 £), si te suben el sueldo o cobras el bonus, aportar más a la pensión te ahorra un 40 %.</p>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="b">Tus datos</div>
    <div class="grid2"><label class="f">Tu edad<input class="inp num" inputmode="numeric" data-pen="age" value="${esc(P.age)}"></label><label class="f">Edad de jubilación<input class="inp num" inputmode="numeric" data-pen="retire" value="${esc(P.retire)}"></label></div>
    <div class="grid2"><label class="f">Aporta la empresa (%)<input class="inp num" inputmode="decimal" data-pen="employerPct" value="${esc(P.employerPct)}"></label><label class="f">Rentabilidad real (%)<input class="inp num" inputmode="decimal" data-pen="growth" value="${esc(P.growth)}"></label></div>
    <div class="grid2"><label class="f">Saldo real del plan (£)<input class="inp num" inputmode="decimal" data-pen="pot" value="${esc(P.pot || '')}" placeholder="Opcional"></label><label class="f">Fecha del saldo<input class="inp" type="date" data-pen="potDate" value="${esc(P.potDate)}"></label></div>
    <p class="xs mute">El mínimo legal es un 5 % tuyo y un 3 % de la empresa sobre tus ingresos entre 6.240 £ y 50.270 £. Mira en tu contrato o en la web del plan cuánto pone tu empresa: algunas igualan aportaciones extra. Cuando te den acceso al plan, pon aquí el saldo real.</p>
  </div>
</section>`;
};

/* ---------- Intereses del ahorro ---------- */
const RATES_DEFAULT = {checked:'2026-12-15', list:[
  {id:'monzo', name:'Monzo Instant Access (tu cuenta)', aer:2.80, note:'3,80 % con plan de pago'},
  {id:'chip', name:'Chip Instant Access', aer:4.57, note:''},
  {id:'zopa', name:'Zopa Smart Saver', aer:4.56, note:''},
  {id:'chase', name:'Chase Saver (con bonus)', aer:4.75, note:'el bonus caduca a los 12 meses'},
  {id:'revolut', name:'Revolut Instant Access', aer:5.25, note:'promoción solo para clientes nuevos: con tu plan Plus cobrarías menos'},
  {id:'t212', name:'Trading 212 Cash ISA', aer:3.85, note:'sin impuestos, cuenta como ISA'},
]};
const RATES_ES = {es:true, checked:'2026-12-19', list:[
  {id:'tr', name:'Trade Republic', aer:4.07, note:'promoción hasta 20.000 € para clientes nuevos; luego 2,75 %'},
  {id:'revolut', name:'Revolut Cuenta Remunerada', aer:3.51, note:'4 meses, hasta 25.000 €, clientes nuevos'},
  {id:'openbank', name:'Openbank Cuenta Remunerada', aer:3.25, note:'12 meses, clientes nuevos con Bizum'},
  {id:'kutxabank', name:'Kutxabank Cuenta Remunerada', aer:3.10, note:'primer año; luego 0,75 %'},
  {id:'bankinter', name:'Bankinter Cuenta Digital', aer:3.00, note:'1 año, clientes nuevos'},
  {id:'ing', name:'ING Cuenta Naranja', aer:0.30, note:'3 % solo 3 meses de bienvenida'},
  {id:'n26', name:'N26 Cuenta de Ahorro', aer:0.50, note:''},
  {id:'bank', name:'Cuenta corriente normal', aer:0, note:''},
]};
const ratesDefault = () => JSON.parse(JSON.stringify(ESP() ? RATES_ES : RATES_DEFAULT));
function ratesNow() {
  if (ESP() && !S.rates?.es) { const R0 = ratesDefault(), sv = accName(fund('ahorro')?.account || '').toLowerCase(), m = R0.list.find(x => sv && x.name.toLowerCase().startsWith(sv.split(' ')[0])); R0.current = m ? m.id : 'bank'; S.rates = R0; }
  if (!S.rates && NEWU()) { const R0 = JSON.parse(JSON.stringify(RATES_DEFAULT)), mz = R0.list.find(x => x.id === 'monzo'), rv = R0.list.find(x => x.id === 'revolut'); mz.name = 'Monzo Instant Access'; rv.note = L('promoción solo para clientes nuevos', 'promo for new customers only'); const sv = accName(fund('ahorro')?.account || '').toLowerCase(); const m = R0.list.find(x => sv && (x.name.toLowerCase().startsWith(sv) || (x.id === 't212' && sv.includes('trading')))); if (m) R0.current = m.id; S.rates = R0; }
  const R = (S.rates ||= JSON.parse(JSON.stringify(RATES_DEFAULT)));
  if (!R.es && (R.checked || '') < RATES_DEFAULT.checked) { const t = RATES_DEFAULT.list.find(x => x.id === 't212'), r = R.list.find(x => x.id === 't212'); if (t && r) r.aer = t.aer; R.checked = RATES_DEFAULT.checked; }
  if (!R.current && fund('ahorro')?.account === 't212') R.current = 't212';
  return R;
}
V.intereses = () => {
  const R = ratesNow();
  const bal = sum(S.funds.filter(f => f.cur === 'GBP' && f.kind !== 'spend').map(f => +f.balance)) || 0;
  const fc = forecast(12), avg = (bal + (sum(['ahorro', 'margen'].map(id => fc.series[id]?.[11] || 0)))) / 2;
  const cur = R.list.find(x => x.id === (R.current || 'monzo')) || R.list[0];
  const rows = R.list.map(x => ({...x, yr:avg * x.aer / 100})).sort((a, b) => b.aer - a.aer);
  const best = rows[0];
  return `<section class="view">
  <div><h1 class="page-title">Intereses de tu ahorro</h1><p class="page-sub">Lo que te da tu colchón frente a otras cuentas de acceso inmediato.</p></div>
  <div class="hero"><div class="label">Con tu saldo medio previsto de ${money(avg)} este año</div><div class="big num">+${money(best.yr - avg * cur.aer / 100)}</div><div class="label">más al año en ${esc(best.name)} que en ${esc(cur.name)}</div></div>
  <div class="card list" style="padding-block:4px">${rows.map(x => `<button class="item" data-act="rateCur" data-arg="${x.id}"><div class="grow"><div class="t">${esc(x.name)}${x.id === cur.id ? ' <span class="status info" style="margin-left:4px;background:var(--brand-soft);color:var(--brand-ink)">tu cuenta</span>' : ''}</div><div class="s">${esc(x.note)}</div></div><div style="text-align:right"><div class="v num">${NF2.format(x.aer)} %</div><div class="xs mute num">${money(x.yr)}/año</div></div></button>`).join('')}</div>
  <div class="card" style="display:grid;gap:8px">
    <div class="b">Antes de mover tu dinero</div>
    <p class="small mute">Toca una cuenta para marcarla como la tuya. Los tipos son variables: los comprobé el ${fmtDay(parseYMD(R.checked))} en comparadores y pueden haber cambiado. Fíjate en los bonus temporales y los límites de retiradas.</p>
    ${ESP() ? `<p class="small mute">${L('Los intereses tributan como ahorro en la Renta (19 % los primeros 6.000 €) y el banco ya te retiene un 19 %.', 'Interest is taxed as savings income (19% on the first €6,000) and the bank already withholds 19%.')}</p>
    <p class="small mute">${L('Comprueba que la cuenta esté protegida por el Fondo de Garantía de Depósitos (hasta 100.000 € por banco). Los bancos europeos tienen su propio fondo equivalente.', 'Check the account is covered by the Deposit Guarantee Fund (up to €100,000 per bank). Other EU banks have their own equivalent scheme.')}</p>` : `<p class="small mute">Con tu sueldo, los primeros 1.000 £ de intereses al año no pagan impuestos (Personal Savings Allowance). Si te pasas, usa un Cash ISA.</p>
    <p class="small mute">Comprueba que la cuenta esté protegida por el FSCS (hasta 120.000 £ por banco).</p>`}
    <button class="btn ghost" data-act="rateEdit">Editar tipos</button>
  </div>
</section>`;
};
function ratesSheet() {
  const R = S.rates;
  openSheet(`<h2>Tipos de interés</h2><div class="list">${R.list.map(x => `<label class="item" style="padding:6px 0"><span class="grow small b">${esc(x.name)}</span><input class="inp num" style="width:100px;min-height:42px;text-align:right" inputmode="decimal" data-r="${x.id}" value="${esc(x.aer)}"><span class="xs mute">%</span></label>`).join('')}</div>
    <div class="grid2"><input class="inp" id="rn" placeholder="Otra cuenta"><input class="inp num" id="ra" inputmode="decimal" placeholder="% AER"></div>
    <button class="btn" id="ok">Guardar</button><button class="btn ghost" id="rs">Restaurar tipos de diciembre 2026</button>`, sh => {
    $('#ok', sh).onclick = () => { $$('[data-r]', sh).forEach(i => { const x = R.list.find(y => y.id === i.dataset.r); x.aer = parseNum(i.value); }); const n = $('#rn', sh).value.trim(); if (n) R.list.push({id:uid(), name:n, aer:parseNum($('#ra', sh).value), note:''}); R.checked = ymd(today()); save(); closeSheet(); render(); };
    $('#rs', sh).onclick = () => { S.rates = ratesDefault(); if (ESP()) S.rates.current = 'bank'; save(); closeSheet(); render(); };
  });
}

/* ---------- Patrimonio ---------- */
function netWorth() {
  const funds = sum(S.funds.map(fundGBP)), hold = sum(S.holdings.map(h => toGBP((+h.price || 0) * (+h.shares || 0), h.cur))), pen = PEN().includePen ? estPot() : 0;
  const eur = sum(S.funds.filter(f => f.cur === 'EUR').map(fundGBP));
  const debt = sum((S.debts || []).map(d => toGBP(debtLeft(d), d.cur)));
  return {total:funds + hold + pen - debt, funds, hold, pen, eur, debt, gbp:funds - eur + hold + pen - debt};
}
function snapNW() { const k = ymd(today()).slice(0, 7), v = round2(netWorth().total); S.nw ||= {}; if (S.nw[k] !== v) { S.nw[k] = v; save(); } }
function moneyMap() {
  const key = curKey(), [, end] = cycleRange(key), t = today();
  const out = S.accounts.map(a => ({a, rows:[]}));
  const acc = id => out.find(o => o.a.id === id) || out[0];
  for (const f of S.funds) acc(f.account).rows.push({name:f.name, color:f.color, v:+f.balance || 0, cur:f.cur, act:'editFund', arg:f.id, hint:f.account === 't212' ? (f.kind === 'invest' ? 'Stocks ISA' : 'Cash ISA') : ''});
  const fx = activeFixed().map(f => { const d = new Date(t.getFullYear(), t.getMonth(), +f.day || 1); if (d < t) d.setMonth(d.getMonth() + 1); return {f, d}; }).filter(x => x.d <= end);
  const byAcc = {}; fx.forEach(x => (byAcc[x.f.account || MAINA()] ||= []).push(x));
  for (const [id, l] of Object.entries(byAcc)) acc(id).rows.push({name:'Gastos fijos por pagar', color:'#8A8FA8', v:round2(sum(l.map(x => toGBP(+x.f.amount, x.f.cur)))), cur:'GBP', hint:l.map(x => x.f.name.split(' (')[0]).slice(0, 3).join(', ') + (l.length > 3 ? '…' : ''), act:'go', arg:'gastos'});
  for (const d of S.debts || []) { const r = debtReserved(d); if (r.length) acc(d.account || MAINA()).rows.push({name:'Para ' + d.name, color:'#E35BB8', v:sum(r.map(x => +x.amount)), cur:d.cur, hint:'apartado, pendiente de enviar', act:'editDebt', arg:d.id}); }
  if (S.cycles[key]?.income != null || S.cycles[key]?.dist) { const pr = projection(key); acc(SPENDA()).rows.push({name:'Gasto del mes que te queda', color:'#B7B9C9', v:round2(Math.max(0, pr.est - pr.spent)), cur:'GBP', hint:`de ${money(pr.est)} hasta el día ${PD()}`, act:'go', arg:'gastos'}); }
  out.forEach(o => o.total = sum(o.rows.map(r => toGBP(r.v, r.cur))));
  return out.filter(o => o.rows.length);
}
V.cuentas = () => {
  const m = moneyMap(), tot = sum(m.map(o => o.total));
  return `<section class="view">
  <div><h1 class="page-title">Dónde está mi dinero</h1><p class="page-sub">Cada cuenta y cada bote, tal como lo tienes en tus bancos.</p></div>
  <div class="hero"><div class="label">Total en tus cuentas</div><div class="big num">${money(tot)}</div><div class="label">${m.map(o => `${esc(o.a.name)} ${money(o.total)}`).join(' · ')}</div></div>
  ${m.map(o => `<div class="card list" style="padding-block:4px"><div class="row between" style="padding:12px 0 6px"><div><div class="b">${esc(o.a.name)}</div><div class="xs mute">${esc(o.a.role || '')}</div></div><b class="num">${money(o.total)}</b></div>
    ${o.rows.map(r => `<button class="item" ${r.act === 'go' ? `data-go="${r.arg}"` : `data-act="${r.act}" data-arg="${r.arg}"`}><i class="dot" style="background:${r.color}"></i><div class="grow"><div class="t">${esc(r.name)}</div>${r.hint ? `<div class="s">${esc(r.hint)}</div>` : ''}</div><div class="v num">${money(r.v, r.cur, true)}</div></button>`).join('')}</div>`).join('')}
  <p class="xs mute">Si un saldo no coincide con tu banco, tócalo y corrígelo. Los fijos y el gasto del mes se calculan solos con tu plan y lo que apuntas.</p>
</section>`;
};
V.patrimonio = () => {
  snapNW();
  const nw = netWorth(), hist = Object.entries(S.nw || {}).sort();
  const byAcc = S.accounts.map(a => ({a, v:sum(S.funds.filter(f => f.account === a.id).map(fundGBP))}));
  const prev = hist.length > 1 ? hist[hist.length - 2][1] : null;
  return `<section class="view">
  <div><h1 class="page-title">Patrimonio</h1><p class="page-sub">Todo lo que tienes, en libras y euros, en una sola cifra.</p></div>
  <div class="hero"><div class="label">Patrimonio total</div><div class="big num">${money(nw.total)}</div>${prev != null ? `<div class="label">${nw.total >= prev ? '▲' : '▼'} ${money(Math.abs(nw.total - prev))} respecto al mes pasado</div>` : '<div class="label">Cada mes se guarda una foto para ver la evolución</div>'}</div>
  ${hist.length > 1 ? '<div class="card"><div class="chart" id="nwChart"></div></div>' : ''}
  <div class="card" style="display:grid;gap:10px">
    <div class="b">Por moneda</div>
    <div style="display:flex;height:14px;border-radius:8px;overflow:hidden;gap:2px"><i style="flex:${Math.max(0, nw.gbp)};background:var(--brand)"></i><i style="flex:${Math.max(0, nw.eur)};background:#E35BB8"></i></div>
    <div class="row between small"><span><i class="dot" style="display:inline-block;background:var(--brand)"></i> Libras</span><b class="num">${money(nw.gbp)}</b></div>
    <div class="row between small"><span><i class="dot" style="display:inline-block;background:#E35BB8"></i> Euros (al cambio de hoy)</span><b class="num">${money(nw.eur)}</b></div>
  </div>
  <div class="card list" style="padding-block:4px">${byAcc.map(x => `<div class="item"><span class="swatch" style="background:var(--card2);color:var(--ink)">${icon(x.a.cur === 'EUR' ? 'eur' : 'save')}</span><div class="grow"><div class="t">${esc(x.a.name)}</div><div class="s">${esc(x.a.role)}</div></div><div class="v num">${money(x.v)}</div></div>`).join('')}
    ${nw.hold ? `<div class="item"><span class="swatch" style="background:var(--card2);color:var(--ink)">${icon('invest')}</span><div class="grow"><div class="t">Acciones</div></div><div class="v num">${money(nw.hold)}</div></div>` : ''}
    <div class="item"><span class="swatch" style="background:var(--card2);color:var(--ink)">${icon('save')}</span><div class="grow"><div class="t">Pensión</div><div class="s">${PEN().includePen ? 'Incluida en el total' : 'No incluida en el total'}</div></div><div class="v num">${money(estPot())}</div>${sw(PEN().includePen, 'togglePenNW', '')}</div>
  </div>
</section>`;
};

/* ---------- Historial de crédito ---------- */
const CREDIT = [
  ['roll', 'Apúntate al censo electoral (electoral roll)', 'Es lo que más ayuda al principio. Si eres residente con settled o pre-settled status puedes registrarte en gov.uk/register-to-vote; si no, añade una nota en tu informe explicándolo.'],
  ['score', 'Consulta tu puntuación gratis', 'ClearScore (Equifax), la app de Experian y Credit Karma (TransUnion). Míralo una vez al mes: consultarlo tú no te perjudica.'],
  ['card', 'Ten una tarjeta de crédito y úsala poco', 'Una tarjeta "credit builder" o la de tu banco. Paga con ella algo pequeño, como una suscripción, y salda el total cada mes por domiciliación (direct debit).'],
  ['util', 'Usa menos del 30 % de tu límite', 'Si tu límite es de 500 £, no debas nunca más de 150 £ al cierre del extracto.'],
  ['dd', 'Pon todo en domiciliación y no falles ningún pago', 'Un solo impago queda 6 años en tu historial.'],
  ['phone', 'Contrato de móvil o facturas a tu nombre', 'Los contratos al día suman historial.'],
  ['rent', 'Haz que cuente tu alquiler', 'Servicios como Canopy o CreditLadder reportan tus pagos de alquiler a las agencias de crédito.'],
  ['few', 'Evita pedir mucho crédito de golpe', 'Cada solicitud deja una "hard search". Usa los eligibility checkers, que no dejan huella.'],
  ['addr', 'Usa siempre la misma dirección y el mismo nombre', 'En el banco, el trabajo y los contratos, para que las agencias te vinculen bien.'],
  ['old', 'No cierres tus cuentas más antiguas', 'La antigüedad del historial cuenta: mantén Monzo y Revolut abiertas.'],
];
Object.defineProperty(CREDIT[CREDIT.length - 1], 2, {get: () => NEWU() ? L('La antigüedad del historial cuenta: mantén abiertas tus cuentas más antiguas.', 'The age of your history counts: keep your oldest accounts open.') : 'La antigüedad del historial cuenta: mantén Monzo y Revolut abiertas.'});
V.credito = () => {
  const done = (S.credit ||= {}), n = CREDIT.filter(c => done[c[0]]).length;
  return `<section class="view">
  <div><h1 class="page-title">Historial de crédito</h1><p class="page-sub">Al llegar a Reino Unido empiezas sin historial. Te hará falta para una hipoteca, un coche o incluso algunos alquileres.</p></div>
  <div class="card goal"><div class="ring">${ring(n / CREDIT.length, 'var(--good)')}<b class="num">${n}/${CREDIT.length}</b></div><div style="display:grid;gap:4px"><div class="b">Tu progreso</div><div class="small mute">Marca cada paso al completarlo. En 6–12 meses haciendo esto tendrás un buen historial.</div></div></div>
  <div class="card list" style="padding-block:4px">${CREDIT.map(([id, t, d]) => `<button class="item" data-act="creditToggle" data-arg="${id}" style="align-items:flex-start"><span class="swatch" style="background:${done[id] ? 'var(--good)' : 'var(--card2)'};color:${done[id] ? '#fff' : 'var(--mute)'}">${icon('check')}</span><div class="grow"><div class="t" ${done[id] ? 'style="text-decoration:line-through;opacity:.6"' : ''}>${esc(t)}</div><div class="s">${esc(d)}</div></div></button>`).join('')}</div>
</section>`;
};

/* ---------- Resumen anual ---------- */
let sumYear = null;
V.resumen = () => {
  const y = sumYear || today().getFullYear();
  const tx = S.tx.filter(t => t.date.startsWith(String(y)) && !t.fund);
  const keys = Object.keys(S.cycles).filter(k => k.startsWith(String(y)));
  const income = sum(keys.map(k => S.cycles[k].income || 0)), saved = sum(keys.map(k => S.cycles[k].saved || 0));
  const fixed = sum(keys.map(k => S.cycles[k].fixedReal ?? (S.cycles[k].income != null ? fixedTotal() : 0)));
  const byCat = S.budgets.map(b => ({b, v:sum(tx.filter(t => t.cat === b.id).map(t => toGBP(t.amount, t.cur)))})).sort((a, b) => b.v - a.v);
  const varT = sum(byCat.map(x => x.v)), maxC = Math.max(1, ...byCat.map(x => x.v));
  const byM = Array.from({length:12}, (_, m) => sum(tx.filter(t => +t.date.slice(5, 7) === m + 1).map(t => toGBP(t.amount, t.cur)))), maxM = Math.max(1, ...byM);
  const top = S.tx.filter(t => t.date.startsWith(String(y)) && !t.adj && t.amount > 0).sort((a, b) => toGBP(b.amount, b.cur) - toGBP(a.amount, a.cur)).slice(0, 5);
  const fundSpent = sum(S.tx.filter(t => t.date.startsWith(String(y)) && t.fund).map(t => toGBP(t.amount, t.cur)));
  const trips = (S.trips || []).filter(t => t.paid && t.date.startsWith(String(y))).length;
  const rate = income ? saved / income * 100 : 0;
  return `<section class="view">
  <div class="row between"><h1 class="page-title">Tu ${y}</h1><div class="seg" style="width:150px">${[today().getFullYear() - 1, today().getFullYear()].map(v => `<button class="${v === y ? 'on' : ''}" data-act="sumYear" data-arg="${v}">${v}</button>`).join('')}</div></div>
  <div class="hero"><div class="label">Has ahorrado</div><div class="big num">${money(saved)}</div><div class="label">${income ? `el ${pct(rate)} de lo que has cobrado (${money(income)})` : 'Cierra tus meses en Revisión para ver tu año completo'}</div></div>
  <div class="kpis"><div class="kpi"><span>Gasto variable</span><b class="num">${money(varT)}</b></div><div class="kpi"><span>Gastos fijos</span><b class="num">${money(fixed)}</b></div><div class="kpi"><span>De tus fondos</span><b class="num">${money(fundSpent)}</b></div></div>
  <div class="card" style="display:grid;gap:10px"><div class="b">En qué se fue tu dinero</div>${byCat.map(x => `<div style="display:grid;gap:4px"><div class="row between small"><span class="b">${esc(x.b.name)}</span><span class="num">${money(x.v)} · ${pct(varT ? x.v / varT * 100 : 0)}</span></div><div class="track"><i style="width:${x.v / maxC * 100}%;background:var(--brand)"></i></div></div>`).join('')}</div>
  <div class="card" style="display:grid;gap:10px"><div class="b">Mes a mes</div><div style="display:flex;align-items:flex-end;gap:4px;height:120px">${byM.map((v, i) => `<div style="flex:1;display:grid;gap:4px;justify-items:center;align-self:stretch;align-content:end"><i style="display:block;width:100%;height:${Math.max(2, v / maxM * 100)}px;border-radius:5px;background:${v === maxM && v > 0 ? 'var(--coral)' : 'var(--brand)'}"></i><span class="xs mute">${MES[i][0].toUpperCase()}</span></div>`).join('')}</div>${maxM > 1 ? `<p class="small mute">Tu mes de más gasto fue <b style="color:var(--ink)">${MESL[byM.indexOf(maxM)]}</b> (${money(maxM)}).</p>` : ''}</div>
  ${top.length ? `<div class="card list" style="padding-block:4px"><div class="b" style="padding-top:10px">Tus 5 mayores gastos</div>${top.map(txRow).join('')}</div>` : ''}
  <div class="card" style="display:grid;gap:6px"><div class="b">Datos curiosos</div><p class="small mute">${S.tx.filter(t => t.date.startsWith(String(y))).length} gastos apuntados · ${trips} viajes pagados · ${(S.receipts || []).filter(r => r.date.startsWith(String(y))).length} tickets guardados · ${Object.keys(S.weeks || {}).filter(w => w.startsWith(String(y))).length} revisiones de domingo.</p></div>
</section>`;
};

/* ---------- Bloqueo con huella ---------- */
const LOCK = () => (S.lock ||= {on:false, cred:null, pin:null});
async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ramoney:' + s)); return b64e(new Uint8Array(b)); }
async function bioAvailable() { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch (e) { return false; } }
async function bioRegister() {
  const cred = await navigator.credentials.create({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)), rp:{name:'RaMoney'}, user:{id:crypto.getRandomValues(new Uint8Array(16)), name:'ramoney', displayName:S.settings.name || 'RaMoney'}, pubKeyCredParams:[{type:'public-key', alg:-7}, {type:'public-key', alg:-257}], authenticatorSelection:{authenticatorAttachment:'platform', userVerification:'required', residentKey:'discouraged'}, timeout:60000}});
  return b64e(new Uint8Array(cred.rawId));
}
async function bioCheck() {
  const L = LOCK();
  await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)), allowCredentials:[{type:'public-key', id:b64d(L.cred)}], userVerification:'required', timeout:60000}});
  return true;
}
let lockedAt = 0, isLocked = false;
function showLock() {
  const L = LOCK(); if (!L.on || isLocked) return;
  isLocked = true;
  const el = document.createElement('div'); el.id = 'lock';
  el.innerHTML = `<img src="icons/icon.svg" width="76" height="76" alt=""><b style="font-size:22px">RaMoney bloqueada</b><button class="btn" id="lkB" style="width:auto;padding:0 28px">${icon('lock')} Desbloquear</button><div id="lkP" style="display:grid;gap:10px;justify-items:center"><input class="inp num" id="lkI" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" style="width:180px;text-align:center;font-size:22px;letter-spacing:.3em"><button class="act" id="lkOk" style="color:var(--brand-ink);font-weight:800">Entrar con PIN</button></div>`;
  document.body.appendChild(el);
  const unlock = () => { el.remove(); isLocked = false; };
  const tryBio = async () => { if (!L.cred) return; try { await bioCheck(); unlock(); } catch (e) {} };
  $('#lkB', el).onclick = tryBio;
  $('#lkOk', el).onclick = async () => { if (L.pin && await sha($('#lkI', el).value) === L.pin) unlock(); else { $('#lkI', el).value = ''; toast('PIN incorrecto'); } };
  $('#lkI', el).onkeydown = e => { if (e.key === 'Enter') $('#lkOk', el).click(); };
  if (!L.cred) $('#lkB', el).hidden = true;
  setTimeout(tryBio, 300);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) lockedAt = Date.now(); else if (LOCK().on && lockedAt && Date.now() - lockedAt > 60e3) showLock(); });
V.seguridad = () => {
  const L = LOCK();
  return `<section class="view">
  <div><h1 class="page-title">Bloqueo</h1><p class="page-sub">Pide tu huella o tu PIN al abrir RaMoney, para que nadie vea tus cifras si coge tu móvil.</p></div>
  <div class="card" style="display:grid;gap:14px">
    <div class="row between"><div><div class="b">Bloqueo con huella</div><div class="xs mute">${L.on ? 'Activado · se bloquea tras 1 minuto fuera de la app' : 'Desactivado'}</div></div>${sw(L.on, 'lockToggle', '')}</div>
    ${L.on ? '' : `<label class="f">PIN de respaldo (4–8 cifras)<input class="inp num" id="pin1" type="password" inputmode="numeric" maxlength="8"></label>`}
    ${L.on ? '<button class="btn ghost" data-act="lockNow">Bloquear ahora</button>' : ''}
    <p class="xs mute">La huella se comprueba con el sensor de tu móvil: RaMoney nunca la ve. El PIN sirve por si la huella falla. Es un bloqueo de privacidad: si alguien borra los datos de Chrome, se borra también RaMoney, así que mantén tu copia cifrada al día.</p>
  </div>
</section>`;
};

/* ---------- Integración ---------- */
function afterExtra2(r) {
  if (r === 'nomina') $('#slK').onchange = e => { slipKey = e.target.value; render(); };
  if (r === 'pension') {
    const pr = pensionProjection(0), alt = pensionProjection(penExtra), P = PEN();
    lineChart($('#penChart'), {labels:pr.map((_, i) => +P.age + i), series:[{name:'Actual', color:'#6D5BFF', data:pr, main:true, area:true}, ...(penExtra ? [{name:'Con más', color:'#FF7A59', data:alt, dash:true}] : [])], xfmt:(a, long) => long ? `a los ${a} años` : String(a)});
    $('#penX').onchange = e => { penExtra = +e.target.value; setTimeout(render); };
    $$('[data-pen]').forEach(i => i.onchange = () => { const k = i.dataset.pen; PEN()[k] = k === 'potDate' ? i.value : parseNum(i.value); save(); setTimeout(render); });
  }
  if (r === 'patrimonio') { const h = Object.entries(S.nw || {}).sort(); if (h.length > 1) lineChart($('#nwChart'), {labels:h.map(x => x[0]), series:[{name:'Patrimonio', color:'#6D5BFF', data:h.map(x => x[1]), main:true, area:true}], xfmt:(k, long) => long ? keyLabel(k) : MES[+k.slice(5, 7) - 1]}); }
}
function extraInsights2(L) {
  const t = today(), ty = TY(), left = 20000 - sum((S.isa || []).filter(x => TY(parseYMD(x.date)) === ty).map(x => +x.amount));
  const dl = dayDiff(t, tyEnd(ty));
  if (dl <= 45 && (S.isa || []).length && left > 0) L.push({tone:'warn', icon:'cal', title:`Quedan ${dl} días para usar tu ISA`, body:`Te quedan ${money(left)} de margen sin impuestos este año fiscal. Lo que no uses antes del 5 de abril se pierde.`, go:'isa', actLabel:'Ver ISA'});
  const rf = refundInfo(); if (rf && rf.amount > 50 && !S.settings.refundReceived) L.push({tone:'good', icon:'save', title:`Hacienda te debe unos ${money(rf.amount)}`, body:`Con el cálculo mes a mes pagas de más este año fiscal. Te lo devolverán tras el 5 de abril (normalmente con una carta P800 entre junio y noviembre), o antes si Hacienda corrige tu código. La previsión lo cuenta en ${keyLabel(rf.key)}.`, go:'ajustes', actLabel:'Ver detalle'});
  const fp = S.settings.firstPay;
  if (fp && !S.payslips?.[fp] && curKey() >= fp && S.cycles[fp]?.income != null) L.push({tone:'info', icon:'check', title:'Comprueba tu primera nómina', body:'Es cuando más errores hay en el código fiscal. Copia las cifras de tu payslip y te digo si cuadran.', go:'nomina', actLabel:'Comprobar'});
  const R = S.rates && ratesNow(); if (R) { const cur = R.list.find(x => x.id === (R.current || 'monzo')), best = R.list.reduce((a, b) => b.aer > a.aer ? b : a); const bal = fund('ahorro')?.balance || 0; const gain = bal * (best.aer - cur.aer) / 100; if (gain > 60) L.push({tone:'info', icon:'save', title:`Tu ahorro podría rendir ${money(gain)} más al año`, body:`${best.name} paga ${NF2.format(best.aer)} % y tu cuenta ${NF2.format(cur.aer)} %.`, go:'intereses', actLabel:'Comparar'}); }
  if (t.getMonth() === 11 && t.getDate() >= 20 || t.getMonth() === 0 && t.getDate() <= 10) L.push({tone:'good', icon:'invest', title:'Tu resumen del año está listo', body:'Mira en qué se fue tu dinero y cuánto has ahorrado.', go:'resumen', actLabel:'Ver resumen'});
}
Object.assign(ACT, {
  checkSlip: () => { const key = slipKey || planKey(), s = {}; $$('[data-sl]').forEach(i => s[i.dataset.sl] = i.dataset.sl === 'code' ? i.value.trim().toUpperCase() : (i.value === '' ? null : parseNum(i.value))); if (s.gross == null) { toast('Escribe al menos el bruto'); return; } (S.payslips ||= {})[key] = s; if (!ESP() && (s.pension == null || +s.pension === 0) && (!S.settings.pensionStart || S.settings.pensionStart <= key)) S.settings.pensionStart = addKey(key, 1); save(); $('#slRes').innerHTML = slipResult(key, s); },
  editDebt: id => debtSheet(id),
  pickLang: el => { I18N.set(el.dataset.arg); location.reload(); },
  setCountry: el => { const c = el.dataset.arg; if (c === (S.settings.country || 'uk')) return; confirmSheet(c === 'es' ? L('¿Cambiar la app a España?', 'Switch the app to Spain?') : L('¿Cambiar la app a Reino Unido?', 'Switch the app to the UK?'), c === 'es' ? L('Todo se mostrará en euros y tus importes se quedan como están. Tu sueldo se toma como neto mensual.', 'Everything will show in euros and your amounts stay as they are. Your salary is taken as net per month.') : L('Todo se mostrará en libras y tus importes se quedan como están.', 'Everything will show in pounds and your amounts stay as they are.'), L('Cambiar', 'Switch'), () => { S.settings.country = c; if (c === 'uk' && S.settings.payMode === 'es') { S.settings.netMonthly = round2(steadyNet()); S.settings.payMode = 'net'; S.settings.payCur = 'EUR'; } if (c === 'es' && !['net', 'es'].includes(S.settings.payMode)) { const nn = round2(steadyNet()); S.settings.payMode = 'net'; S.settings.netMonthly = nn; S.settings.payCur = 'EUR'; } save(); location.reload(); }); },
  setPayES: el => { const m = el.dataset.arg, s = S.settings; if (m === s.payMode) return;
    if (m === 'es') { if (+s.netMonthly > 0 || !(+s.grossAnnual > 0)) s.grossAnnual = esGrossFromNet(toGBP(+s.netMonthly || 0, s.payCur || 'EUR'), +s.pagas || 12); s.payMode = 'es'; s.firstPay = ''; }
    else { s.netMonthly = round2(steadyNet()); s.payCur = 'EUR'; s.payMode = 'net'; }
    save(); render(); },
  setLang: el => { if (el.dataset.arg === I18N.lang) return; I18N.set(el.dataset.arg); location.reload(); },
  askCobro: () => { say(`¿Cuánto te ha llegado? Escríbeme <b>"he cobrado ${NF2.format(round2(S.cycles[planKey()]?.income ?? payslip(planKey()).net))}"</b> (con tu cifra real) y lo reparto yo solo.`); location.hash = 'ramon'; },
  delMonthPlan: k => { delete S.monthPlan[k]; save(); render(); toast('Ese mes vuelve al plan normal'); },
  setM1: () => { S.settings.taxBasis = 'month1'; save(); render(); const rf = refundInfo(); toast(`Ajustado. Hacienda te devolverá unos ${money(rf?.amount || 0)}`); },
  setCum: () => { S.settings.taxBasis = 'cumulative'; save(); render(); toast('Ajustado a cálculo acumulado'); },
  slipUse: el => { const k = el.dataset.arg, c = cyc(k); c.income = +S.payslips[k].net; save(); render(); toast('Cobro actualizado'); },
  isaAdd: () => isaSheet(),
  isaDel: el => { S.isa = S.isa.filter(x => x.id !== el.dataset.arg); save(); render(); },
  rateCur: el => { S.rates.current = el.dataset.arg; save(); render(); },
  rateEdit: () => ratesSheet(),
  togglePenNW: () => { PEN().includePen = !PEN().includePen; save(); render(); },
  creditToggle: el => { const c = (S.credit ||= {}); c[el.dataset.arg] = !c[el.dataset.arg]; save(); render(); },
  sumYear: el => { sumYear = +el.dataset.arg; render(); },
  lockNow: () => showLock(),
  lockToggle: async () => {
    const L = LOCK();
    if (L.on) { L.on = false; save(); render(); toast('Bloqueo desactivado'); return; }
    const pin = $('#pin1')?.value || '';
    if (!/^\d{4,8}$/.test(pin)) { toast('Pon antes un PIN de 4 a 8 cifras'); return; }
    L.pin = await sha(pin);
    if (await bioAvailable()) { try { L.cred = await bioRegister(); } catch (e) { L.cred = null; toast('Huella no configurada: se usará el PIN'); } }
    else { L.cred = null; toast('Este móvil no ofrece huella aquí: se usará el PIN'); }
    L.on = true; save(); render(); if (L.cred) toast('Bloqueo con huella activado');
  },
});

/* ---------- Notificaciones push ---------- */
const VAPID_PUBLIC = 'BBP-CB45XGe7O9Vu2hL5ytviB8jeTrU5N47zjC5VJpP_xPsRNe-udRzusYTWF_1IsfCOhKOYap5xOV-3coGuYBQ';
const urlB64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); return Uint8Array.from(atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); };
async function pushSub(create) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) throw new Error('nosupport');
  const reg = await navigator.serviceWorker.ready;
  let sub = await reg.pushManager.getSubscription();
  if (!sub && create) {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('denied');
    sub = await reg.pushManager.subscribe({userVisibleOnly:true, applicationServerKey:urlB64(VAPID_PUBLIC)});
  }
  return sub;
}
let subJSON = null;
const subStr = sub => JSON.stringify({...sub.toJSON(), lang:I18N.lang, payday:+S.settings.payday || 15, name:(S.settings.name || '').split(' ')[0]});
V.avisos = () => {
  const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  return `<section class="view">
  <div><h1 class="page-title">Notificaciones</h1><p class="page-sub">Avisos reales en tu móvil, aunque RaMoney esté cerrada.</p></div>
  <div class="card list" style="padding-block:4px">
    <div class="item"><span class="swatch" style="background:var(--brand)">${icon('check')}</span><div class="grow"><div class="t">Revisión del domingo</div><div class="s">Cada domingo a las 15:00</div></div></div>
    <div class="item"><span class="swatch" style="background:var(--warn)">${icon('cal')}</span><div class="grow"><div class="t">Cierre del mes</div><div class="s">El día 14 a las 20:00</div></div></div>
    <div class="item"><span class="swatch" style="background:var(--good)">${icon('invest')}</span><div class="grow"><div class="t">Día de cobro</div><div class="s">El día 15 a las 9:00</div></div></div>
  </div>
  <div class="card" style="display:grid;gap:12px">
    <div class="row between"><div class="b">Estado</div><span class="status ${subJSON ? 'good' : perm === 'denied' ? 'bad' : 'warn'}">${subJSON ? 'Activadas en este móvil' : perm === 'denied' ? 'Bloqueadas' : 'Sin activar'}</span></div>
    ${subJSON ? '' : '<button class="btn" data-act="pushOn">Activar notificaciones</button>'}
    ${perm === 'denied' ? '<p class="small mute">Las bloqueaste. Actívalas en Ajustes de Android → Apps → RaMoney (o Chrome) → Notificaciones.</p>' : ''}
    ${subJSON ? `<div class="small mute">Último paso, solo una vez: copia este código y pégalo como secreto <b style="color:var(--ink)">PUSH_SUBSCRIPTION</b> en GitHub (o envíaselo a Claude).</div>
    <textarea class="inp" readonly id="subTxt">${esc(subJSON)}</textarea>
    <div class="btns"><button class="btn" data-act="pushCopy">Copiar código</button><a class="btn ghost" href="https://github.com/RamonLN03/ramoney/settings/secrets/actions/new" target="_blank" rel="noopener">Abrir GitHub</a></div>
    <button class="btn ghost" data-act="pushTest">Probar notificación en este móvil</button>` : ''}
    <p class="xs mute">El servidor de avisos solo guarda la dirección de notificaciones de tu móvil. Tus cifras nunca salen de aquí.</p>
  </div>
</section>`;
};
async function refreshSub() { try { const s = await pushSub(false); const j = s ? subStr(s) : null; if (j !== subJSON) { subJSON = j; if (route() === 'avisos') render(); } } catch (e) {} }
Object.assign(ACT, {
  pushOn: async () => { try { const s = await pushSub(true); subJSON = subStr(s); S.settings.pushOn = true; save(); render(); toast('Notificaciones activadas'); } catch (e) { toast(e.message === 'denied' ? 'Has rechazado el permiso' : e.message === 'nosupport' ? 'Instala RaMoney en la pantalla de inicio para activarlas' : 'No se pudieron activar'); render(); } },
  pushCopy: async () => { try { await navigator.clipboard.writeText(subJSON); toast('Código copiado'); } catch (e) { const t = $('#subTxt'); t.select(); toast('Selecciónalo y cópialo'); } },
  pushTest: async () => { const reg = await navigator.serviceWorker.ready; reg.showNotification('Revisión del domingo', {body:'Así te llegará el aviso cada domingo a las 15:00.', icon:'icons/icon-192.png', badge:'icons/favicon-32.png', data:{url:'./#revision'}}); },
});
refreshSub();

/* ========== Ramón, el asistente ========== */
// Ramón: ilustración 3D con varias poses (saluda, pensativo, celebrando, preocupado) y cara para los avatares.
const ASSIST = EN ? 'Luna' : 'Ramón';
const NEWU = () => !!S?.settings?.onboarded;
const LUNA_POSE = { hola: 'saluda', saluda: 'normal', celebrando: 'celebra', pensativo: 'juguetona', preocupado: 'normal' };
const RAMON_SVG = (size = 120, anim = true, pose = 'saluda') => EN
  ? `<img class="ramon luna ${anim ? 'bob' : ''}" src="luna/${LUNA_POSE[pose] || 'normal'}.webp" alt="Luna" style="height:${Math.round(size * 170 / 120)}px;width:auto" decoding="async">`
  : `<img class="ramon ${anim ? 'bob' : ''}" src="ramon/${pose === 'hola' ? 'saluda' : pose}.webp" alt="Ramón" style="height:${Math.round(size * 170 / 120)}px;width:auto" decoding="async">`;
const RAMON_HEAD = (s = 34) => `<span class="rhead" style="width:${s}px;height:${s}px"><img src="${EN ? 'luna/cara.webp' : 'ramon/cara.webp'}" alt="${ASSIST}" decoding="async"></span>`;
const ramonMood = () => {
  const m = [...CHAT].reverse().find(x => x.who === 'r' && !x.card); if (!m) return 'hola';
  const t = String(m.html).replace(/<[^>]+>/g, ' ');
  if (/por encima|\bojo\b|no he podido|no he encontrado|no s[eé] d[oó]nde|cuidado/i.test(t)) return 'preocupado';
  if (/^\s*(¡(perfecto|apuntado|hecho|n[oó]mina repartida)|hecho\b|listo\b|añadido|creado|movido|actualizado|apuntad[ao]\b|borrado|done\b|added|created|moved|updated|saved|logged|deleted|perfect)|🎉|saldada/i.test(t)) return 'celebrando';
  if (/\?/.test(t) && !/^\s*¡buen/i.test(t)) return 'pensativo';
  return 'saluda';
};

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9&' ]/g, ' ').replace(/\s+/g, ' ').trim();
const merchantKey = s => { const w = norm(s).replace(/'/g, '').split(' ').filter(x => x && !/^\d+$/.test(x) && !['ltd', 'uk', 'plc', 'store', 'stores', 'london', 'gb', 'www', 'com', 'co', 'the', 'payment', 'card', 'contactless'].includes(x)); return w.slice(0, 2).join(' '); };
const BUILTIN = [
  [/\b(tesco|sainsbury|asda|lidl|aldi|co ?op|waitrose|morrisons|iceland|m&s food|mercadona|super(mercado)?|compra|groceries|ocado|carrefour|dia)\b/, 'b:food'],
  [/\b(dinner|lunch out|drinks?|beers?|cinema|movies?|takeaway|coffee|cena|comida fuera|copas?|bar|pub|fiesta|discoteca|club|cine|concierto|restaurante|brunch|cerveza|pinta|deliveroo|uber ?eats|just ?eat|nando|wagamama|pizza|burger|kebab|starbucks|costa|pret|cafe|cafeteria|entradas?|teatro|ocio)\b/, 'b:leisure'],
  [/\b(uber|bolt|taxi|tren|train|bus|metro|tube|tfl|trainline|oyster|national rail|gasolina|parking|lime|bici)\b/, 'b:transport'],
  [/\b(regalo|regalos|cumple|cumpleanos|gift|gifts|present|birthday)\b/, 'f:regalos'],
  [/\b(flight|flights)\b/, 'f:viajes'],
  [/\b(pharmacy|clothes|haircut|doctor)\b/, 'b:buffer'],
  [/\b(lunch|breakfast|snack)\b/, 'b:food'],
  [/\b(vuelo|vuelos|ryanair|easyjet|vueling|iberia|jet2|wizz|hotel|airbnb|booking|hostal)\b/, 'f:viajes'],
  [/\b(farmacia|boots|superdrug|ropa|zara|primark|h&m|uniqlo|amazon|argos|ikea|peluqueria|barberia|corte de pelo|medico|imprevisto)\b/, 'b:buffer'],
  [/\b(comida|almuerzo|desayuno|merienda|food)\b/, 'b:food'],
  [/\b(jacket|coat|trainers|shoes|jeans|shirt|t shirt|dress|hoodie|zapatillas|zapatos|camiseta|chaqueta|abrigo|pantalones|vestido|sudadera|clothing|makeup|maquillaje|perfume|colonia|gafas|glasses|peluqueria|barber)\b/, 'b:buffer'],
  [/\b(panaderia|bakery|fruteria|carniceria|greggs|sainsburys|mercado|market)\b/, 'b:food'],
];
const TARGET_WORDS = {groceries:'b:food', grocery:'b:food', supermarket:'b:food', leisure:'b:leisure', 'going out':'b:leisure', 'eating out':'b:leisure', fun:'b:leisure', transport:'b:transport', travel:'f:viajes', trips:'f:viajes', trip:'f:viajes', holidays:'f:viajes', gifts:'f:regalos', gift:'f:regalos', presents:'f:regalos', savings:'f:ahorro', unexpected:'b:buffer', other:'b:buffer', misc:'b:buffer', shopping:'b:buffer', fixed:'x:fixed', 'fixed cost':'x:fixed', ignore:'x:ignore', transfer:'x:ignore', comida:'b:food', super:'b:food', supermercado:'b:food', food:'b:food', ocio:'b:leisure', fiesta:'b:leisure', salir:'b:leisure', restaurante:'b:leisure', transporte:'b:transport', imprevistos:'b:buffer', imprevisto:'b:buffer', otros:'b:buffer', varios:'b:buffer', compras:'b:buffer', viajes:'f:viajes', viaje:'f:viajes', regalos:'f:regalos', regalo:'f:regalos', ahorro:'f:ahorro', fijo:'x:fixed', fijos:'x:fixed', 'gasto fijo':'x:fixed', ignorar:'x:ignore', transferencia:'x:ignore'};
function resolveTarget(word) {
  const w = norm(word).replace(/^(el|la|los|las|de|a|en|un|una|gasto de|gastos de|the|to|as|into|a|an|my)\s+/, '');
  if (TARGET_WORDS[w]) return TARGET_WORDS[w];
  const b = S.budgets.find(x => norm(x.name) === w || norm(x.name).startsWith(w)); if (b) return 'b:' + b.id;
  const f = S.funds.find(x => norm(x.name) === w || norm(x.name).startsWith(w)); if (f) return 'f:' + f.id;
  for (const k of Object.keys(TARGET_WORDS)) if (w.includes(k)) return TARGET_WORDS[k];
  return null;
}
const targetName = t => { if (!t) return '¿?'; const [k, id] = t.split(':'); return k === 'b' ? budget(id)?.name : k === 'f' ? 'Fondo ' + (fund(id)?.name || id) : id === 'fixed' ? 'Gasto fijo' : 'Ignorar'; };
function categorize(text, extraHint) {
  const n = norm(text); const R = S.rules || {};
  let best = null; for (const k of Object.keys(R)) if (k && n.includes(k) && (!best || k.length > best.length)) best = k;
  if (best) return {t:R[best], sure:true, why:'regla'};
  const n2 = n.split(' ').map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w).join(' ');
  for (const [re, t] of BUILTIN) if (re.test(n) || re.test(n2)) return {t, sure:true, why:'palabra'};
  if (extraHint) return {t:extraHint, sure:false, why:'banco'};
  return {t:null, sure:false};
}
function findDup(it, pool = S.tx) {
  return pool.find(x => !x.adj && Math.abs(toGBP(x.amount, x.cur) - toGBP(it.amount, it.cur)) < .01 && Math.abs(dayDiff(parseYMD(x.date), parseYMD(it.date))) <= 2);
}

/* CSV */
function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true; else if (c === ',' || c === ';' && !text.slice(0, 500).includes(',')) { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter(r => r.some(x => x.trim()));
}
const MONZO_CAT = {groceries:'b:food', eating_out:'b:leisure', entertainment:'b:leisure', transport:'b:transport', shopping:'b:buffer', personal_care:'b:buffer', general:'b:buffer', holidays:'f:viajes', gifts:'f:regalos', bills:'x:fixed', 'eating out':'b:leisure'};
function readStatement(text) {
  const rows = parseCSV(text); if (rows.length < 2) return null;
  const h = rows[0].map(x => norm(x));
  const col = (...names) => h.findIndex(x => names.includes(x));
  let bank = 'Banco', out = [];
  const iD = col('date', 'started date', 'completed date', 'fecha', 'transaction date'), iName = col('name', 'description', 'descripcion', 'merchant', 'payee'), iAmt = col('amount', 'importe', 'money out'), iType = col('type', 'tipo'), iCat = col('category'), iState = col('state'), iCur = col('currency'), iId = col('transaction id', 'id');
  if (h.includes('emoji') || h.includes('local amount')) bank = 'Monzo'; else if (h.includes('product') || h.includes('started date')) bank = 'Revolut';
  if (iD < 0 || iName < 0 || iAmt < 0) return null;
  for (const r of rows.slice(1)) {
    let amt = parseNum(r[iAmt]); if (h[iAmt] === 'money out') amt = -Math.abs(amt);
    const type = norm(r[iType] || ''), name = (r[iName] || '').trim();
    if (iState >= 0 && r[iState] && !/completed|completado/i.test(r[iState])) continue;
    let ds = (r[iD] || '').trim(), dt;
    let m = ds.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) dt = new Date(+m[3], +m[2] - 1, +m[1]);
    else if ((m = ds.match(/^(\d{4})-(\d{2})-(\d{2})/))) dt = new Date(+m[1], +m[2] - 1, +m[3]);
    if (!dt || isNaN(dt)) continue;
    const kind = amt >= 0 ? 'in' : /pot|transfer|topup|top up|exchange|savings|vault|card payment to monzo|faster payments in/.test(type + ' ' + norm(name)) && !/card payment|card_payment/.test(type) ? 'transfer' : 'out';
    out.push({bid:r[iId] || `${ymd(dt)}|${amt}|${name}`, date:ymd(dt), amount:round2(Math.abs(amt)), cur:(r[iCur] || 'GBP').trim().toUpperCase() === 'EUR' ? 'EUR' : 'GBP', name, kind, bankCat:iCat >= 0 ? MONZO_CAT[norm(r[iCat])] : null});
  }
  return {bank, rows:out};
}
function planImport(st) {
  const seen = new Set(S.imported || []), used = new Set(), res = {bank:st.bank, items:[], dups:0, fixed:0, transfers:0, income:0, already:0};
  const fixedNames = S.fixed.map(f => merchantKey(f.name)).filter(Boolean);
  for (const r of st.rows) {
    if (seen.has(r.bid)) { res.already++; continue; }
    if (r.kind === 'in') { res.income++; continue; }
    if (r.kind === 'transfer') { res.transfers++; continue; }
    const c = categorize(r.name, r.bankCat), mk = merchantKey(r.name);
    if (c.t === 'x:ignore') { res.transfers++; continue; }
    if (c.t === 'x:fixed' || fixedNames.some(k => k && mk && (mk.includes(k) || k.includes(mk)))) { res.fixed++; continue; }
    const dup = S.tx.find(x => !x.adj && !used.has(x.id) && !x.bid && Math.abs(toGBP(x.amount, x.cur) - toGBP(r.amount, r.cur)) < .01 && Math.abs(dayDiff(parseYMD(x.date), parseYMD(r.date))) <= 2);
    if (dup) { used.add(dup.id); res.dups++; dup.bid = r.bid; continue; }
    res.items.push({id:uid(), bid:r.bid, amount:r.amount, cur:r.cur, date:r.date, desc:r.name, t:c.t || 'b:buffer', sure:c.sure, on:true});
  }
  return res;
}

/* ---------- Asistente: entender casi cualquier frase (sin IA, todo en el móvil) ---------- */
const nrm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’`´]/g, "'").replace(/[¿¡!?"“”()\[\]]/g, ' ').replace(/(\p{L})-(\p{L})/gu, '$1 $2').replace(/\s+/g, ' ').trim();
const NW = {cero:0, un:1, uno:1, una:1, dos:2, tres:3, cuatro:4, cinco:5, seis:6, siete:7, ocho:8, nueve:9, diez:10, once:11, doce:12, trece:13, catorce:14, quince:15, dieciseis:16, diecisiete:17, dieciocho:18, diecinueve:19, veinte:20, veintiuno:21, veintiun:21, veintiuna:21, veintidos:22, veintitres:23, veinticuatro:24, veinticinco:25, veintiseis:26, veintisiete:27, veintiocho:28, veintinueve:29, treinta:30, cuarenta:40, cincuenta:50, sesenta:60, setenta:70, ochenta:80, noventa:90, cien:100, ciento:100, doscientos:200, doscientas:200, trescientos:300, trescientas:300, cuatrocientos:400, cuatrocientas:400, quinientos:500, quinientas:500, seiscientos:600, seiscientas:600, setecientos:700, setecientas:700, ochocientos:800, ochocientas:800, novecientos:900, novecientas:900,
  zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10, eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18, nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90};
const CURW = /^(£|€|libras?|pounds?|quid|pavos|euros?|eur|gbp|pelas|bucks)$/;
function numWords(s) {
  s = s.replace(/\ba (hundred|thousand|grand)\b/g, 'one $1').replace(/\bmedia libra\b/g, '0.50 libras').replace(/\bhalf a pound\b/g, '0.50 pounds');
  const t = s.split(' '), out = [];
  for (let i = 0; i < t.length;) {
    if (!(t[i] in NW) && !['hundred', 'thousand', 'mil', 'grand'].includes(t[i])) { out.push(t[i]); i++; continue; }
    let j = i, total = 0, cur = 0; const used = [];
    while (j < t.length) {
      const w = t[j], nx = t[j + 1];
      if (w in NW) { const v = NW[w], lo = cur % 100; if (used.length && v < 100 && (lo !== 0 && (v >= 10 || lo % 10 !== 0)) || used.length && v >= 100 && cur % 1000 !== 0 && cur % 100 === 0) break; cur += v; }
      else if (w === 'hundred') cur = (cur || 1) * 100;
      else if (w === 'mil' || w === 'thousand' || w === 'grand') { total += (cur || 1) * 1000; cur = 0; }
      else if (w === 'y' && used.length && cur % 10 === 0 && cur >= 20 && cur < 100 && NW[nx] > 0 && NW[nx] < 10) { j++; continue; }
      else if (w === 'and' && used.length && (cur >= 100 || total) && nx in NW) { j++; continue; }
      else break;
      used.push(w); j++;
    }
    if (!used.length) { out.push(t[i]); i++; continue; }
    const lone = used.length === 1 && ['un', 'una', 'uno', 'one'].includes(used[0]);
    if (lone && !CURW.test(t[j] || '') && !CURW.test(t[i - 1] || '')) { out.push(t[i]); i++; continue; }
    let val = total + cur;
    if (NW[t[j]] != null && NW[t[j]] < 100 && NW[t[j]] >= 10 && !(t[j + 1] in NW) && !CURW.test(t[j] || '') && (used.length > 1 || NW[used[0]] >= 1)) { val += NW[t[j]] / 100; j++; }
    else if ((t[j] === 'con' || t[j] === 'point' || t[j] === 'coma') && (NW[t[j + 1]] != null || /^\d{1,2}$/.test(t[j + 1] || ''))) {
      let k = j + 1, d = 0; while (k < t.length && (t[k] in NW || (t[k] === 'y' && NW[t[k + 1]] > 0 && NW[t[k + 1]] < 10))) { if (t[k] in NW) d += NW[t[k]]; k++; }
      if (/^\d{1,2}$/.test(t[j + 1] || '') && k === j + 1) { d = +t[j + 1]; k = j + 2; }
      if (d < 100) { val += d / 100; j = k; }
    }
    out.push(String(Math.round(val * 100) / 100)); i = j;
  }
  return out.join(' ');
}
function prep(text) {
  let s = numWords(nrm(text));
  s = s.replace(/(\d+) ?(libras?|pounds?|quid|euros?) (?:con )?(\d{1,2})\b(?! ?(?:libras?|pounds?|euros?|€|£|%))/g, (m, a, c, b) => `${a}.${b.padStart(2, '0')} ${c}`);
  s = s.replace(/(\d+) ?(libras?|pounds?|euros?) (?:with |y |and )?(\d{1,2}) ?(?:peniques?|pence|p|centimos?|cents?)\b/g, (m, a, c, b) => `${a}.${b.padStart(2, '0')} ${c}`);
  s = s.replace(/(\d+(?:[.,]\d+)?) ?k\b/g, (m, a) => String(parseFloat(a.replace(',', '.')) * 1000));
  return s;
}
function extractAmounts(s) {
  const re = /(£|€)?\s?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)(?!\d)\s?(£|€|libras?\b|pounds?\b|quid\b|pavos\b|euros?\b|eur\b|gbp\b|bucks\b)?/g;
  const out = []; let m;
  while ((m = re.exec(s))) {
    const before = s.slice(Math.max(0, m.index - 12), m.index), after = s.slice(m.index + m[0].length, m.index + m[0].length + 14);
    if (/(dia|el|los|on the|the|every|cada|de cada)\s*$/.test(before) && !m[1] && !m[3] && /^\s*(st|nd|rd|th|de cada|of|del mes|de (enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|\b|$)/.test(after) && /(dia|on the|the|every|cada)\s*$/.test(before)) continue;
    if (/^\s*(%|st\b|nd\b|rd\b|th\b|semanas?|weeks?|meses|months?|dias|days|años|anos|years?|veces|times|x\b)/.test(after) && !m[1] && !m[3]) continue;
    let r = m[2]; const lc = Math.max(r.lastIndexOf('.'), r.lastIndexOf(','));
    if (/[.,]\d{3}$/.test(r) && !/[.,]\d{1,2}$/.test(r)) r = r.replace(/[.,]/g, '');
    else if (lc >= 0) r = r.slice(0, lc).replace(/[.,]/g, '') + '.' + r.slice(lc + 1);
    const v = parseFloat(r); if (!(v > 0)) continue;
    if (/(s&p|s p|sp|ftse|nasdaq|dax|ibex|stoxx|msci|cac|nikkei|russell|world|iphone|ps|xbox|top|covid)\s*$/.test(before) && !m[1] && !m[3]) continue;
    if (v >= 1900 && v <= 2100 && !m[1] && !m[3] && /^\d{4}$/.test(m[2])) continue;
    const c = (m[1] || m[3] || '').trim();
    out.push({v, cur:/€|eur/.test(c) ? 'EUR' : 'GBP', explicit:!!c, raw:m[0], idx:m.index, next:(after.trim().split(' ')[0] || '')});
  }
  return out;
}
function pickAmount(list) {
  if (!list.length) return null;
  const ex = list.filter(a => a.explicit); if (ex.length) return ex[ex.length - 1];
  const real = list.filter(a => !(Number.isInteger(a.v) && a.v <= 12 && /^[a-z]{3,}$/.test(a.next) && !/^(en|de|del|el|la|ayer|hoy|y|and|on|at|for|in|of|al|a|the|today|yesterday|para|por)$/.test(a.next)));
  const pool = real.length ? real : list; return pool[pool.length - 1];
}
const FSYN = {viajes:['viaje', 'viajes', 'vacaciones', 'travel', 'trip', 'trips', 'holiday', 'holidays', 'travel fund'], ahorro:['ahorro', 'ahorros', 'colchon', 'emergencia', 'emergencias', 'fondo de emergencia', 'savings', 'saving', 'emergency fund', 'rainy day', 'cash isa'], inversion:['inversion', 'inversiones', 'investing', 'investment', 'investments', 'stocks isa', 'acciones', 'shares', 'stocks', 'bolsa', 'broker'], regalos:['regalo', 'regalos', 'gift', 'gifts', 'presents'], margen:['margen', 'buffer'], eur:['cuenta en euros', 'fondo en euros', 'mis euros', 'euro account', 'euro savings']};
const BSYN = {food:['comida', 'super', 'supermercado', 'la compra', 'food', 'groceries', 'grocery', 'alimentacion'], leisure:['ocio', 'salir', 'fiesta', 'leisure', 'going out', 'eating out', 'fun'], transport:['transporte', 'transport', 'transporte publico'], buffer:['imprevistos', 'imprevisto', 'otros', 'varios', 'unexpected', 'misc', 'other']};
function targetIndex() {
  const ix = [];
  for (const f of S.funds) { ix.push([nrm(f.name), 'f:' + f.id]); (FSYN[f.id] || []).forEach(w => ix.push([w, 'f:' + f.id])); const a = S.accounts.find(x => x.id === f.account); if (f.id === 'eur' && a) ix.push([nrm(a.name), 'f:eur']); }
  for (const b of S.budgets) { ix.push([nrm(b.name), 'b:' + b.id]); (BSYN[b.id] || []).forEach(w => ix.push([w, 'b:' + b.id])); }
  return ix.filter(x => x[0] && x[0].length > 1).sort((a, b) => b[0].length - a[0].length);
}
const BOXW = '(?:(?:mi|mis|el|la|los|las|my|the|tu|your|nuestro)\\s+)?(?:(?:fondo|bote|deposito|hucha|pot|fund|cuenta|presupuesto|budget|categoria|apartado)\\s+(?:de\\s+|del\\s+|para\\s+|of\\s+|for\\s+|en\\s+)?(?:(?:mis|los|las|la|el)\\s+)?)?';
const FROM_RE = new RegExp('(?:\\bdel?|\\bdesde|\\bfrom|\\bout of|\\boff|\\bquitalo de|\\bsacalo de|\\bwith|\\bcon|\\busing|\\bpaid from|\\bcargo a)\\s+' + BOXW + '$');
const TO_RE = new RegExp('(?:\\ba|\\bal|\\ben|\\bto|\\binto|\\bpara|\\bhacia|\\bin|\\bonto)\\s+' + BOXW + '$');
function findTargets(s) {
  const out = [], taken = [];
  for (const [p, t] of targetIndex()) {
    const re = new RegExp('(^|[^a-z0-9])' + p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[^a-z0-9])', 'g'); let m;
    while ((m = re.exec(s))) {
      const i = m.index + m[1].length, e = i + p.length;
      if (taken.some(([a, b]) => i < b && e > a)) continue;
      taken.push([i, e]);
      const pre = s.slice(Math.max(0, i - 48), i).trimEnd() + ' ';
      const pz = pre.trimEnd() + ' ', mF = pz.match(FROM_RE) || pre.trimEnd().match(FROM_RE), mT = pz.match(TO_RE) || pre.trimEnd().match(TO_RE);
      const role = mF && (!mT || mF.index <= mT.index) ? 'from' : mT ? 'to' : 'any';
      const span = (pre.match(new RegExp('(?:\\bdel?|\\bdesde|\\bfrom|\\bout of|\\bwith|\\bcon|\\busing|\\ba|\\bal|\\ben|\\bto|\\binto|\\bpara|\\bin)\\s+' + BOXW + '$')) || [''])[0];
      out.push({t, i, e, role, phrase:span + p});
    }
  }
  return out.sort((a, b) => a.i - b.i);
}
const tName = t => { const [k, id] = (t || '').split(':'); return k === 'b' ? budget(id)?.name : k === 'f' ? fund(id)?.name : ''; };
const fundAcc = f => accName(f?.account || MAINA());
const stripWords = (s, extra) => s.replace(new RegExp('\\b(' + ['me', 'he', 'ha', 'han', 'hemos', 'mi', 'mis', 'en', 'de', 'del', 'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'por', 'para', 'con', 'al', 'a', 'y', 'que', 'lo', 'le', 'se', 'su', 'sobre', 'i', 'ive', "i've", 'i have', 'spent', 'paid', 'pay', 'on', 'for', 'at', 'the', 'an', 'in', 'of', 'my', 'to', 'with', 'about', 'around', 'and', 'some', 'it', 'gastado', 'gaste', 'gastao', 'pagado', 'pague', 'comprado', 'compre', 'costado', 'costo', 'cuesta', 'vale', 'valio', 'bought', 'got', 'cost', 'costs', 'just', 'today', 'hoy', 'ayer', 'yesterday', 'libras?', 'pounds?', 'quid', 'pavos', 'euros?', 'eur', 'gbp', 'bucks', 'unos', 'aprox', 'aproximadamente', 'roughly', 'like', ...(extra || [])].join('|') + ')\\b', 'g'), ' ').replace(/[£€.,:;'+]/g, ' ').replace(/\s+/g, ' ').trim();
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const restoreWords = (d, raw) => { const ws = String(raw).split(/[\s,;.!?¿¡()]+/).filter(Boolean); return d.split(' ').map(w => ws.find(o => nrm(o) === w) || w).join(' '); };

/* Fechas en la frase */
function takeDate(s) {
  let d = today();
  const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'], MON = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  let m = s.match(/\b(?:el\s+)?(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/) || s.match(/\b(?:on\s+)?(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december)\b/);
  if (m) { const mo = Math.max(MES.indexOf(m[2]), MON.indexOf(m[2])); const x = new Date(d.getFullYear(), mo, +m[1]); if (x > d) x.setFullYear(x.getFullYear() - 1); return {d:x, s:s.replace(m[0], ' ')}; }
  m = s.match(/\b(?:el\s+)?(?:dia\s+)(\d{1,2})\b|\bel\s+(\d{1,2})(?!\s*(?:€|£|e\b|euros?|libras?|pounds?|[.,]\d))\b|\bon the (\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b/);
  if (m) { const n = +(m[1] || m[2] || m[3] || m[4]); if (n >= 1 && n <= 31) { const x = new Date(d.getFullYear(), d.getMonth(), n); if (x > d) x.setMonth(x.getMonth() - 1); return {d:x, s:s.replace(m[0], ' ')}; } }
  if (/\b(anteayer|antes de ayer|day before yesterday)\b/.test(s)) return {d:addDays(d, -2), s:s.replace(/\b(anteayer|antes de ayer|(the )?day before yesterday)\b/, ' ')};
  if (/\b(ayer|yesterday|anoche|last night)\b/.test(s)) return {d:addDays(d, -1), s:s.replace(/\b(ayer|yesterday|anoche|last night)\b/, ' ')};
  m = s.match(/\bhace (\d+|un|una) (dias?|semanas?)\b|\b(\d+|a|one) (days?|weeks?) ago\b/);
  if (m) { const n = parseInt(m[1] || m[3]) || 1, u = m[2] || m[4]; return {d:addDays(d, -n * (/sem|week/.test(u) ? 7 : 1)), s:s.replace(m[0], ' ')}; }
  s = s.replace(/\b(hoy|today|esta manana|esta tarde|this morning|this afternoon|tonight|esta noche)\b/, ' ');
  const DN = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'], DE = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  for (let i = 0; i < 7; i++) { const r = new RegExp('\\b(?:el\\s+|on\\s+|last\\s+|este\\s+|el pasado\\s+)?(' + DN[i] + '|' + DE[i] + ')( pasado)?\\b'); if (r.test(s)) { const back = (d.getDay() - i + 7) % 7; return {d:addDays(d, -back), s:s.replace(r, ' ')}; } }
  return {d, s};
}

/* Gastos */
function parsePhrase(text) {
  const items = [], pre = prep(text);
  const parts = pre.split(/\s*(?:,(?!\d)|;|\by\b|\be\b|\band\b|\+|\bplus\b|\bademas\b|\btambien\b)\s*(?=[^;]*\d)/).filter(p => /\d/.test(p));
  for (const p of (parts.length ? parts : [pre])) {
    const dt = takeDate(' ' + p + ' '); let s = dt.s;
    const a = pickAmount(extractAmounts(s)); if (!a) continue;
    s = s.slice(0, a.idx) + ' ' + s.slice(a.idx + a.raw.length);
    const tg = findTargets(s);
    const pick = tg.find(x => x.role === 'from' && x.t[0] === 'f') || tg.find(x => x.t[0] === 'b' && x.role !== 'from') || tg.find(x => x.t[0] === 'f' && x.role === 'any' && /\b(fondo|bote|deposito|hucha|pot|fund)\b/.test(s));
    let rest = s; if (pick) rest = rest.replace(pick.phrase, ' ');
    let desc = stripWords(rest, ['fondo', 'bote', 'deposito', 'hucha', 'pot', 'fund', 'gasto', 'gastos', 'expense', 'sacado', 'quitado', 'retirado', 'cargado', 'tienes', 'quitar', 'quita', 'quitalo', 'saca', 'sacalo', 'descuenta', 'apunta', 'apuntame', 'anota', 'pon', 'ponme', 'log', 'add', 'put', 'from', 'out', 'off', 'using', 'desde', 'tengo', 'que', 'nuevo', 'nueva']).replace(/\b\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (desc.length > 40) desc = desc.split(' ').slice(0, 5).join(' ');
    const c = pick ? {t:pick.t, sure:true} : categorize(desc || p);
    desc = restoreWords(desc, text);
    items.push({id:uid(), amount:a.v, cur:a.cur, date:ymd(dt.d), desc:cap(desc) || (pick ? tName(pick.t) : ''), t:c.t, sure:c.sure, on:true});
  }
  return items;
}

/* Acciones con confirmación y deshacer */
let ACTP = null, ASK = null, SNAP = null, SNAPT = 0, BATCHT = 0;
function propose(html, run, opts = {}) {
  ACTP = {run, reFrom:opts.reFrom};
  say(`<div class="rcard"><div style="padding:2px 4px 8px">${html}</div><div class="row" style="gap:8px"><button class="btn sm ghost" data-act="rNo">${L('Cancelar', 'Cancel')}</button><button class="btn sm" data-act="rYes" style="flex:1">${opts.ok || L('Sí, hazlo', 'Yes, do it')}</button></div></div>`, {acard:true});
}
function runAct() {
  if (!ACTP) return false;
  const a = ACTP; ACTP = null;
  SNAP = JSON.stringify(S); SNAPT = Date.now();
  const msg = a.run(); save();
  const last = [...CHAT].reverse().find(m => m.acard); if (last) { last.acard = false; last.html = `<div class="rcard done">${icon('check')} ${L('Hecho', 'Done')}</div>`; }
  if (msg) say(msg + ` <span class="xs mute">${L('Si me he equivocado, di "deshacer".', 'If I got it wrong, say "undo".')}</span>`);
  return true;
}
function cancelAct() { const last = [...CHAT].reverse().find(m => m.acard); if (last) { last.acard = false; last.html = `<span class="mute">${L('Cancelado.', 'Cancelled.')}</span>`; } ACTP = null; }
function ask(q, need, cont) { ASK = {need, cont}; say(q); }

/* Movimientos sobre fondos */
const fundTx = (f, amount, cur, desc, date) => { const x = {id:uid(), date:date || ymd(today()), ts:Date.now(), amount, cur, cat:null, fund:f.id, desc, via:'ramon'}; applyFundEffect(x); S.tx.push(x); return x; };
const addToFund = (f, v, cur) => { f.balance = round2(+f.balance + (f.cur === cur ? v : fromGBP(toGBP(v, cur), f.cur))); };
const moveFunds = (a, b, v) => { a.balance = round2(+a.balance - v); b.balance = round2(+b.balance + fromGBP(toGBP(v, a.cur), b.cur)); };
const fixedKind = n => /alquiler|rent|hipoteca|mortgage|council|luz|gas|agua|electric|energy|water|facturas|bills|comunidad|seguro de hogar|home/.test(n) ? 'home' : /movil|phone|internet|fibra|broadband|wifi|vodafone|o2|ee\b|three|giffgaff|lebara|virgin|sky/.test(n) ? 'phone' : /tfl|oyster|abono|bus|tren|train|railcard|coche|car|seguro del coche|parking/.test(n) ? 'transport' : /netflix|spotify|disney|prime|hbo|max|youtube|apple|icloud|google|chatgpt|claude|suscrip|subscri|patreon|audible|kindle|xbox|playstation|ps plus|gym|gimnasio|puregym/.test(n) ? 'sub' : 'other';
const findFixed = s => { let best = null; for (const f of S.fixed) { const k = nrm(f.name); if (k && (new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(s) || k.split(' ').some(w => w.length > 3 && new RegExp('\\b' + w + '\\b').test(s))) && (!best || k.length > nrm(best.name).length)) best = f; } return best; };
const periodOf = s => /\b(a la semana|semanal|cada semana|por semana|weekly|a week|per week|every week)\b/.test(s) ? 'w' : /\b(al ano|anual|cada ano|por ano|yearly|a year|per year|annual|annually|every year)\b/.test(s) ? 'y' : 'm';
const perMonth = (v, p) => p === 'w' ? round2(v * 52 / 12) : p === 'y' ? round2(v / 12) : v;
const dayIn = s => { const m = s.match(/\b(?:el\s+)?dia\s+(\d{1,2})\b|\blos\s+(\d{1,2})\b|\bon the (\d{1,2})(?:st|nd|rd|th)?\b|\b(\d{1,2})(?:st|nd|rd|th)\b|\bcada (\d{1,2}) del mes\b/); const n = m ? +(m[1] || m[2] || m[3] || m[4] || m[5]) : 0; return n >= 1 && n <= 31 ? n : 0; };
const cleanName = (s, extra) => cap(stripWords(s.replace(/\b(?:el\s+)?dia\s+\d{1,2}\b|\bon the \d{1,2}(st|nd|rd|th)?\b|\b\d{1,2}(st|nd|rd|th)\b|\bcada \d{1,2} del mes\b/g, ' ').replace(/\b\d+(?:[.,]\d+)?\b/g, ' '), ['gasto', 'gastos', 'fijo', 'fijos', 'nuevo', 'nueva', 'tengo', 'have', 'new', 'fixed', 'cost', 'expense', 'bill', 'recurring', 'mensual', 'mes', 'month', 'monthly', 'a', 'per', 'cada', 'every', 'semana', 'week', 'weekly', 'ano', 'year', 'yearly', 'anual', 'al', 'crea', 'crear', 'anade', 'add', 'create', 'apunta', 'pon', 'ponme', 'suscripcion', 'suscrito', 'subscription', 'subscribed', 'domiciliacion', 'direct', 'debit', 'standing', 'order', 'cuota', 'recibo', 'pago', 'pagare', 'pagar', 'voy', 'empiezo', 'empezado', 'started', 'starting', 'que', 'es', 'is', 'called', 'llamado', 'llama', 'dia', 'day', 'which', 'cobran', 'charge', 'charges', 'todos', 'los', 'meses', 'months', 'fondo', 'bote', 'hucha', 'fund', 'pot', 'objetivo', 'target', 'goal', 'meta', 'quiero', 'want', 'ahorrar', 'save', 'saving', 'abre', 'open', ...(extra || [])]).replace(/\s+/g, ' ').trim());

function smart(raw) {
  const s = prep(raw), n = nrm(raw);
  const AM = extractAmounts(s), A = pickAmount(AM);
  const yes = /^(si|vale|ok|okay|okey|dale|venga|confirmo|confirmar|confirma|correcto|claro|perfecto|hazlo|adelante|guardalo|guarda|guardar|apuntalo|yes|yep|yeah|yup|sure|confirm|do it|go ahead|sounds good|correct|right|save it|save)\b/.test(n) && n.split(' ').length <= 4;
  const no = /^(no|nop|cancela|cancelar|cancelalo|nada|olvidalo|olvida|dejalo|da igual|borra lo que|cancel|nope|stop|forget it|never mind|nevermind|forget)\b/.test(n) && n.split(' ').length <= 6;
  if (ACTP && yes) { runAct(); return true; }
  if (ACTP?.reFrom && !A) { const fr = findTargets(n).find(x => x.t[0] === 'f' && x.role === 'from'); if (fr) { const r = ACTP.reFrom; cancelAct(); r(fund(fr.t.slice(2))); return true; } }
  if (ACTP && no) { cancelAct(); say(L('Vale, no hago nada.', 'OK, I won\'t do anything.')); return true; }
  if (pending && yes && !ACTP) { const miss = pending.items.find(x => x.on && !x.t); if (miss) { say(L(`Primero dime dónde va <b>${esc(miss.desc || 'el gasto')}</b>: "comida", "ocio", "imprevistos", "del fondo de regalos"…`, `First tell me where <b>${esc(miss.desc || 'it')}</b> goes: "food", "leisure", "unexpected", "from my gifts fund"…`)); return true; } savePending(); return true; }
  if (ASK) {
    const q = ASK; ASK = null;
    if (no) { say(L('Vale, lo dejamos.', 'OK, let\'s leave it.')); return true; }
    const restW = stripWords(s.replace(/\d+(?:[.,]\d+)?/g, ' '), ['al', 'mes', 'month', 'a', 'unos', 'about', 'fueron', 'fue', 'was', 'it', 'eran', 'son', 'es', 'cuesta', 'costo', 'week', 'semana', 'year', 'ano']).split(' ').filter(Boolean);
    if (q.need === 'amount' && A && restW.length <= 2) { q.cont(A); return true; }
    if (q.need === 'fund') { const t = findTargets(n).find(x => x.t[0] === 'f'); if (t) { q.cont(fund(t.t.slice(2))); return true; } }
    if (q.need === 'target') { const t = findTargets(n)[0]; if (t) { q.cont(t.t); return true; } }
    if (q.need === 'text' && !A && n.split(' ').length <= 6) { q.cont(cap(raw.trim())); return true; }
    if (q.need === 'amountopt') { q.cont(A || null); return true; }
  }
  if (no && pending && !ACTP) { const last = [...CHAT].reverse().find(m => m.card); if (last) { last.card = false; last.html = `<span class="mute">${L('Cancelado.', 'Cancelled.')}</span>`; } pending = null; say(L('Vale, no lo guardo.', 'OK, I won\'t save it.')); return true; }
  if (no && !pending) { say(L('Vale.', 'OK.')); return true; }
  if (ACTP) cancelAct();
  const T = findTargets(n), F = T.filter(x => x.t[0] === 'f'), B = T.filter(x => x.t[0] === 'b');
  const from = F.find(x => x.role === 'from'), to = F.find(x => x.role === 'to') || F.find(x => x !== from && x.role === 'any');
  const q = /^(cuanto|cuanta|cuantos|que|donde|cuando|como|how|what|where|when|which|do i|did i|have i|is|are)\b/.test(n) || /\?/.test(raw);

  // Preguntas
  if ((q || /^(mis|my|list|lista|ver|show|ensename|show me)\b/.test(n) || /^(gastos fijos|fixed costs|suscripciones|subscriptions)$/.test(n)) && !A) {
    if (/(cuando cobro|cuanto falta para (cobrar|la nomina)|proxim[ao] (nomina|cobro)|when (do i get paid|is payday|s payday|is my next pay)|next payday|how long until payday|days until payday)/.test(n)) {
      const [, e] = cycleRange(curKey()), dd = dayDiff(today(), addDays(e, 1));
      say(L(`Cobras el <b>${fmtDay(addDays(e, 1))}</b>, dentro de ${dd} ${dd === 1 ? 'día' : 'días'}. Esperas unos <b>${money(payslip(addKey(curKey(), 1)).net)}</b> netos.`, `You get paid on <b>${fmtDay(addDays(e, 1))}</b>, in ${dd} ${dd === 1 ? 'day' : 'days'}. You should get about <b>${money(payslip(addKey(curKey(), 1)).net)}</b> net.`)); return true;
    }
    if (/(gastos fijos|mis fijos|suscripciones|fixed costs|fixed expenses|my bills|subscriptions|direct debits)/.test(n) && !/(nuevo|nueva|crea|anade|new|add|create|quita|borra|cancel|remove|delete)/.test(n)) {
      const fx = S.fixed.filter(f => f.active !== false);
      say(fx.length ? L('Tus gastos fijos:', 'Your fixed costs:') + '<br>' + fx.map(f => `${esc(f.name)}: <b>${money(+f.amount, f.cur, true)}</b> <span class="xs mute">${L('día', 'day')} ${f.day}</span>`).join('<br>') + `<br>${L('Total al mes', 'Total per month')}: <b>${money(fixedTotal())}</b>` : L('No tienes gastos fijos. Dime por ejemplo "nuevo gasto fijo Netflix 10,99 el día 5".', 'You have no fixed costs. Tell me something like "new fixed cost Netflix 10.99 on the 5th".')); return true;
    }
    if (/(he gastado|llevo gastado|gaste|me he gastado|spent|spend|did i spend|have i spent)/.test(n)) {
      const per = /(hoy|today)/.test(n) ? 'd' : /(ayer|yesterday)/.test(n) ? 'y' : /(semana|week)/.test(n) ? 'w' : 'm';
      const t0 = today(), inP = x => { const d = parseYMD(x.date); return per === 'd' ? ymd(d) === ymd(t0) : per === 'y' ? ymd(d) === ymd(addDays(t0, -1)) : per === 'w' ? dayDiff(d, t0) >= 0 && dayDiff(d, t0) < 7 : inCycle(x, curKey()); };
      const tg = T[0], list = S.tx.filter(x => !x.adj && inP(x) && (!tg || (tg.t[0] === 'b' ? x.cat === tg.t.slice(2) : x.fund === tg.t.slice(2))) && (tg || x.cat));
      const tot = sum(list.map(x => toGBP(+x.amount, x.cur)));
      const pl = {d:L('hoy', 'today'), y:L('ayer', 'yesterday'), w:L('en los últimos 7 días', 'in the last 7 days'), m:L('en este ciclo', 'this pay cycle')}[per];
      say(L(`Has gastado <b>${money(tot, 'GBP', true)}</b> ${tg ? 'en ' + esc(tName(tg.t)) + ' ' : ''}${pl}`, `You've spent <b>${money(tot, 'GBP', true)}</b> ${tg ? 'on ' + esc(tName(tg.t)) + ' ' : ''}${pl}`) + (list.length ? ` (${list.length} ${L(list.length === 1 ? 'movimiento' : 'movimientos', list.length === 1 ? 'transaction' : 'transactions')}).` : '.')); return true;
    }
    if (F.length || B.length) {
      const tg = F[0] || B[0], [k, id] = tg.t.split(':');
      if (k === 'f') { const f = fund(id); say(L(`En <b>${esc(f.name)}</b> tienes <b>${money(+f.balance, f.cur, true)}</b>${f.target ? ` de un objetivo de ${money(f.target, f.cur)}` : ''}. Recibe ${money(+f.alloc || 0, f.cur)} al mes.`, `<b>${esc(f.name)}</b> has <b>${money(+f.balance, f.cur, true)}</b>${f.target ? ` out of a ${money(f.target, f.cur)} target` : ''}. It gets ${money(+f.alloc || 0, f.cur)} a month.`)); return true; }
      const pr = projection(curKey()), r = pr.rows.find(x => x.b.id === id);
      if (r) { say(L(`De <b>${esc(r.b.name)}</b> te quedan <b>${money(Math.max(0, r.est - r.spent))}</b> este ciclo (llevas ${money(r.spent)} de ${money(r.est)}).`, `You have <b>${money(Math.max(0, r.est - r.spent))}</b> left in <b>${esc(r.b.name)}</b> this cycle (${money(r.spent)} of ${money(r.est)} spent).`)); return true; }
    }
  }

  // Corrección del último gasto: "quítalo del fondo de viajes", "ponlo en ocio", "eso era de regalos"
  if (!A && T.length && /\b(quita|quitalo|quitala|quitar|sacalo|sacala|saca|descuenta|descuentalo|cargalo|cargala|carga|restalo|resta|ponlo|ponla|pon|pasalo|pasala|cambialo|cambiala|muevelo|muevela|metelo|apuntalo|era|eran|es de|va a|va en|son de|lo de|eso|esto|it was|that was|it s|its|should be|take it|take that|charge it|put it|put that|move it|move that|change it|from|out of|instead)\b/.test(n)) {
    const tg = from || to || B[0] || F[0];
    if (pending?.items?.length) {
      const its = pending.items.filter(x => x.on); its.forEach(x => { x.t = tg.t; x.sure = true; }); refreshCard();
      say(L(`Cambiado: ${its.length === 1 ? 'lo apunto' : 'los apunto'} en <b>${esc(tName(tg.t))}</b>. Pulsa Guardar o di "sí".`, `Changed: I'll put ${its.length === 1 ? 'it' : 'them'} in <b>${esc(tName(tg.t))}</b>. Tap Save or say "yes".`)); return true;
    }
    const last = (lastBatch || []).map(id => S.tx.find(x => x.id === id)).filter(Boolean);
    const pool = last.length ? last : S.tx.filter(x => x.via === 'ramon' && Date.now() - (x.ts || 0) < 864e5).slice(-1);
    if (pool.length) {
      const [k, id] = tg.t.split(':'), lbl = pool.map(x => `${esc(x.desc || L('Gasto', 'Expense'))} (${money(+x.amount, x.cur, true)})`).join(', ');
      propose(L(`¿Muevo ${lbl} a <b>${esc(tName(tg.t))}</b>${k === 'f' ? ` y lo descuento de ese fondo` : ''}?`, `Move ${lbl} to <b>${esc(tName(tg.t))}</b>${k === 'f' ? ` and take it from that fund` : ''}?`), () => {
        pool.forEach(x => { undoFundEffect(x); delete x.fundAmt; x.cat = k === 'b' ? id : null; x.fund = k === 'f' ? id : null; applyFundEffect(x); });
        return k === 'f' ? L(`Listo. ${esc(fund(id).name)} se queda en <b>${money(+fund(id).balance, fund(id).cur, true)}</b>.`, `Done. ${esc(fund(id).name)} now has <b>${money(+fund(id).balance, fund(id).cur, true)}</b>.`) : L(`Listo, ahora cuenta en ${esc(tName(tg.t))}.`, `Done, it now counts under ${esc(tName(tg.t))}.`);
      }); return true;
    }
    if (/^(ponlo|ponla|pasalo|cambialo|quitalo|sacalo|cargalo|eso|esto|it|that|put it|move it|take it|charge it)\b/.test(n)) { say(L('No tengo ningún gasto reciente que cambiar. Dime el gasto entero, por ejemplo "cena 30 de ocio".', 'I don\'t have a recent expense to change. Tell me the whole thing, e.g. "dinner 30 from leisure".')); return true; }
  }

  const fixedW = /\b(gastos? fijos?|fijo|fijos|suscripcion|suscripciones|me he suscrito|me he apuntado|domiciliacion|domiciliado|recibo|cuota|fixed (cost|expense|bill|payment)s?|recurring|subscription|subscribed|signed up|direct debit|standing order|membership)\b/.test(n);
  const monthlyW = /\b(al mes|cada mes|todos los meses|mensual|mensuales|a la semana|cada semana|semanal|al ano|anual|a month|per month|every month|monthly|a week|per week|weekly|a year|per year|yearly|annual)\b/.test(n);
  const delW = /\b(quita|quitar|quitame|borra|borrar|elimina|eliminar|cancela|cancelar|he cancelado|cancelado|ya no pago|ya no tengo|me he dado de baja|me di de baja|dado de baja|remove|delete|cancel|cancelled|canceled|stop paying|no longer (pay|have)|unsubscribed|got rid of)\b/.test(n);
  const ff = findFixed(n);

  // Gastos fijos: borrar
  if (ff && delW && !A) { propose(L(`¿Quito el gasto fijo <b>${esc(ff.name)}</b> (${money(+ff.amount, ff.cur, true)} al mes)?`, `Remove the fixed cost <b>${esc(ff.name)}</b> (${money(+ff.amount, ff.cur, true)} a month)?`), () => { S.fixed = S.fixed.filter(x => x !== ff); return L(`He quitado ${esc(ff.name)}. Ahora tus fijos suman <b>${money(fixedTotal())}</b> al mes, y lo que sobra se reparte en tus fondos.`, `I've removed ${esc(ff.name)}. Your fixed costs are now <b>${money(fixedTotal())}</b> a month, and the difference goes to your funds.`); }); return true; }
  // Gastos fijos: cambiar importe
  if (ff && A && /\b(ahora|sube|subido|baja|bajado|cuesta|vale|pasa a|cambia|cambiado|actualiza|now|costs|cost|goes up|went up|gone up|increase|increased|raise|raised|lower|lowered|change|changed|update|is)\b/.test(n) && !/\b(nuevo|nueva|new)\b/.test(n)) {
    const v = perMonth(A.v, periodOf(n));
    propose(L(`¿Cambio <b>${esc(ff.name)}</b> de ${money(+ff.amount, ff.cur, true)} a <b>${money(v, A.explicit ? A.cur : ff.cur, true)}</b> al mes?`, `Change <b>${esc(ff.name)}</b> from ${money(+ff.amount, ff.cur, true)} to <b>${money(v, A.explicit ? A.cur : ff.cur, true)}</b> a month?`), () => { ff.prevAmount = +ff.amount; ff.changedAt = ymd(today()); ff.amount = v; if (A.explicit) ff.cur = A.cur; return L(`Actualizado. Tus fijos suman ahora <b>${money(fixedTotal())}</b> al mes.`, `Updated. Your fixed costs now add up to <b>${money(fixedTotal())}</b> a month.`); }); return true;
  }
  if (!ff && A && /\b(ahora cuesta|ahora vale|ha subido a|sube a|now costs|now cost|went up to|has gone up to|goes up to)\b/.test(n)) {
    const nm = cleanName(s, ['ahora', 'cuesta', 'vale', 'subido', 'sube', 'now', 'costs', 'went', 'gone', 'goes', 'up', 'has']);
    if (nm) { const v = perMonth(A.v, periodOf(n)), dd = dayIn(n) || today().getDate(); propose(L(`No tenía <b>${esc(nm)}</b> en tus gastos fijos. ¿Lo añado con <b>${money(v, A.cur, true)}</b> al mes, el día ${dd}?`, `I didn't have <b>${esc(nm)}</b> in your fixed costs. Add it at <b>${money(v, A.cur, true)}</b> a month, on day ${dd}?`), () => { S.fixed.push({id:uid(), name:nm, amount:v, cur:A.cur, day:dd, account:MAINA(), kind:fixedKind(nrm(nm)), active:true}); return L(`Añadido. Tus fijos suman <b>${money(fixedTotal())}</b> al mes.`, `Added. Your fixed costs add up to <b>${money(fixedTotal())}</b> a month.`); }); return true; }
  }
  // Gastos fijos: crear
  const createW = /\b(nuevo|nueva|crea|crear|anade|anadir|apunta|pon|ponme|tengo|empiezo|empezado|voy a pagar|pago|new|add|create|set up|i have|i pay|i ll pay|starting|started)\b/.test(n);
  if ((fixedW && !(B.length && /presupuesto|budget/.test(n))) || (monthlyW && createW && !F.length && !B.length && !/presupuesto|budget|ahorr|sav/.test(n) && A)) {
    const p = periodOf(n), day = dayIn(n);
    const build = (name, am) => {
      const v = perMonth(am.v, p), dd = day || today().getDate(), kind = fixedKind(nrm(name));
      propose(L(`Nuevo gasto fijo: <b>${esc(name)}</b>, <b>${money(v, am.cur, true)}</b> al mes${p !== 'm' ? ` (${money(am.v, am.cur, true)} ${p === 'w' ? 'a la semana' : 'al año'})` : ''}, el día ${dd}, desde ${esc(accName(MAINA()))}.${day ? '' : ' <span class="xs mute">Si se cobra otro día, dímelo después.</span>'}`, `New fixed cost: <b>${esc(name)}</b>, <b>${money(v, am.cur, true)}</b> a month${p !== 'm' ? ` (${money(am.v, am.cur, true)} ${p === 'w' ? 'a week' : 'a year'})` : ''}, on day ${dd}, from ${esc(accName(MAINA()))}.${day ? '' : ' <span class="xs mute">If it goes out on another day, tell me afterwards.</span>'}`), () => {
        S.fixed.push({id:uid(), name, amount:v, cur:am.cur, day:dd, account:MAINA(), kind, active:true});
        return L(`Añadido. Tus fijos suman <b>${money(fixedTotal())}</b> al mes y ya lo he tenido en cuenta en tu reparto y tu previsión.`, `Added. Your fixed costs add up to <b>${money(fixedTotal())}</b> a month, and your split and forecast already include it.`);
      });
    };
    const name = cleanName(s);
    const go = am => name ? build(name, am) : ask(L('¿Cómo se llama ese gasto fijo?', 'What\'s that fixed cost called?'), 'text', nm => build(nm, am));
    if (A) go(A); else ask(L(`¿Cuánto es${name ? ' ' + esc(name) : ''} y cada cuánto? Por ejemplo "12,99 al mes".`, `How much is${name ? ' ' + esc(name) : ' it'} and how often? For example "12.99 a month".`), 'amount', am => go(am));
    return true;
  }

  // Presupuestos: "sube el presupuesto de ocio a 300"
  if (B.length && A && /\b(presupuesto|budget|limite|limit|como mucho|maximo|max|at most|no mas de)\b/.test(n)) {
    const b = budget(B[0].t.slice(2)), v = perMonth(A.v, periodOf(n));
    propose(L(`¿Pongo el presupuesto de <b>${esc(b.name)}</b> en <b>${money(v)}</b> al mes (ahora ${money(b.est)})?`, `Set your <b>${esc(b.name)}</b> budget to <b>${money(v)}</b> a month (now ${money(b.est)})?`), () => { b.est = v; return L(`Hecho. Lo que cambie se ajusta en tu fondo de ${esc(fund(S.settings.extraTo)?.name || 'Ahorro')}.`, `Done. The difference is adjusted in your ${esc(fund(S.settings.extraTo)?.name || 'Savings')} fund.`); }); return true;
  }

  // Crear un fondo: "crea un fondo para el coche de 3000"
  if (/\b(crea|crear|creame|abre|abrir|nuevo|nueva|quiero|monta|hazme|create|new|open|start|set up|make)\b/.test(n) && /\b(fondo|bote|hucha|fund|pot|objetivo|meta|goal)\b/.test(n) && !to && !from) {
    const tgt = A, al = AM.find(x => x !== A && x.v) || null, nm0 = cleanName(s, ['para', 'el', 'for', 'of', 'de']);
    const build = name => {
      const mon = monthlyW ? (al || A) : null, target = monthlyW && !al ? 0 : tgt?.v || 0;
      propose(L(`Nuevo fondo <b>${esc(name)}</b>${target ? `, objetivo <b>${money(target)}</b>` : ''}${mon ? `, ${money(mon.v)} al mes` : ''}.`, `New fund <b>${esc(name)}</b>${target ? `, target <b>${money(target)}</b>` : ''}${mon ? `, ${money(mon.v)} a month` : ''}.`), () => {
        S.funds.push({id:'f' + uid(), name, icon:'other', color:PALETTE[S.funds.length % PALETTE.length], alloc:mon ? mon.v : 0, balance:0, cur:'GBP', target, account:fund('ahorro')?.account || MAINA(), kind:'save'});
        return L(`Creado. Lo tienes en Fondos${mon ? '' : '; dime "pon 100 al mes en ' + esc(name) + '" para que reciba dinero cada mes'}.`, `Created. It's in Funds${mon ? '' : '; say "put 100 a month into ' + esc(name) + '" so it gets money every month'}.`);
      });
    };
    if (nm0) build(nm0); else ask(L('¿Para qué es el fondo? Dime un nombre.', 'What\'s the fund for? Give me a name.'), 'text', build);
    return true;
  }

  // Aportación mensual: "pon 100 al mes en viajes"
  if (monthlyW && A && (to || F[0]) && !/\b(gasto|gastado|spent|spend)\b/.test(n)) {
    const f = fund((to || F[0]).t.slice(2)), v = perMonth(A.v, periodOf(n));
    propose(L(`¿Pongo <b>${money(v, f.cur)}</b> al mes en <b>${esc(f.name)}</b> (ahora ${money(+f.alloc || 0, f.cur)})?`, `Put <b>${money(v, f.cur)}</b> a month into <b>${esc(f.name)}</b> (now ${money(+f.alloc || 0, f.cur)})?`), () => { f.alloc = v; const u = unassigned(planKey()); return L(`Hecho. ${u < -1 ? `Ojo: ahora repartes ${money(-u)} más de lo que cobras; baja otro fondo.` : `Te quedan ${money(Math.max(0, u))} sin repartir, que van a ${esc(fund(S.settings.extraTo)?.name || 'Ahorro')}.`}`, `Done. ${u < -1 ? `Careful: you're now assigning ${money(-u)} more than you earn; lower another fund.` : `${money(Math.max(0, u))} is left unassigned and goes to ${esc(fund(S.settings.extraTo)?.name || 'Savings')}.`}`); }); return true;
  }

  // Invertir: "he invertido 200 en acciones de Apple"
  if (/\b(invertido|invierto|invertir|inverti|invertimos|he comprado acciones|compre acciones|comprado acciones|acciones de|fondo indexado|etf|invested|invest|investing in|bought (some )?(shares|stocks|etfs?)|put .* (in|into) (stocks|shares|the market))\b/.test(n) && A) {
    const inv = fund('inversion') || S.funds.find(f => f.kind === 'invest');
    const what = (raw.replace(/\s+(con|with|from|de mis|de mi|desde|using|out of)\b.*$/i, '').match(/\b(?:acciones de|en acciones de|shares (?:of|in)|stock in|en el|en la|en|in|into)\s+([A-Za-z][\w.&' -]{1,24})$/i) || [])[1]?.trim().replace(/^(acciones|shares|stocks|bolsa|the|el|la)\s*/i, '') || '';
    const src = from && from.t.slice(2) !== inv?.id ? fund(from.t.slice(2)) : null;
    const done = sf => {
      if (!inv) { say(L('No tienes un fondo de Inversión. Créalo en Fondos y vuelve a decírmelo.', 'You don\'t have an Investing fund. Create it in Funds and tell me again.')); return; }
      if (sf && sf !== inv) propose(L(`¿Paso <b>${money(A.v, A.cur, true)}</b> de <b>${esc(sf.name)}</b> a <b>${esc(inv.name)}</b>${what ? ` (invertido en ${esc(what)})` : ''}?`, `Move <b>${money(A.v, A.cur, true)}</b> from <b>${esc(sf.name)}</b> to <b>${esc(inv.name)}</b>${what ? ` (invested in ${esc(what)})` : ''}?`), () => { moveFunds(sf, inv, sf.cur === A.cur ? A.v : fromGBP(toGBP(A.v, A.cur), sf.cur)); (S.invLog ||= []).push({date:ymd(today()), amount:A.v, cur:A.cur, what}); return L(`Hecho. ${esc(sf.name)}: ${money(+sf.balance, sf.cur, true)} · ${esc(inv.name)}: <b>${money(+inv.balance, inv.cur, true)}</b>.`, `Done. ${esc(sf.name)}: ${money(+sf.balance, sf.cur, true)} · ${esc(inv.name)}: <b>${money(+inv.balance, inv.cur, true)}</b>.`); });
      else propose(L(`Apunto que has invertido <b>${money(A.v, A.cur, true)}</b>${what ? ` en ${esc(what)}` : ''} con el dinero de <b>${esc(inv.name)}</b>. El dinero sigue siendo tuyo (ahora en acciones), así que el fondo no baja.`, `I'll log that you invested <b>${money(A.v, A.cur, true)}</b>${what ? ` in ${esc(what)}` : ''} with the money in <b>${esc(inv.name)}</b>. It's still your money (now in shares), so the fund doesn't go down.`), () => { (S.invLog ||= []).push({date:ymd(today()), amount:A.v, cur:A.cur, what}); return L(`Apuntado. Si quieres ver su valor en directo, añádela en Mercados → Tus acciones.`, `Logged. To see its live value, add it in Markets → Your shares.`); });
    };
    if (src || from?.t.slice(2) === inv?.id) done(src || inv);
    else ask(L(`¿De dónde ha salido el dinero? Dime "de Inversión" si ya estaba en tu cuenta de inversión, o "de Ahorro" (u otro fondo) si lo has sacado de ahí.`, `Where did the money come from? Say "from Investing" if it was already in your investment account, or "from Savings" (or another fund) if you took it from there.`), 'fund', f => done(f));
    return true;
  }

  // Mover entre fondos: "mueve 100 de ahorro a viajes"
  if (A && from && to && from.t !== to.t && to.t[0] === 'f' && from.t[0] === 'f' || A && to?.t[0] === 'f' && /\b(mueve|mover|muevo|movido|pasa|pasar|paso|pasado|transfiere|transferir|transferido|traspasa|traspaso|traslada|move|moved|transfer|transferred|shift|shifted)\b/.test(n)) {
    const b = fund(to.t.slice(2));
    const go = a => { if (a === b) { say(L('El origen y el destino son el mismo fondo.', 'That\'s the same fund twice.')); return; } propose(L(`¿Muevo <b>${money(A.v, a.cur, true)}</b> de <b>${esc(a.name)}</b> a <b>${esc(b.name)}</b>?`, `Move <b>${money(A.v, a.cur, true)}</b> from <b>${esc(a.name)}</b> to <b>${esc(b.name)}</b>?`), () => { moveFunds(a, b, A.v); return L(`Movido. ${esc(a.name)}: ${money(+a.balance, a.cur, true)} · ${esc(b.name)}: <b>${money(+b.balance, b.cur, true)}</b>.`, `Moved. ${esc(a.name)}: ${money(+a.balance, a.cur, true)} · ${esc(b.name)}: <b>${money(+b.balance, b.cur, true)}</b>.`); }); };
    if (from && from.t[0] === 'f') go(fund(from.t.slice(2))); else ask(L(`¿De qué fondo saco los ${money(A.v, A.cur, true)}?`, `Which fund should the ${money(A.v, A.cur, true)} come from?`), 'fund', go);
    return true;
  }

  // Poner el saldo de un fondo: "tengo 1500 en ahorro", "el fondo de viajes tiene 300"
  if (A && F.length && /\b(tengo|hay|tiene|tienen|ahora tengo|me quedan|quedan|el saldo|saldo|balance|i have|i ve got|ive got|there s|has|have got|is at|stands at|real)\b/.test(n) && !/\b(gastado|gaste|pagado|pague|comprado|spent|paid|bought|metido|anade|ingresado|added|put)\b/.test(n)) {
    const f = fund(F[0].t.slice(2)), v = A.cur === f.cur || !A.explicit ? A.v : fromGBP(toGBP(A.v, A.cur), f.cur);
    propose(L(`¿Ajusto el saldo de <b>${esc(f.name)}</b> a <b>${money(v, f.cur, true)}</b>? (ahora pone ${money(+f.balance, f.cur, true)})`, `Set <b>${esc(f.name)}</b> to <b>${money(v, f.cur, true)}</b>? (it shows ${money(+f.balance, f.cur, true)} now)`), () => { f.balance = round2(v); return L(`Hecho, ${esc(f.name)} tiene ahora ${money(v, f.cur, true)}.`, `Done, ${esc(f.name)} now has ${money(v, f.cur, true)}.`); }); return true;
  }

  // Meter dinero en un fondo o ingresos extra: "he metido 100 en ahorro", "me han regalado 50", "me han devuelto 20"
  const inW = /\b(he metido|metido|meto|mete|metele|anade|anadele|anadir|suma|sumale|ingresa|ingresado|he ahorrado|ahorrado|guarda|guardado|aparta|apartado|deposita|depositado|put|add|added|deposit|deposited|saved|stash|stashed|top up|topped up)\b/.test(n);
  const incW = /\b(me han dado|me dieron|me han regalado|me regalaron|regalo de|he recibido|recibido|he ganado|gane|me han devuelto|me devolvieron|devolucion|reembolso|bizum de|me han pagado|me pagaron|me ha llegado|me llego|extra|got|received|earned|won|refund|refunded|was given|got given|gave me|paid me|cashback|bonus|prima)\b/.test(n) && !/\b(he cobrado|cobrado|cobre|nomina|salary|wage|payslip|got paid|been paid|was paid|payday)\b/.test(n);
  if (A && (incW || (inW && (to || F[0]))) && !from) {
    const f = to ? fund(to.t.slice(2)) : F[0] ? fund(F[0].t.slice(2)) : fund(S.settings.extraTo) || fund('ahorro');
    const why = incW ? L('dinero extra', 'extra money') : L('aportación', 'top-up');
    propose(L(`¿Sumo <b>${money(A.v, A.cur, true)}</b> a <b>${esc(f.name)}</b> (${why})?${!to && !F[0] ? ` <span class="xs mute">Si va a otro fondo, dime "a viajes", "a regalos"…</span>` : ''}`, `Add <b>${money(A.v, A.cur, true)}</b> to <b>${esc(f.name)}</b> (${why})?${!to && !F[0] ? ` <span class="xs mute">If it goes to another fund, say "to travel", "to gifts"…</span>` : ''}`), () => { addToFund(f, A.v, A.cur); return L(`Hecho. ${esc(f.name)} tiene ahora <b>${money(+f.balance, f.cur, true)}</b>.`, `Done. ${esc(f.name)} now has <b>${money(+f.balance, f.cur, true)}</b>.`); }, {reFrom:a => a === f ? say(L('Es el mismo fondo.', 'That\'s the same fund.')) : propose(L(`¿Muevo <b>${money(A.v, a.cur, true)}</b> de <b>${esc(a.name)}</b> a <b>${esc(f.name)}</b>?`, `Move <b>${money(A.v, a.cur, true)}</b> from <b>${esc(a.name)}</b> to <b>${esc(f.name)}</b>?`), () => { moveFunds(a, f, A.v); return L(`Movido. ${esc(a.name)}: ${money(+a.balance, a.cur, true)} · ${esc(f.name)}: <b>${money(+f.balance, f.cur, true)}</b>.`, `Moved. ${esc(a.name)}: ${money(+a.balance, a.cur, true)} · ${esc(f.name)}: <b>${money(+f.balance, f.cur, true)}</b>.`); })}); return true;
  }

  // Deudas nuevas: "le debo 300 a Juan, le pagaré 50 al mes"
  if (A && /\b(debo|le debo|les debo|me han prestado|me prestaron|me ha prestado|prestamo|i owe|owe|lent me|borrowed|loan)\b/.test(n) && !/\b(me debe|owes me)\b/.test(n)) {
    const NOTWHO = /^(month|months|mes|meses|week|semana|year|ano|año|the|el|la|pay|pagar|le|les|me|him|her|them)$/i;
    const whoM = raw.match(/\b(?:owe|debo a|le debo a|les debo a|debo al|le debo al)\s+(?:my\s+|mi\s+|the\s+|el\s+|la\s+)?([A-Za-zÁÉÍÓÚáéíóúñÑ]{2,})/i) || raw.match(/\b(?:a|to)\s+(?:mi\s+|my\s+)?([A-Za-zÁÉÍÓÚáéíóúñÑ]{2,})\b(?!\s+(?:month|mes|week|semana|year))/i);
    const who0 = whoM && !NOTWHO.test(whoM[1]) ? cap(whoM[1]) : '';
    let who = who0 || cap(((raw.match(/\b(?:a|to|de|from)\s+(?:mi\s+|my\s+)?([A-Za-zÁÉÍÓÚáéíóúñÑ]{2,}(?:\s+[A-Za-zÁÉÍÓÚáéíóúñÑ]{2,})?)\s*(?:[,.]|$|\s+(?:y|and|le|pagar|pay|al|a la|cada|\d))/i) || [])[1] || '').trim()) || '';
    if (NOTWHO.test(who.split(' ')[0] || '')) who = '';
    const tot = AM.find(x => !monthlyW || x !== AM[AM.length - 1]) || A, mon = monthlyW && AM.length > 1 ? AM[AM.length - 1] : null;
    const build = (name, m) => {
      const sched = []; let left = tot.v; for (let i = 0; left > .004 && i < 120; i++) { const v = round2(Math.min(m, left)); sched.push({key:addKey(planKey(), i + (S.cycles[planKey()]?.dist ? 1 : 0)), amount:v}); left -= v; }
      propose(L(`Nueva deuda con <b>${esc(name)}</b>: <b>${money(tot.v, tot.cur)}</b>, pagando ${money(m, tot.cur)} al mes (${sched.length} ${sched.length === 1 ? 'pago' : 'pagos'}). La app apartará cada pago al repartir la nómina.`, `New debt with <b>${esc(name)}</b>: <b>${money(tot.v, tot.cur)}</b>, paying ${money(m, tot.cur)} a month (${sched.length} ${sched.length === 1 ? 'payment' : 'payments'}). The app will set each payment aside when it splits your pay.`), () => { (S.debts ||= []).push({id:'d' + uid(), name, cur:tot.cur, total:tot.v, paid:0, account:MAINA(), schedule:sched}); return L('Apuntada. La ves en Fondos → Deudas. Cuando pagues, dime "le he pagado a ' + esc(name) + '".', 'Saved. You\'ll find it in Funds → Debts. When you pay, say "I paid ' + esc(name) + '".'); });
    };
    const withName = name => mon ? build(name, mon.v) : ask(L(`¿Cuánto le vas a pagar al mes? (Si es todo de golpe, dime ${NF2.format(tot.v)}).`, `How much will you pay a month? (If it's all at once, say ${NF2.format(tot.v)}).`), 'amount', a => build(name, a.v));
    if (who) withName(who); else ask(L('¿A quién se lo debes?', 'Who do you owe it to?'), 'text', withName);
    return true;
  }

  // Borrar un gasto: "borra el gasto del café", "delete the coffee"
  if (delW && !ff) {
    const words = stripWords(n, ['borra', 'borrar', 'borrame', 'elimina', 'eliminar', 'quita', 'quitar', 'quitame', 'gasto', 'gastos', 'movimiento', 'apunte', 'ultimo', 'ultima', 'delete', 'remove', 'expense', 'transaction', 'entry', 'last', 'cancela', 'cancel', 'cancelled', 'canceled', 'cancelado', 'he', 'ya', 'no', 'pago', 'longer', 'dado', 'baja', 'stop', 'paying', 'got', 'rid', 'please', 'porfa', 'por', 'favor']).split(' ').filter(w => w.length > 2 && !/^\d+$/.test(w));
    const lastW = /\b(ultimo|ultima|last)\b/.test(n);
    const cand = S.tx.filter(x => !x.adj && (lastW && !words.length || words.length && words.every(w => nrm(x.desc).includes(w))) && (!A || Math.abs(toGBP(+x.amount, x.cur) - toGBP(A.v, A.cur)) < .01)).sort((a, b) => (b.ts || 0) - (a.ts || 0))[0];
    if (cand) { propose(L(`¿Borro <b>${esc(cand.desc || 'Gasto')}</b> de ${money(+cand.amount, cand.cur, true)} (${fmtDay(parseYMD(cand.date))})?`, `Delete <b>${esc(cand.desc || 'Expense')}</b> for ${money(+cand.amount, cand.cur, true)} (${fmtDay(parseYMD(cand.date))})?`), () => { undoFundEffect(cand); S.tx = S.tx.filter(x => x !== cand); return L('Borrado.', 'Deleted.'); }, {ok:L('Sí, bórralo', 'Yes, delete it')}); return true; }
    if (/\b(gasto|gastos|movimiento|apunte|expense|transaction|entry)\b/.test(n) || !A) { const what = restoreWords(words.join(' '), raw); if (what && !/\b(gasto|gastos|movimiento|expense|transaction)\b/.test(n)) { say(L(`No encuentro "${esc(what)}" ni en tus gastos fijos ni en tus gastos apuntados.`, `I can't find "${esc(what)}" in your fixed costs or your logged expenses.`)); return true; } say(L('No encuentro ese gasto. Dime el concepto o el importe, por ejemplo "borra el café de 3,40".', 'I can\'t find that expense. Tell me what it was or the amount, e.g. "delete the 3.40 coffee".')); return true; }
  }

  // Retirar de un fondo sin más: "saca 50 del ahorro"
  if (A && from && from.t[0] === 'f' && /\b(saca|sacar|sacado|saco|retira|retirar|retirado|retiro|quita|quitar|quitado|resta|restar|withdraw|withdrew|withdrawn|took out|take out|taken out|take|took)\b/.test(n) && !to && !B.length) {
    const f = fund(from.t.slice(2)), why = cleanName(s.replace(from.phrase, ' '), ['saca', 'sacar', 'sacado', 'saco', 'retira', 'retirar', 'retirado', 'retiro', 'quita', 'quitar', 'quitado', 'resta', 'restar', 'withdraw', 'withdrew', 'withdrawn', 'took', 'take', 'taken', 'out', 'from', 'desde', 'del']).replace(new RegExp('\\b' + nrm(f.name) + '\\b', 'i'), '').trim();
    propose(L(`¿Saco <b>${money(A.v, A.cur, true)}</b> de <b>${esc(f.name)}</b>${why ? ` para ${esc(why)}` : ''}? Le quedarán ${money(+f.balance - (f.cur === A.cur ? A.v : fromGBP(toGBP(A.v, A.cur), f.cur)), f.cur, true)}.`, `Take <b>${money(A.v, A.cur, true)}</b> out of <b>${esc(f.name)}</b>${why ? ` for ${esc(why)}` : ''}? It'll have ${money(+f.balance - (f.cur === A.cur ? A.v : fromGBP(toGBP(A.v, A.cur), f.cur)), f.cur, true)} left.`), () => { fundTx(f, A.v, A.cur, why || L('Retirada', 'Withdrawal')); return L(`Hecho. ${esc(f.name)} tiene ahora <b>${money(+f.balance, f.cur, true)}</b>.`, `Done. ${esc(f.name)} now has <b>${money(+f.balance, f.cur, true)}</b>.`); }); return true;
  }
  return false;
}
function noAmountSpend(raw) {
  const n = nrm(raw);
  if (/\b(le he pagado|les he pagado|he pagado a|i paid (back )?(my )?(mum|mom|dad|[a-z]+$)|paid back)\b/.test(n) && !(S.debts || []).length) { say(L('No tienes ninguna deuda apuntada. Si quieres, dime por ejemplo "le debo 300 a Álex, le pagaré 50 al mes".', 'You don\'t have any debts logged. If you like, tell me something like "I owe Alex 300, paying 50 a month".')); return true; }
  if (!/\b(gastado|gaste|gastao|pagado|pague|comprado|compre|me he pillado|pillado|me ha costado|costo|cuesta|spent|paid|bought|cost me|got myself|treated myself|purchased)\b/.test(n) && !categorize(stripWords(n)).t) return false;
  const d = stripWords(n, ['gasto', 'expense']);
  if (!d) return false;
  ask(L(`¿Cuánto te ha costado${d ? ' ' + esc(d) : ''}?`, `How much was${d ? ' ' + esc(d) : ' it'}?`), 'amount', a => runExpense(raw + ' ' + a.v + (a.cur === 'EUR' ? ' euros' : ' libras')));
  return true;
}
function runExpense(t) {
  const items = parsePhrase(t);
  if (!items.length) return false;
  items.forEach(it => { it.dup = !!findDup(it); if (it.dup) it.on = false; });
  pending = {items, mode:'manual'};
  const unsure = items.filter(x => !x.t);
  say(unsure.length ? L(`Esto es lo que he entendido. ¿Dónde va <b>${esc(unsure[0].desc || 'el gasto')}</b>? Dime "comida", "ocio", "del fondo de viajes"… o toca la etiqueta (y lo recordaré).`, `Here's what I understood. Where does <b>${esc(unsure[0].desc || 'it')}</b> go? Say "food", "leisure", "from my travel fund"… or tap the label (and I'll remember).`) : items.some(x => x.dup) ? L('Ojo: hay algo que parece que ya tenías apuntado, lo he dejado sin marcar.', 'Careful: something looks like it was already logged, so I left it unticked.') : L('Esto es lo que he entendido. ¿Lo guardo?', 'Here\'s what I understood. Shall I save it?'));
  say(itemsCard(items, 'manual'), {card:true});
  return true;
}
const EXAMPLES = () => EN ? [
  ['Expenses', ['coffee 3.40', 'dinner 45 on Friday and taxi 12', 'I spent 189 pounds on flights from my travel fund', 'twenty five quid at Tesco yesterday', 'gift for mum 30 euros']],
  ['Funds', ['move 100 from savings to travel', 'take 50 out of my buffer', 'I got 40 cashback', 'I have 1500 in savings', 'put 100 a month into gifts', 'create a car fund of 3000']],
  ['Investing', ['I invested 200 in Apple shares from savings']],
  ['Fixed costs and budgets', ['new fixed cost Netflix 10.99 on the 5th', 'Spotify now costs 12.99', 'I cancelled the gym', 'set my leisure budget to 300']],
  ['Debts', ['I owe Alex 300, paying 50 a month', 'I paid mum']],
  ['Questions', ['how much is left?', 'how much is in travel?', 'how much did I spend on food this week?', 'when do I get paid?', 'my fixed costs']],
  ['Fixing things', ['put it in leisure', 'delete the coffee', 'undo']],
] : [
  ['Gastos', ['café 3,40', 'cena 45 el viernes y taxi 12', 'me he gastado 189 libras del fondo de viajes en vuelos', 'veinticinco pavos en el Mercadona ayer', 'regalo para mamá 30 euros']],
  ['Fondos', ['mueve 100 de ahorro a viajes', 'saca 50 del margen', 'me han devuelto 40', 'tengo 1500 en ahorro', 'pon 100 al mes en regalos', 'crea un fondo para el coche de 3000']],
  ['Inversión', ['he invertido 200 en acciones de Apple con mis ahorros']],
  ['Gastos fijos y presupuestos', ['nuevo gasto fijo Netflix 10,99 el día 5', 'Spotify ahora cuesta 12,99', 'he cancelado el gimnasio', 'sube el presupuesto de ocio a 300']],
  ['Deudas', ['le debo 300 a Álex, le pagaré 50 al mes', 'le he pagado a mamá']],
  ['Preguntas', ['¿cuánto me queda?', '¿cuánto tengo en viajes?', '¿cuánto he gastado en comida esta semana?', '¿cuándo cobro?', 'mis gastos fijos']],
  ['Corregir', ['ponlo en ocio', 'borra el café', 'deshacer']],
];
function examplesSheet() {
  openSheet(`<h2>${L(`Qué le puedes decir a ${ASSIST}`, `What you can tell ${ASSIST}`)}</h2><p class="small mute">${L('Escríbelo o dilo con el micro, como te salga. Entiendo español e inglés. Toca un ejemplo para probarlo.', 'Type it or say it with the mic, however you like. I understand English and Spanish. Tap an example to try it.')}</p>
    ${EXAMPLES().map(([h, xs]) => `<div class="b small" style="margin-top:6px">${h}</div><div class="chips">${xs.map(x => `<button class="chip" data-ex="${esc(x)}">${esc(x)}</button>`).join('')}</div>`).join('')}`, sh => {
    sh.setAttribute('data-noi18n', '');
    $$('[data-ex]', sh).forEach(b => b.onclick = () => { closeSheet(); const i = $('#rIn'); if (i) { i.value = b.dataset.ex; i.focus(); } });
  });
}

/* Chat */
let CHAT = [], pending = null, lastBatch = null;
const say = (html, opts = {}) => { CHAT.push({who:'r', html, ...opts}); };
const me = text => CHAT.push({who:'u', html:esc(text)});
function greet(quiet) {
  const h = new Date().getHours(), wk = !S.weeks[weekKey(today())];
  const name = S.settings.name ? esc(S.settings.name.split(' ')[0]) : '';
  say(`${h < 14 ? '¡Buenos días' : h < 21 ? '¡Buenas tardes' : '¡Buenas noches'}${name && !EN && /^ram[oó]n/i.test(S.settings.name) ? ', tocayo' : name ? ', ' + name : ''}! Soy Ramón. Dime lo que has gastado, como <b>"cena 45 el viernes"</b> o <b>"Uber 12 ayer"</b>, o súbeme el extracto ${NEWU() ? 'de tu banco' : 'de Monzo o Revolut'}.`);
  const pk = planKey(), pc = S.cycles[pk];
  if (pc?.dist && pc.moved && transferPlan(pk).some(o => o.acc !== MAINA() && !pc.moved[o.acc])) sayTransfers(pk);
  if (today().getDay() === 0 && wk) say('Es domingo: ¿hacemos la revisión? Súbeme los extractos de la semana y yo cuadro todo.', {chips:[['Subir extracto', 'pickCSV'], ['Lo apunto a mano', 'focus']]});
}
function xferCard(key) {
  const c = S.cycles[key] || {}, tp = transferPlan(key), mv = c.moved || {};
  const toMove = tp.filter(o => o.acc !== MAINA()), done = toMove.filter(o => mv[o.acc]).length;
  const mz = tp.find(o => o.acc === MAINA());
  return `<div class="rcard">${mz ? `<div class="rrow"><span class="rchk on" style="background:var(--card2);border-color:var(--line);color:var(--mute)">${icon('home')}</span><div class="grow"><div class="b small">Se queda en ${esc(accName(MAINA()))}</div><div class="xs mute">${esc(mz.w.join(', '))}</div></div><b class="num">${money(mz.v, 'GBP', true)}</b></div>` : ''}
  ${toMove.map(o => `<div class="rrow ${mv[o.acc] ? 'off' : ''}"><button class="rchk ${mv[o.acc] ? 'on' : ''}" data-act="rMoved" data-arg="${key}|${o.acc}" aria-label="Hecho">${icon('check')}</button><div class="grow"><div class="b small">Mueve a ${esc(accName(o.acc))}</div><div class="xs mute">${esc(o.w.join(', '))}</div></div><b class="num">${money(o.v, 'GBP', true)}</b></div>`).join('')}
  <div class="xs mute" style="padding:8px 6px 2px">${done === toMove.length && toMove.length ? '¡Todo movido! Tu dinero ya está donde tiene que estar.' : `Marca cada transferencia cuando la hagas (${done}/${toMove.length}).`}</div></div>`;
}
function sayTransfers(key, fresh, kept) {
  key ||= planKey();
  const c = S.cycles[key];
  if (!c?.dist && c?.income == null) { say(`Aún no has confirmado el cobro de ${keyLabel(key)}. Cuando lo hagas te digo exactamente qué mover a cada cuenta. Si quieres, te enseño ya el reparto previsto:`); }
  else say(fresh ? `¡Nómina repartida! ${kept?.length ? `(${esc(kept.join(' y '))}: ya lo habías puesto a mano, no lo he sumado otra vez.) ` : ''}Ahora toca mover el dinero. La nómina te llega a <b>${esc(accName(MAINA()))}</b>; desde ahí haz esto:` : `Esto es lo que toca mover con la nómina de ${keyLabel(key)}:`);
  CHAT.push({who:'r', html:xferCard(key), xfer:key, card:false});
}
function refreshXfer() { CHAT.forEach(m => { if (m.xfer) m.html = xferCard(m.xfer); }); render(); }
function itemsCard(items, mode) {
  return `<div class="rcard">${items.map((it, i) => `<div class="rrow ${it.on ? '' : 'off'}">
    <button class="rchk ${it.on ? 'on' : ''}" data-act="rToggle" data-arg="${i}" aria-label="Incluir">${icon('check')}</button>
    <div class="grow"><div class="b">${esc(it.desc || 'Gasto')}</div><div class="xs mute">${fmtDay(parseYMD(it.date))}${it.dup ? ' · <span class="neg b">posible duplicado</span>' : ''}</div></div>
    <button class="rcat ${it.sure ? '' : 'ask'}" data-act="rCat" data-arg="${i}">${esc(targetName(it.t))}</button>
    <b class="num" style="min-width:64px;text-align:right">${money(it.amount, it.cur, true)}</b></div>`).join('')}
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn sm ghost" data-act="rCancel">Cancelar</button><button class="btn sm" data-act="rSave" style="flex:1">${L('Guardar', 'Save')} ${items.filter(x => x.on).length} ${mode === 'import' ? L('movimientos', 'transactions') : items.filter(x => x.on).length === 1 ? L('gasto', 'expense') : L('gastos', 'expenses')} · ${money(sum(items.filter(x => x.on).map(x => toGBP(x.amount, x.cur))), 'GBP', true)}</button></div></div>`;
}
function handle(text) {
  const t = text.trim(); if (!t) return;
  me(t);
  const n = norm(t);
  if (smart(t)) return;
  if (/(he cobrado|me han pagado|me han ingresado|ya cobre|cobre|me ha llegado la nomina|nomina de|i ve been paid|ive been paid|i got paid|got paid|been paid|i was paid|my salary|payday|pay came in|salary came in)/.test(n)) {
    const key = planKey(), c = S.cycles[key], m = t.match(/(\d[\d.,]*\d|\d)/), inc = m ? parseNum(m[1]) : 0;
    if (inc > 100) {
      const dist = defaultDist(key, inc), r = confirmCobro(key, inc, dist);
      say(`¡Perfecto! He apuntado <b>${money(inc, 'GBP', true)}</b> como nómina de ${keyLabel(key)} y la he repartido:<br>${Object.entries(dist).filter(([, v]) => v > 0).map(([id, v]) => `${esc(fund(id)?.name || id)}: <b>${money(v, 'GBP', true)}</b>`).join(' · ')}${r.kept.length ? `<br><span class="xs mute">${esc(r.kept.join(' y '))} ya lo tenías puesto a mano, así que no lo he sumado otra vez.</span>` : ''}<br><button class="btn ghost sm" style="margin-top:8px" data-act="startCycle">Cambiar el reparto</button>`);
      sayTransfers(key); return;
    }
    if (c?.dist) { sayTransfers(key); return; }
    say(`¿Cuánto te ha llegado? Dímelo así: <b>"he cobrado ${NF2.format(round2(c?.income ?? payslip(key).net))}"</b> y lo reparto yo solo.<br><button class="btn ghost sm" style="margin-top:8px" data-act="startCycle">Prefiero hacerlo a mano</button>`); return;
  }
  // Correcciones: "Sainsbury's es comida", "X significa ocio", "X va a viajes"
  const cm = t.match(/^(.+?)\s+(?:es|son|significa|significan|va a|van a|=|->|→|cuenta como|ponlo en|en|is|are|means|goes to|go to|goes in|counts as|belongs to|put in)\s+(.+)$/i);
  if (cm && !/^(ponlo|ponla|pasalo|pasala|cambialo|quitalo|sacalo|cargalo|metelo|eso|esto|lo|la|it|that|this|put it|move it)$/i.test(nrm(cm[1])) && !/\d/.test(prep(cm[1])) && !/\d/.test(prep(cm[2]))) {
    const target = resolveTarget(cm[2]);
    if (target) {
      const key = merchantKey(cm[1]) || norm(cm[1]);
      (S.rules ||= {})[key] = target;
      let moved = 0;
      if (target[0] !== 'x') S.tx.forEach(x => { if (!x.fund && !x.adj && norm(x.desc).includes(key)) { const [k, id] = target.split(':'); if (k === 'b' && x.cat !== id) { x.cat = id; moved++; } } });
      if (pending) pending.items.forEach(it => { if (norm(it.desc).includes(key)) { it.t = target; it.sure = true; } });
      save();
      say(`¡Apuntado! A partir de ahora <b>${esc(cm[1].trim())}</b> → <b>${esc(targetName(target))}</b>.${moved ? ` He corregido también ${moved} movimiento${moved > 1 ? 's' : ''} que ya tenías.` : ''}`);
      if (pending) say(itemsCard(pending.items, pending.mode), {card:true});
      return;
    }
  }
  if (/^(olvida|borra la regla( de)?|forget|delete the rule( for)?)\s+/i.test(t)) { const k = merchantKey(t.replace(/^(olvida|borra la regla( de)?|forget|delete the rule( for)?)\s+/i, '')); if (S.rules?.[k]) { delete S.rules[k]; save(); say(`Olvidado: ya no sé qué es <b>${esc(k)}</b>.`); } else say('No tenía ninguna regla con ese nombre.'); return; }
  if (/^(deshacer|deshaz|deshazlo|borra lo ultimo|borra lo último|undo|delete the last|remove the last)/i.test(n)) { if (SNAP && SNAPT > BATCHT) { S = migrate(JSON.parse(SNAP)); SNAP = null; save(); say(L('Deshecho: lo he dejado como estaba.', 'Undone: everything is back as it was.')); return; } if (lastBatch?.length) { lastBatch.forEach(id => { const x = S.tx.find(y => y.id === id); if (x) undoFundEffect(x); }); S.tx = S.tx.filter(x => !lastBatch.includes(x.id)); save(); say(lastBatch.length === 1 ? L('Hecho, he borrado el último gasto.', 'Done, I deleted the last expense.') : L(`Hecho, he borrado los ${lastBatch.length} últimos gastos.`, `Done, I deleted the last ${lastBatch.length} expenses.`)); lastBatch = null; } else say('No hay nada reciente que deshacer.'); return; }
  if (/(cuanto|que) me queda|cuanto llevo|como voy|how much (is |do i have )?left|what s left|whats left|how am i doing|how much can i spend/.test(n)) { const pr = projection(curKey()); say(`Te quedan <b>${money(Math.max(0, pr.est - pr.spent))}</b> de gasto variable hasta el día ${PD()}.<br>${pr.rows.map(r => `${esc(r.b.name)}: ${money(Math.max(0, r.est - r.spent))}`).join(' · ')}`); return; }
  if (/(he pagado|le he (dado|mandado|enviado|pagado)|ya (le )?pague|i paid|i ve paid|ive paid|i have paid|i sent|i ve sent|paid back)/.test(n) && (S.debts || []).length) {
    const d = S.debts.find(x => n.includes(norm(x.name)) || /\b(mum|mom|mother)\b/.test(n) && /^mam/.test(norm(x.name))) || (S.debts.length === 1 ? S.debts[0] : null);
    if (!d) { say(`¿A quién? Tienes deudas con ${S.debts.map(x => esc(x.name)).join(', ')}.`); return; }
    const nx = payDebt(d); if (!nx) { say(`No te queda nada pendiente con ${esc(d.name)}. ¡Deuda saldada! 🎉`); return; }
    const left = debtLeft(d), nn = d.schedule.find(x => !x.paid);
    say(`¡Apuntado! ${money(+nx.amount, d.cur)} a ${esc(d.name)}. ${left > 0 ? `Te quedan <b>${money(left, d.cur)}</b>${nn ? `; el próximo pago es de ${money(+nn.amount, d.cur)} en ${keyLabel(nn.key)}` : ''}.` : '<b>¡Deuda saldada!</b> 🎉'}`); return;
  }
  if (/(donde (esta|tengo)|cuanto tengo|mis cuentas|mis botes|mis pots|saldo|where is my money|where s my money|wheres my money|where is everything|my accounts|my pots|my balance|how much do i have)/.test(n)) {
    const m = moneyMap();
    say(`Así tienes tu dinero ahora mismo:<br>${m.map(o => `<b>${esc(o.a.name)}</b>: ${money(o.total)}<br><span class="xs mute">${o.rows.map(r => `${esc(r.name)} ${money(r.v, r.cur)}`).join(' · ')}</span>`).join('<br>')}<br><button class="btn ghost sm" style="margin-top:8px" data-go="cuentas">Ver el detalle</button>`); return;
  }
  if (/(transferencia|transfiero|mover|muevo|movimientos de la nomina|reparto|reparte|a donde|adonde|donde (va|van|pongo|meto|mando)|que (mando|envio|paso)|cobro|transfer|what do i move|what should i move|where does|where do i put|split my pay)/.test(n)) { sayTransfers(planKey()); return; }
  if (/^(reglas|que sabes|lo que sabes|rules|my rules|what do you know|what have you learned)/.test(n)) { const R = Object.entries(S.rules || {}); say(R.length ? 'Esto es lo que me has enseñado:<br>' + R.map(([k, v]) => `<b>${esc(k)}</b> → ${esc(targetName(v))}`).join('<br>') : 'Aún no me has enseñado nada. Dime por ejemplo "Sainsbury\'s es comida".'); return; }
  if (/^(ayuda|help|que puedes hacer|que se puede hacer|what can you do|what can i say|ejemplos|examples)/.test(n)) { say(L('Entiendo frases normales, en español o en inglés. Puedo:<br>• Apuntar gastos dichos como quieras, también de un fondo: "me he gastado 189 libras del fondo de viajes en vuelos"<br>• Mover dinero entre fondos, sacar dinero o sumar ingresos extra<br>• Apuntar inversiones<br>• Crear, cambiar o quitar gastos fijos, presupuestos, fondos y deudas<br>• Responder: cuánto te queda, cuánto tienes en un fondo, cuánto has gastado, cuándo cobras<br>• Leer tu extracto CSV sin duplicar nada<br>• Corregir: "ponlo en ocio", "deshacer"<br>Antes de cambiar nada te pido confirmación.', 'I understand normal sentences, in English or Spanish. I can:<br>• Log expenses however you say them, also from a fund: "I spent 189 pounds on flights from my travel fund"<br>• Move money between funds, take money out or add extra income<br>• Log investments<br>• Create, change or remove fixed costs, budgets, funds and debts<br>• Answer: how much is left, how much is in a fund, how much you spent, when you get paid<br>• Read your CSV statement without duplicating anything<br>• Fix things: "put it in leisure", "undo"<br>I always ask before changing anything.') + `<br><button class="btn ghost sm" style="margin-top:8px" data-act="rEx">${L('Ver ejemplos', 'See examples')}</button>`, {chips:[[L('Subir extracto', 'Upload statement'), 'pickCSV']]}); return; }
  if (runExpense(t)) return;
  if (noAmountSpend(t)) return;
  say(L('No te he entendido del todo. Puedo apuntar gastos, mover dinero entre fondos, crear gastos fijos, fondos y deudas, y responder preguntas. Mira ejemplos aquí:', 'I didn\'t quite get that. I can log expenses, move money between funds, create fixed costs, funds and debts, and answer questions. See some examples here:') + `<br><button class="btn ghost sm" style="margin-top:8px" data-act="rEx">${L('Ver ejemplos', 'See examples')}</button>`);
}
function catSheet(i) {
  const it = pending.items[i];
  const opts = [...S.budgets.map(b => ['b:' + b.id, b.name]), ...S.funds.map(f => ['f:' + f.id, 'Fondo ' + f.name]), ...(pending.mode === 'import' ? [['x:fixed', 'Gasto fijo (no contar)'], ['x:ignore', 'Ignorar']] : [])];
  openSheet(`<h2>${esc(it.desc || 'Gasto')}</h2><p class="small mute">${money(it.amount, it.cur, true)} · ${fmtDay(parseYMD(it.date))}</p><div class="chips">${opts.map(([v, l]) => `<button class="chip ${it.t === v ? 'on' : ''}" data-v="${v}">${esc(l)}</button>`).join('')}</div>
    <label class="row small b"><input type="checkbox" id="rem" checked style="width:20px;height:20px;accent-color:var(--brand)"> Recordarlo para la próxima vez</label>`, sh => {
    $$('[data-v]', sh).forEach(b => b.onclick = () => {
      const v = b.dataset.v, key = merchantKey(it.desc);
      if ($('#rem', sh).checked && key) { (S.rules ||= {})[key] = v; save(); pending.items.forEach(o => { if (merchantKey(o.desc) === key) { o.t = v; o.sure = true; } }); }
      it.t = v; it.sure = true; closeSheet();
      if (v[0] === 'x') it.on = false;
      refreshCard(); if (key && $('#rem', sh).checked) toast(`Aprendido: ${it.desc} → ${targetName(v)}`);
    });
  });
}
function refreshCard() { const last = [...CHAT].reverse().find(m => m.card); if (last && pending) last.html = itemsCard(pending.items, pending.mode); render(); }
function savePending() {
  if (!pending) return;
  const its = pending.items.filter(x => x.on && x.t && x.t[0] !== 'x');
  if (pending.items.some(x => x.on && !x.t)) { toast('Elige la categoría de los que tienen ¿?'); return; }
  const ids = [];
  for (const it of its) {
    const [k, id] = it.t.split(':');
    const t = {id:uid(), date:it.date, ts:Date.now(), amount:it.amount, cur:it.cur, cat:k === 'b' ? id : null, fund:k === 'f' ? id : null, desc:it.desc, via:'ramon', bid:it.bid};
    applyFundEffect(t); S.tx.push(t); ids.push(t.id);
  }
  if (pending.mode === 'import') { S.imported = [...(S.imported || []), ...pending.items.map(x => x.bid).filter(Boolean), ...(pending.seen || [])].slice(-3000); S.weeks[weekKey(today())] = true; }
  lastBatch = ids; BATCHT = Date.now();
  const tot = sum(its.map(x => toGBP(x.amount, x.cur)));
  const last = [...CHAT].reverse().find(m => m.card); if (last) { last.card = false; last.html = `<div class="rcard done">${icon('check')} Guardado: ${its.length} ${its.length === 1 ? 'gasto' : 'gastos'} · ${money(tot, 'GBP', true)}</div>`; }
  pending = null; save();
  const pr = projection(curKey());
  say(`¡Hecho! ${pr.est - pr.spent >= 0 ? `Te quedan <b>${money(pr.est - pr.spent)}</b> hasta el día de cobro.` : `Vas <b>${money(pr.spent - pr.est)}</b> por encima del presupuesto del mes.`} Si me equivoqué, di "deshacer".`);
  render();
}
async function importFile(file) {
  const text = await file.text();
  me('Extracto: ' + file.name);
  const st = readStatement(text);
  if (!st) { say(NEWU() ? 'No he podido leer ese archivo. Necesito el extracto en <b>CSV</b> (o Excel guardado como CSV) con columnas de fecha, concepto e importe. En casi todos los bancos está en Movimientos → Exportar o Descargar.' : 'No he podido leer ese archivo. Necesito el <b>CSV</b>: en Monzo, Gastos → Exportar → CSV; en Revolut, Cuenta → Extracto → Excel/CSV.'); render(); return; }
  const p = planImport(st);
  const pl = (n, a, b) => `${n} ${n === 1 ? a : b}`;
  const extra = [p.dups && pl(p.dups, 'que ya tenías apuntado', 'que ya tenías apuntados'), p.fixed && pl(p.fixed, 'gasto fijo', 'gastos fijos'), p.transfers && pl(p.transfers, 'traspaso', 'traspasos'), p.already && pl(p.already, 'ya importado', 'ya importados'), p.income && pl(p.income, 'ingreso', 'ingresos')].filter(Boolean);
  if (!p.items.length) { say(`He leído el extracto de ${p.bank}: no hay nada nuevo que apuntar${extra.length ? ' (' + extra.join(', ') + ')' : ''}.`); S.imported = [...(S.imported || []), ...st.rows.map(r => r.bid)].slice(-3000); S.weeks[weekKey(today())] = true; save(); render(); return; }
  pending = {items:p.items, mode:'import', seen:st.rows.map(r => r.bid)};
  const unsure = p.items.filter(x => !x.sure).length;
  say(`Extracto de <b>${p.bank}</b>: ${pl(p.items.length, 'gasto nuevo', 'gastos nuevos')}.${extra.length ? ' He descartado: ' + extra.join(', ') + '.' : ''}${unsure ? ` Hay ${unsure} que he clasificado por intuición (en naranja): tócalos para corregir, o dime por ejemplo "Sainsbury's es comida".` : ''}`);
  say(itemsCard(p.items, 'import'), {card:true});
  render();
}
let rec = null;
function startVoice() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { toast('Tu navegador no permite dictado aquí'); return; }
  if (rec) { rec.stop(); return; }
  rec = new SR(); rec.lang = EN ? 'en-GB' : 'es-ES'; rec.interimResults = true; rec.maxAlternatives = 1;
  const inp = $('#rIn'), mic = $('#rMic'); mic.classList.add('on');
  rec.onresult = e => { const r = [...e.results].map(x => x[0].transcript).join(' '); inp.value = r; if (e.results[e.results.length - 1].isFinal) { rec.stop(); } };
  rec.onend = () => { mic?.classList.remove('on'); const v = inp.value.trim(); rec = null; if (v) { inp.value = ''; handle(v); render(); } };
  rec.onerror = () => { mic?.classList.remove('on'); rec = null; toast('No te he oído bien'); };
  rec.start();
}
V.ramon = () => {
  if (!CHAT.length) greet();
  return `<section class="view rview">
  <div class="rhero">${RAMON_SVG(116, true, ramonMood())}<div><h1 class="page-title" style="margin:0" data-noi18n>${ASSIST}</h1><p class="page-sub" style="margin:0">Tu asistente de gastos. Todo se procesa en tu móvil.</p></div></div>
  <div class="rchat" id="rChat">${CHAT.map(m => m.who === 'u' ? `<div class="bub me">${m.html}</div>` : `<div class="rmsg">${RAMON_HEAD(32)}<div class="bub ${m.card ? 'cardb' : ''}">${m.html}${m.chips ? `<div class="chips" style="margin-top:8px">${m.chips.map(([l, a]) => `<button class="chip" data-act="${a === 'pickCSV' ? 'rCSV' : 'rFocus'}">${esc(l)}</button>`).join('')}</div>` : ''}</div></div>`).join('')}</div>
  <div class="chips rquick"><button class="chip" data-act="rCSV">${icon('receipt')} Subir extracto</button><button class="chip" data-act="rEx">💡 ${L('Qué puedo decir', 'What can I say')}</button><button class="chip" data-act="rAsk" data-arg="¿Cuánto me queda?">¿Cuánto me queda?</button><button class="chip" data-act="rAsk" data-arg="¿Qué transfiero?">¿Qué transfiero?</button><button class="chip" data-act="rAsk" data-arg="ayuda">Ayuda</button></div>
  <form class="rbar" id="rForm"><input class="inp" id="rIn" placeholder="Ej.: cena 45 el viernes" autocomplete="off" enterkeyhint="send"><button type="button" class="icon-btn" id="rMic" data-act="rMic" aria-label="Hablar">${icon('mic')}</button><button class="icon-btn send" aria-label="Enviar">${icon('send')}</button></form>
  <input type="file" id="rFile" accept=".csv,text/csv,text/comma-separated-values,application/vnd.ms-excel" hidden multiple>
</section>`;
};
function afterRamon(r) {
  if (r !== 'ramon') return;
  const ch = $('#rChat'); if (ch) requestAnimationFrame(() => { const last = ch.lastElementChild; if (last) last.scrollIntoView({block:'end'}); window.scrollTo(0, document.body.scrollHeight); });
  $('#rForm').onsubmit = e => { e.preventDefault(); const v = $('#rIn').value; $('#rIn').value = ''; handle(v); render(); setTimeout(() => $('#rIn')?.focus(), 50); };
  $('#rFile').onchange = async e => { for (const f of e.target.files) await importFile(f); e.target.value = ''; };
}
Object.assign(ACT, {
  rCSV: () => $('#rFile')?.click(),
  rEx: () => examplesSheet(),
  rYes: () => { runAct(); render(); },
  rNo: () => { cancelAct(); render(); },
  rFocus: () => $('#rIn')?.focus(),
  rMic: () => startVoice(),
  rAsk: el => { handle(el.dataset.arg); render(); },
  rToggle: el => { const it = pending?.items[+el.dataset.arg]; if (it) { it.on = !it.on; refreshCard(); } },
  rCat: el => { if (pending) catSheet(+el.dataset.arg); },
  rCancel: () => { const last = [...CHAT].reverse().find(m => m.card); if (last) { last.card = false; last.html = '<span class="mute">Cancelado.</span>'; } pending = null; render(); },
  rSave: () => savePending(),
  rMoved: el => { const [k, acc] = el.dataset.arg.split('|'), c = cyc(k); c.moved ||= {}; c.moved[acc] = !c.moved[acc]; save(); refreshXfer(); },
});

/* ---------- Bienvenida: formulario para nuevos usuarios ---------- */
const BANKS = ['Monzo', 'Revolut', 'Starling', 'Barclays', 'HSBC', 'Lloyds', 'NatWest', 'Santander', 'Nationwide', 'Halifax', 'Chase', 'Chip', 'Trading 212', 'Vanguard', 'Freetrade', 'InvestEngine', 'Wise', 'ING', 'BBVA', 'CaixaBank'];
const EUR_BANKS = ['ING', 'BBVA', 'CaixaBank'];
const BANKS_ES = ['BBVA', 'Santander', 'CaixaBank', 'ING', 'Sabadell', 'Bankinter', 'Unicaja', 'Kutxabank', 'Abanca', 'Ibercaja', 'Openbank', 'EVO Banco', 'Revolut', 'N26', 'Wise', 'Trade Republic', 'MyInvestor', 'Indexa Capital', 'Renta 4', 'DEGIRO'];
const EUR_OPTS = ['ING', 'BBVA', 'CaixaBank', 'Santander', 'Sabadell', 'Openbank', 'N26', 'Wise', 'Revolut'];
let ON = null, onStep = 0;
const FIXED_UK = () => [{k:'home', n:L('Alquiler', 'Rent'), a:'', d:1}, {k:'home', n:L('Facturas (luz, gas, agua)', 'Bills (energy, water)'), a:'', d:1}, {k:'home', n:'Council Tax', a:'', d:1}, {k:'phone', n:L('Móvil e internet', 'Phone and internet'), a:'', d:1}, {k:'sub', n:L('Suscripciones', 'Subscriptions'), a:'', d:1}, {k:'other', n:L('Gimnasio', 'Gym'), a:'', d:1}, {k:'home', n:'TV Licence', a:'', d:1}];
const FIXED_ES = () => [{k:'home', n:L('Alquiler o hipoteca', 'Rent or mortgage'), a:'', d:1}, {k:'home', n:L('Facturas (luz, agua, gas)', 'Bills (electricity, water, gas)'), a:'', d:1}, {k:'home', n:L('Comunidad de vecinos', 'Building fees (comunidad)'), a:'', d:1}, {k:'home', n:L('IBI y basuras (lo del año entre 12)', 'Property tax IBI and rubbish (yearly ÷ 12)'), a:'', d:1}, {k:'home', n:L('Seguro de hogar', 'Home insurance'), a:'', d:1}, {k:'phone', n:L('Móvil e internet', 'Phone and internet'), a:'', d:1}, {k:'sub', n:L('Suscripciones', 'Subscriptions'), a:'', d:1}, {k:'other', n:L('Gimnasio', 'Gym'), a:'', d:1}];
function onInit() {
  ON = {country:'uk', name:'', payday:25, mode:'uk', scot:false, ccaa:'', gross:'', net:'', cur:'GBP', pension:'5', pagas:'12', kids:'', kids3:'', started:false, firstPay:curKey(), prevTax:'',
    fixed:FIXED_UK(),
    bud:{food:'', leisure:'', transport:'', buffer:''},
    banks:{main:'Monzo', spend:'Revolut', save:'Monzo', invest:'Trading 212'}, other:{main:'', spend:'', save:'', invest:''},
    eurBank:'__none', eurOther:'',
    have:{save:'', invest:'', eur:''},
    debt:{on:false, name:'', total:'', monthly:'', cur:'GBP'},
    goal:{name:'', amount:'', months:'12'},
    trip:{on:false, place:'', from:'LON', to:'', every:'8', cost:''},
    ef:'', fund:{ahorro:'', inversion:'', viajes:'', regalos:'', margen:''}};
}
const onNet = () => {
  if (ON.mode === 'net') return toGBP(parseNum(ON.net), ON.cur);
  if (ON.mode === 'es') { const g = parseNum(ON.gross); return g ? esPay(g, +ON.pagas, esTipo(g, parseNum(ON.kids), parseNum(ON.kids3)), 3).net : 0; }
  const g = parseNum(ON.gross); if (!g) return 0;
  const pp = ON.pension === '' ? 5 : parseNum(ON.pension);
  const m = g / 12, pen = pp / 100 * Math.max(0, Math.min(m, TAX.qeU / 12) - TAX.qeL / 12), tx = Math.max(0, m - pen - TAX.pa / 12), b1 = TAX.basic / 12;
  const tax = bandsTax(tx, 1 / 12, ON.scot), ni = .08 * Math.max(0, Math.min(m, TAX.niUEL / 12) - TAX.niPT / 12) + .02 * Math.max(0, m - TAX.niUEL / 12);
  return m - pen - tax - ni;
};
const onFixed = () => sum(ON.fixed.map(f => parseNum(f.a)));
const onBud = () => sum(Object.values(ON.bud).map(parseNum));
const onDebtM = () => ON.debt.on ? toGBP(parseNum(ON.debt.monthly), ON.debt.cur) : 0;
const onGoalM = () => { const a = parseNum(ON.goal.amount), m = Math.max(1, Math.round(parseNum(ON.goal.months)) || 12); return ON.goal.name.trim() && a > 0 ? Math.ceil(a / m / 5) * 5 : 0; };
const onTripM = () => { const e = parseNum(ON.trip.every), c = parseNum(ON.trip.cost); return ON.trip.on && e > 0 && c > 0 ? Math.round(c * 52 / e / 12 / 5) * 5 : 0; };
const onFree = () => onNet() - onFixed() - onBud() - onDebtM();
function onSuggest() {
  const r = Math.max(0, onNet() - onFixed() - onDebtM());
  if (!onBud()) ON.bud = {food:String(Math.round(r * .12 / 10) * 10), leisure:String(Math.round(r * .14 / 10) * 10), transport:String(Math.round(r * .05 / 10) * 10), buffer:String(Math.round(r * .04 / 10) * 10)};
}
function onSuggestFunds() {
  const free = Math.max(0, onFree() - onGoalM());
  if (!ON.fundTouched || !sum(Object.values(ON.fund).map(parseNum))) {
    const r5 = x => String(Math.round(x / 5) * 5), trip = onTripM();
    const via = Math.max(free * .2, Math.min(trip, free * .4));
    const rest = Math.max(0, free - via);
    ON.fund = {ahorro:r5(rest * .69), inversion:r5(rest * .12), viajes:r5(via), regalos:r5(rest * .06), margen:r5(rest * .13)};
  }
  if (!parseNum(ON.ef)) ON.ef = String(Math.round((onFixed() + onBud() + onDebtM()) * 3 / 100) * 100);
}
const bankSel = (k, label) => `<label class="f">${label}<select class="inp" data-onb="${k}">${(ON.country === 'es' ? BANKS_ES : BANKS).map(b => `<option ${ON.banks[k] === b ? 'selected' : ''}>${b}</option>`).join('')}<option value="__other" ${ON.banks[k] === '__other' ? 'selected' : ''}>${L('Otro…', 'Other…')}</option></select>${ON.banks[k] === '__other' ? `<input class="inp" data-onbo="${k}" value="${esc(ON.other[k])}" placeholder="${L('Nombre del banco', 'Bank name')}" style="margin-top:6px">` : ''}</label>`;
const onSeg = (path, opts) => { const [a, b] = path.split('.'), cur = String(b ? ON[a][b] : ON[a]); return `<div class="seg">${opts.map(([v, l]) => `<button class="${cur === String(v) ? 'on' : ''}" data-act="onSet" data-arg="${path}|${v}">${l}</button>`).join('')}</div>`; };
const onInp = (path, label, ph = '', num = true) => { const [a, b] = path.split('.'); return `<label class="f">${label}<input class="inp ${num ? 'num' : ''}" ${num ? 'inputmode="decimal"' : ''} data-onx="${path}" value="${esc(ON[a][b])}" placeholder="${esc(ph)}"></label>`; };
const ONSTEPS = () => [L('Tú', 'You'), L('Fijos', 'Fixed'), L('Presupuestos', 'Budgets'), L('Bancos', 'Banks'), L('Lo que tienes', 'What you have'), L('Objetivos', 'Goals')];
V.setup = () => {
  if (!ON) onInit();
  const steps = ONSTEPS(), last = steps.length - 1;
  const net = onNet(), money0 = v => money(v, 'GBP');
  const tyStart = `${taxYearOf(curKey())}-04`, fpOpts = []; for (let k = tyStart; k <= addKey(curKey(), 2); k = addKey(k, 1)) fpOpts.push(k);
  let body = '';
  if (onStep === 0) body = `
    <div class="f">${L('¿Dónde vives y cobras?', 'Where do you live and get paid?')}<div class="seg" data-noi18n><button class="${ON.country === 'uk' ? 'on' : ''}" data-act="onCountry" data-arg="uk">🇬🇧 ${L('Reino Unido', 'United Kingdom')}</button><button class="${ON.country === 'es' ? 'on' : ''}" data-act="onCountry" data-arg="es">🇪🇸 ${L('España', 'Spain')}</button></div>
    ${ON.country === 'es' ? `<p class="xs mute" style="margin-top:6px">${L('Todo irá en euros, con IRPF y Seguridad Social españoles.', 'Everything will be in euros, with Spanish income tax (IRPF) and Social Security.')}</p>` : ''}</div>
    ${ON.country === 'es' ? `<label class="f">${L('¿En qué comunidad vives?', 'Which region do you live in?')}<select class="inp" data-on="ccaa" data-noi18n>${ccaaOpts(ON.ccaa)}</select></label>` : ''}
    <label class="f">${L('¿Cómo te llamas?', 'What\'s your name?')}<input class="inp" data-on="name" value="${esc(ON.name)}" autocomplete="given-name"></label>
    ${ON.country === 'es' ? `<div class="f">${L('¿Cómo quieres poner tu sueldo?', 'How do you want to enter your salary?')}
      <div class="seg"><button class="${ON.mode === 'es' ? 'on' : ''}" data-act="onMode" data-arg="es">${L('Bruto anual', 'Gross yearly')}</button><button class="${ON.mode === 'net' ? 'on' : ''}" data-act="onMode" data-arg="net">${L('Neto al mes', 'Net per month')}</button></div></div>
      ${ON.mode === 'es' ? `<label class="f">${L('Sueldo bruto anual (€)', 'Gross yearly salary (€)')}<input class="inp num" inputmode="decimal" data-on="gross" value="${esc(ON.gross)}" placeholder="28000"></label>
      <div class="f">${L('¿En cuántas pagas cobras?', 'How many payments a year?')}${onSeg('pagas', [['12', L('12 (extras prorrateadas)', '12 (extras spread)')], ['14', L('14 (extra jun. y dic.)', '14 (extra Jun & Dec)')]])}</div>
      <div class="grid2"><label class="f">${L('Hijos', 'Children')}<input class="inp num" inputmode="numeric" data-on="kids" value="${esc(ON.kids)}" placeholder="0"></label><label class="f">${L('Menores de 3', 'Under 3')}<input class="inp num" inputmode="numeric" data-on="kids3" value="${esc(ON.kids3)}" placeholder="0"></label></div>
      <p class="xs mute">${L('Calculo yo la retención de IRPF y la Seguridad Social (6,50 %). Si tu nómina tiene otro % de IRPF, podrás ponerlo luego en Ajustes. Con 14 pagas, la extra de junio y diciembre va a tu ahorro.', 'I\'ll work out IRPF withholding and Social Security (6.50%). If your payslip shows a different IRPF %, you can enter it later in Settings. With 14 payments, the June and December extra goes to your savings.')}</p>` : ''}` : `<div class="f">${L('¿Cómo quieres poner tu sueldo?', 'How do you want to enter your salary?')}
      <div class="seg"><button class="${ON.mode === 'uk' ? 'on' : ''}" data-act="onMode" data-arg="uk">${L('Bruto anual (Reino Unido)', 'Gross yearly (UK)')}</button><button class="${ON.mode === 'net' ? 'on' : ''}" data-act="onMode" data-arg="net">${L('Neto al mes', 'Net per month')}</button></div></div>`}
    ${ON.mode === 'uk' ? `<label class="f">${L('Sueldo bruto anual (£)', 'Gross yearly salary (£)')}<input class="inp num" inputmode="decimal" data-on="gross" value="${esc(ON.gross)}" placeholder="32000"></label>
      <div class="f">${L('¿Vives en Escocia?', 'Do you live in Scotland?')}${onSeg('scot', [[false, 'No'], [true, L('Sí', 'Yes')]])}</div>
      <label class="f">${L('Pensión de empresa: % que pones tú', 'Workplace pension: % you pay in')}<input class="inp num" inputmode="decimal" data-on="pension" value="${esc(ON.pension)}" placeholder="5"></label>
      <p class="xs mute">${L('Calculo yo el impuesto, la National Insurance y la pensión. Si tienes préstamo de estudiante u otros descuentos en la nómina, elige «Neto al mes» para que cuadre al céntimo.', 'I\'ll work out tax, National Insurance and your pension. If you have a student loan or other deductions on your payslip, choose "Net per month" so it matches to the penny.')}</p>
      <div class="f">${L('¿Empezaste este trabajo después del 6 de abril de este año fiscal?', 'Did you start this job after 6 April this tax year?')}${onSeg('started', [[false, L('No', 'No')], [true, L('Sí', 'Yes')]])}</div>
      ${ON.started ? `<div class="grid2"><label class="f">${L('Mes de tu primera nómina', 'Month of your first payslip')}<select class="inp" data-on="firstPay">${fpOpts.map(k => `<option value="${k}" ${k === ON.firstPay ? 'selected' : ''}>${keyLabel(k)}</option>`).join('')}</select></label><label class="f">${L('Lo que ganaste antes desde abril (£)', 'What you earned before, since April (£)')}<input class="inp num" inputmode="decimal" data-on="prevTax" value="${esc(ON.prevTax)}" placeholder="0"></label></div>
      <p class="xs mute">${L('Con esto calculo bien el impuesto de tus primeros meses, que suele ser más bajo.', 'This lets me work out the tax on your first months correctly, which is usually lower.')}</p>` : ''}`
    : ON.country === 'es' ? (ON.mode === 'net' ? `<label class="f">${L('Lo que te llega al mes (€)', 'What you receive per month (€)')}<input class="inp num" inputmode="decimal" data-on="net" value="${esc(ON.net)}" placeholder="1800"></label>` : '') : `<div class="grid2"><label class="f">${L('Lo que te llega al mes', 'What you receive per month')}<input class="inp num" inputmode="decimal" data-on="net" value="${esc(ON.net)}" placeholder="2200"></label><label class="f">${L('Moneda', 'Currency')}<select class="inp" data-on="cur"><option value="GBP" ${ON.cur === 'GBP' ? 'selected' : ''}>£ ${L('Libras', 'Pounds')}</option><option value="EUR" ${ON.cur === 'EUR' ? 'selected' : ''}>€ Euros</option></select></label></div>
      ${ON.cur === 'EUR' ? `<p class="xs mute">${L('La app trabaja en libras: convierto tu sueldo al cambio del día.', 'The app works in pounds: I convert your salary at today\'s rate.')}</p>` : ''}`}
    <label class="f">${L('Día del mes en que cobras', 'Day of the month you get paid')}<input class="inp num" inputmode="numeric" data-on="payday" value="${esc(ON.payday)}"></label>
    <div class="card flat row between"><span class="small mute b">${L('Neto al mes', 'Net per month')}</span><b class="num" data-ontot="net">${net > 0 ? money0(net) : '—'}</b></div>`;
  if (onStep === 1) body = `
    <p class="small mute">${L('Lo que pagas cada mes sí o sí. Deja en blanco lo que no tengas.', 'What you pay every month no matter what. Leave blank what you don\'t have.')}</p>
    <div style="display:grid;gap:8px">${ON.fixed.map((f, i) => `<div class="row" style="gap:8px"><input class="inp grow" data-onf="${i}|n" value="${esc(f.n)}" placeholder="${L('Nombre', 'Name')}"><input class="inp num" style="width:90px" inputmode="decimal" data-onf="${i}|a" value="${esc(f.a)}" placeholder="£"><input class="inp num" style="width:54px" inputmode="numeric" data-onf="${i}|d" value="${esc(f.d)}" aria-label="${L('Día', 'Day')}"><button class="icon-btn" data-act="onDelFixed" data-arg="${i}" aria-label="${L('Quitar', 'Remove')}">${icon('trash')}</button></div>`).join('')}</div>
    <p class="xs mute">${L('Nombre · importe (£) · día del mes en que se cobra', 'Name · amount (£) · day of the month it goes out')}</p>
    <button class="btn ghost sm" data-act="onAddFixed">${L('Añadir otro', 'Add another')}</button>
    <div class="card flat row between"><span class="small mute b">${L('Total fijos', 'Total fixed')}</span><b class="num" data-ontot="fixed">${money0(onFixed())}</b></div>`;
  if (onStep === 2) { onSuggest(); body = `
    <p class="small mute">${L('Lo que crees que gastas al mes en cada cosa. Te lo he rellenado con una sugerencia: cámbialo a tu gusto. Cada mes se ajusta solo a lo que gastes de verdad.', 'What you think you spend per month on each thing. I\'ve filled in a suggestion: change it as you like. Every month it adjusts itself to what you really spend.')}</p>
    ${[['food', L('Comida y súper', 'Food and groceries')], ['leisure', L('Ocio y salir', 'Leisure and going out')], ['transport', L('Transporte', 'Transport')], ['buffer', L('Imprevistos y compras', 'Unexpected and shopping')]].map(([k, l]) => `<label class="f">${l} (£)<input class="inp num" inputmode="decimal" data-onbud="${k}" value="${esc(ON.bud[k])}"></label>`).join('')}
    <div class="card flat" style="display:grid;gap:4px"><div class="row between small"><span class="mute b">${L('Neto', 'Net')}</span><b class="num">${money0(net)}</b></div><div class="row between small"><span class="mute b">${L('Fijos + presupuestos', 'Fixed + budgets')}</span><b class="num" data-ontot="fb">${money0(onFixed() + onBud())}</b></div><div class="row between small"><span class="b">${L('Te queda para ahorrar', 'Left to save')}</span><b class="num" data-ontot="left">${money0(net - onFixed() - onBud())}</b></div></div>`; }
  if (onStep === 3) body = `
    <p class="small mute">${L('Dime qué banco usas para cada cosa. Así te diré cuánto mover a cada uno cuando cobres.', 'Tell me which bank you use for each thing. That way I\'ll tell you how much to move to each one on payday.')}</p>
    ${bankSel('main', L('Donde cobras y pagas los fijos', 'Where you get paid and pay fixed costs'))}
    ${bankSel('spend', L('Con la que gastas en el día a día', 'Your everyday spending card'))}
    ${bankSel('save', L('Donde ahorras', 'Where you save'))}
    ${bankSel('invest', L('Donde inviertes (o invertirás)', 'Where you invest (or will)'))}
    ${ON.country === 'es' ? '' : `<label class="f">${L('Cuenta en euros (opcional)', 'Euro account (optional)')}<select class="inp" data-on="eurBank"><option value="__none" ${ON.eurBank === '__none' ? 'selected' : ''}>${L('No tengo', 'I don\'t have one')}</option>${EUR_OPTS.map(b => `<option ${ON.eurBank === b ? 'selected' : ''}>${b}</option>`).join('')}<option value="__other" ${ON.eurBank === '__other' ? 'selected' : ''}>${L('Otro…', 'Other…')}</option></select>${ON.eurBank === '__other' ? `<input class="inp" data-on="eurOther" value="${esc(ON.eurOther)}" placeholder="${L('Nombre del banco', 'Bank name')}" style="margin-top:6px">` : ''}</label>
    <p class="xs mute">${L('Si tienes ahorros en euros, la app los suma a tu patrimonio y te avisa de cuándo conviene cambiar libras a euros.', 'If you have savings in euros, the app adds them to your net worth and tells you when it\'s a good time to change pounds to euros.')}</p>`}`;
  if (onStep === 4) body = `
    <p class="small mute">${L('Para empezar con tus fondos en su sitio. Si no tienes nada todavía, déjalo en blanco.', 'So your funds start in the right place. If you don\'t have anything yet, leave it blank.')}</p>
    ${onInp('have.save', L('Lo que tienes ahorrado ahora (£)', 'What you have saved right now (£)'), '0')}
    ${onInp('have.invest', L('Lo que tienes invertido ahora (£)', 'What you have invested right now (£)'), '0')}
    ${ON.eurBank !== '__none' ? onInp('have.eur', L('Lo que tienes en euros (€)', 'What you have in euros (€)'), '0') : ''}
    <div class="f">${L('¿Debes dinero? (un préstamo, una tarjeta, a un familiar…)', 'Do you owe money? (a loan, a credit card, a relative…)')}${onSeg('debt.on', [[false, L('No', 'No')], [true, L('Sí', 'Yes')]])}</div>
    ${ON.debt.on ? `${onInp('debt.name', L('A quién o qué', 'Who or what'), L('Tarjeta, préstamo, mamá…', 'Credit card, loan, mum…'), false)}
      <div class="grid2">${onInp('debt.total', L('Lo que queda por pagar', 'Amount left to pay'), '1000')}<label class="f">${L('Moneda', 'Currency')}<select class="inp" data-onx="debt.cur"><option value="GBP" ${ON.debt.cur === 'GBP' ? 'selected' : ''}>£</option><option value="EUR" ${ON.debt.cur === 'EUR' ? 'selected' : ''}>€</option></select></label></div>
      ${onInp('debt.monthly', L('Lo que pagas al mes', 'What you pay per month'), '100')}
      <p class="xs mute">${L('La app aparta ese pago cada mes al repartir tu nómina, hasta que la deuda quede saldada.', 'The app sets that payment aside every month when it splits your pay, until the debt is paid off.')}</p>` : ''}`;
  if (onStep === 5) { onSuggestFunds(); const used = sum(Object.values(ON.fund).map(parseNum)) + onGoalM(); body = `
    <p class="small mute">${L('Cómo repartir lo que te sobra cada mes. Te lo he rellenado con una propuesta. Lo que no repartas va a Ahorro.', 'How to split what\'s left each month. I\'ve filled in a suggestion. Anything you don\'t assign goes to Savings.')}</p>
    <div class="card flat row between"><span class="small mute b">${L('Te sobra al mes', 'Left each month')}</span><b class="num">${money0(onFree())}</b></div>
    ${[['ahorro', L('Ahorro', 'Savings')], ['inversion', L('Inversión', 'Investing')], ['viajes', L('Viajes', 'Travel')], ['regalos', L('Regalos', 'Gifts')], ['margen', L('Margen (por si acaso)', 'Buffer (just in case)')]].map(([k, l]) => `<label class="f">${l} (£/${L('mes', 'month')})<input class="inp num" inputmode="decimal" data-onfund="${k}" value="${esc(ON.fund[k])}"></label>`).join('')}
    <label class="f">${L('Colchón de emergencia objetivo (£)', 'Emergency fund target (£)')}<input class="inp num" inputmode="decimal" data-on="ef" value="${esc(ON.ef)}"></label>
    <p class="xs mute">${L('Se suele recomendar 3 a 6 meses de gastos. Cuando lo completes, la app te propone invertir más.', '3 to 6 months of expenses is the usual advice. Once you reach it, the app suggests investing more.')}</p>
    <div class="b" style="margin-top:6px">${L('Un objetivo concreto (opcional)', 'A specific goal (optional)')}</div>
    ${onInp('goal.name', L('Para qué ahorras', 'What you\'re saving for'), L('Coche, máster, boda…', 'Car, master\'s, wedding…'), false)}
    <div class="grid2">${onInp('goal.amount', L('Cuánto necesitas (£)', 'How much you need (£)'), '3000')}${onInp('goal.months', L('En cuántos meses', 'In how many months'), '12')}</div>
    <div class="row between small"><span class="mute">${L('Te tocaría apartar', 'You\'d need to set aside')}</span><b class="num" data-ontot="goal">${money0(onGoalM())}/${L('mes', 'month')}</b></div>
    <div class="b" style="margin-top:6px">${L('Viajes', 'Trips')}</div>
    <div class="f">${L('¿Vuelas a menudo a casa o a algún sitio fijo?', 'Do you often fly home or somewhere regular?')}${onSeg('trip.on', [[false, L('No', 'No')], [true, L('Sí', 'Yes')]])}</div>
    ${ON.trip.on ? `${onInp('trip.place', L('Adónde', 'Where to'), L('España, Polonia, Escocia…', 'Spain, Poland, Scotland…'), false)}
      <div class="grid2">${onInp('trip.from', L('Aeropuerto de salida', 'Departure airport'), 'LON, MAN…', false)}${onInp('trip.to', L('Aeropuerto de llegada', 'Arrival airport'), 'MAD, BCN…', false)}</div>
      <div class="grid2">${onInp('trip.every', L('Cada cuántas semanas', 'Every how many weeks'), '8')}${onInp('trip.cost', L('Coste ida y vuelta (£)', 'Return trip cost (£)'), '150')}</div>
      <div class="row between small"><span class="mute">${L('Eso son unos', 'That\'s about')}</span><b class="num" data-ontot="trip">${money0(onTripM())}/${L('mes', 'month')}</b></div>
      <p class="xs mute">${L('En Viajes te planifico los vuelos y te digo cuándo comprarlos. Usa el código de aeropuerto (LON vale para todo Londres).', 'In Trips I plan your flights and tell you when to buy them. Use the airport code (LON covers all of London).')}</p>` : ''}
    <div class="card flat row between"><span class="b">${L('Sin repartir', 'Unassigned')}</span><b class="num" data-ontot="un">${money0(onFree() - used)}</b></div>`; }
  return `<section class="view" style="gap:14px">
  <div class="row" style="gap:12px">${RAMON_HEAD(52)}<div><h1 class="page-title" style="margin:0">${L('Vamos a personalizar tu app', 'Let\'s personalise your app')}</h1><p class="page-sub" style="margin:0">${L(`Paso ${onStep + 1} de ${steps.length} · ${steps[onStep]}`, `Step ${onStep + 1} of ${steps.length} · ${steps[onStep]}`)}</p></div></div>
  <div class="steps">${steps.map((_, i) => `<i class="${i <= onStep ? 'on' : ''}"></i>`).join('')}</div>
  <div class="card" style="display:grid;gap:12px">${body}</div>
  <div class="btns">${onStep ? `<button class="btn ghost" data-act="onBack">${L('Atrás', 'Back')}</button>` : `<button class="btn ghost" data-go="welcome">${L('Atrás', 'Back')}</button>`}<button class="btn" data-act="onNext">${onStep === last ? L('Crear mi app', 'Create my app') : L('Siguiente', 'Next')}</button></div>
  <p class="xs mute" style="text-align:center">${L('Todo se guarda solo en este móvil. Podrás cambiarlo cuando quieras en Ajustes, Fondos y Gastos, o diciéndoselo a', 'Everything is stored only on this phone. You can change it any time in Settings, Funds and Spending, or by telling')} ${ASSIST}.</p>
</section>`;
};
function afterSetup() {
  const keep = () => {
    $$('[data-on]').forEach(i => ON[i.dataset.on] = i.value);
    $$('[data-onx]').forEach(i => { const [a, b] = i.dataset.onx.split('.'); ON[a][b] = i.value; });
    $$('[data-onf]').forEach(i => { const [k, f] = i.dataset.onf.split('|'); ON.fixed[+k][f] = i.value; });
    $$('[data-onbud]').forEach(i => ON.bud[i.dataset.onbud] = i.value);
    $$('[data-onfund]').forEach(i => ON.fund[i.dataset.onfund] = i.value);
    $$('[data-onb]').forEach(i => ON.banks[i.dataset.onb] = i.value);
    $$('[data-onbo]').forEach(i => ON.other[i.dataset.onbo] = i.value);
  };
  const tot = () => {
    const net = onNet(), fx = onFixed(), bd = onBud(), used = sum(Object.values(ON.fund).map(parseNum)) + onGoalM();
    const T = {net, fixed:fx, fb:fx + bd, left:net - fx - bd, un:onFree() - used, goal:onGoalM(), trip:onTripM()};
    $$('[data-ontot]').forEach(e => { const k = e.dataset.ontot, v = T[k]; e.textContent = k === 'net' && !(v > 0) ? '—' : money(v, 'GBP') + (k === 'goal' || k === 'trip' ? '/' + L('mes', 'month') : ''); e.classList.toggle('neg', v < -1); });
  };
  const refund = () => { if (onStep !== 5 || ON.fundTouched) return; onSuggestFunds(); $$('[data-onfund]').forEach(i => i.value = ON.fund[i.dataset.onfund]); };
  $$('[data-onfund]').forEach(i => i.addEventListener('input', () => { ON.fundTouched = true; }));
  $$('#view input, #view select').forEach(i => { i.oninput = () => { keep(); refund(); tot(); }; if (i.tagName === 'SELECT') i.onchange = () => { keep(); render(); }; });
  onKeep = keep;
}
let onKeep = () => {};
function finishSetup() {
  const acc = {}, accId = (name, cur = 'GBP') => { const id = (name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'banco') + (cur === 'EUR' ? 'eur' : ''); acc[id] ||= {id, name:cur === 'EUR' && Object.values(acc).some(a => a.name === name) ? name + ' €' : name, cur, roles:[]}; return id; };
  const bn = k => ON.banks[k] === '__other' ? (ON.other[k].trim() || L('Mi banco', 'My bank')) : ON.banks[k];
  const main = accId(bn('main')), spend = accId(bn('spend')), sv = accId(bn('save')), inv = accId(bn('invest'));
  acc[main].roles.push(L('nómina y fijos', 'salary and fixed costs')); acc[spend].roles.push(L('gasto del día a día', 'everyday spending')); acc[sv].roles.push(L('ahorro', 'savings')); acc[inv].roles.push(L('inversión', 'investing'));
  let eurAcc = null;
  if (ON.eurBank !== '__none') { const nmE = ON.eurBank === '__other' ? (ON.eurOther.trim() || L('Banco en euros', 'Euro bank')) : ON.eurBank; eurAcc = accId(nmE, 'EUR'); acc[eurAcc].roles.push(L('ahorro en euros', 'savings in euros')); }
  const B = blank();
  const nm = {ahorro:L('Ahorro', 'Savings'), inversion:L('Inversión', 'Investing'), viajes:L('Viajes', 'Travel'), regalos:L('Regalos', 'Gifts'), margen:L('Margen', 'Buffer')};
  const uk = ON.mode === 'uk';
  B.settings = {...B.settings, ready:true, country:ON.country, name:ON.name.trim(), payday:clamp(Math.round(parseNum(ON.payday)) || 1, 1, 31), payMode:ON.mode, grossAnnual:uk || ON.mode === 'es' ? parseNum(ON.gross) : 0, netMonthly:ON.mode === 'net' ? parseNum(ON.net) : 0, pagas:ON.mode === 'es' ? +ON.pagas || 12 : 12, kids:Math.round(parseNum(ON.kids)) || 0, kids3:Math.round(parseNum(ON.kids3)) || 0, payCur:ON.cur, efTarget:parseNum(ON.ef) || 0, mainAcc:main, spendAcc:spend, autoB:true, pensionPct:uk ? (ON.pension === '' ? 5 : parseNum(ON.pension)) : 0, firstPay:uk && ON.started ? ON.firstPay : '', prevTaxable:uk && ON.started ? parseNum(ON.prevTax) : 0, scot:ON.country === 'uk' && !!ON.scot, ccaa:ON.country === 'es' ? ON.ccaa : '', onboarded:ymd(today()), tour:'todo'};
  B.accounts = Object.values(acc).map(a => ({id:a.id, name:a.name, cur:a.cur, role:a.roles.join(' · ').replace(/^./, c => c.toUpperCase())}));
  B.funds = B.funds.filter(f => f.id !== 'eur' || eurAcc).map(f => f.id === 'eur'
    ? {...f, name:`Euros (${acc[eurAcc].name.replace(/ €$/, '')})`, account:eurAcc, balance:parseNum(ON.have.eur)}
    : {...f, name:nm[f.id] || f.name, alloc:parseNum(ON.fund[f.id]), target:f.id === 'ahorro' ? parseNum(ON.ef) : 0, balance:f.id === 'ahorro' ? parseNum(ON.have.save) : f.id === 'inversion' ? parseNum(ON.have.invest) : 0, account:f.id === 'ahorro' ? sv : f.id === 'inversion' ? inv : main});
  if (onGoalM()) B.funds.push({id:'g' + uid(), name:ON.goal.name.trim(), icon:'other', color:PALETTE[6], alloc:onGoalM(), balance:0, cur:'GBP', target:parseNum(ON.goal.amount), account:sv, kind:'save'});
  const a = parseNum(ON.fund.ahorro), iv = parseNum(ON.fund.inversion);
  B.planB = {ahorro:Math.round(a * .4), inversion:Math.round(iv + a * .6), viajes:parseNum(ON.fund.viajes), regalos:parseNum(ON.fund.regalos), margen:parseNum(ON.fund.margen)};
  const bnm = {food:L('Comida', 'Food'), leisure:L('Ocio', 'Leisure'), transport:L('Transporte', 'Transport'), buffer:L('Imprevistos', 'Unexpected')};
  B.budgets = B.budgets.map(b => ({...b, name:bnm[b.id], est:parseNum(ON.bud[b.id])}));
  B.fixed = ON.fixed.filter(f => parseNum(f.a) > 0 && f.n.trim()).map(f => ({id:uid(), name:f.n.trim(), amount:parseNum(f.a), cur:'GBP', day:clamp(Math.round(parseNum(f.d)) || 1, 1, 31), account:main, kind:f.k || 'other', active:true}));
  const dt = parseNum(ON.debt.total), dm = parseNum(ON.debt.monthly);
  if (ON.debt.on && dt > 0 && dm > 0) {
    const sched = []; let left = dt; const k0 = B.settings.firstPay && B.settings.firstPay > curKey() ? B.settings.firstPay : curKey();
    for (let i = 0; left > 0.004 && i < 120; i++) { const v = Math.round(Math.min(dm, left) * 100) / 100; sched.push({key:addKey(k0, i), amount:v}); left -= v; }
    B.debts = [{id:'d' + uid(), name:ON.debt.name.trim() || L('Deuda', 'Debt'), cur:ON.debt.cur, total:dt, paid:0, account:main, schedule:sched}];
  }
  B.travel = ON.trip.on && ON.trip.place.trim()
    ? {from:(ON.trip.from.trim() || 'LON').toUpperCase(), to:ON.trip.to.trim().toUpperCase(), every:Math.max(1, Math.round(parseNum(ON.trip.every)) || 8), cost:parseNum(ON.trip.cost) || 120, nights:3, place:ON.trip.place.trim()}
    : {from:'LON', to:'', every:0, cost:120, nights:3, place:''};
  S = migrate(B); save(); ON = null; onStep = 0;
  location.hash = 'inicio'; render();
  setTimeout(() => startTour(), 700);
}
Object.assign(ACT, {
  onMode: el => { onKeep(); ON.mode = el.dataset.arg; render(); },
  onCountry: el => { onKeep(); const c = el.dataset.arg; if (c === ON.country) return; ON.country = c;
    if (c === 'es') { ON.mode = 'es'; ON.cur = 'EUR'; ON.eurBank = '__none'; if (!onFixed()) ON.fixed = FIXED_ES(); else { ON.fixed = ON.fixed.filter(f => f.n !== 'Council Tax' && f.n !== 'TV Licence'); ON.fixed.forEach(f => { if (f.k === 'home' && /facturas|bills/i.test(f.n)) f.n = L('Facturas (luz, agua, gas)', 'Bills (electricity, water, gas)'); }); } if (ON.trip.from === 'LON') ON.trip.from = 'MAD'; ON.banks = {main:'BBVA', spend:'BBVA', save:'ING', invest:'MyInvestor'}; }
    else { ON.mode = 'uk'; ON.cur = 'GBP'; if (!onFixed()) ON.fixed = FIXED_UK(); else if (!ON.fixed.some(f => f.n === 'Council Tax')) ON.fixed.splice(2, 0, {k:'home', n:'Council Tax', a:'', d:1}); if (ON.trip.from === 'MAD') ON.trip.from = 'LON'; ON.banks = {main:'Monzo', spend:'Revolut', save:'Monzo', invest:'Trading 212'}; }
    render(); },
  onSet: el => { onKeep(); const [p, v] = el.dataset.arg.split('|'), [a, b] = p.split('.'), val = v === 'true' ? true : v === 'false' ? false : v; if (b) ON[a][b] = val; else ON[a] = val; render(); },
  onAddFixed: () => { onKeep(); ON.fixed.push({k:'other', n:'', a:'', d:1}); render(); },
  onDelFixed: el => { onKeep(); ON.fixed.splice(+el.dataset.arg, 1); render(); },
  onBack: () => { onKeep(); onStep = Math.max(0, onStep - 1); render(); window.scrollTo(0, 0); },
  onNext: () => {
    onKeep();
    if (onStep === 0) { if (!ON.name.trim()) { toast(L('Escribe tu nombre', 'Enter your name')); return; } if (!(onNet() > 0)) { toast(L('Escribe tu sueldo', 'Enter your salary')); return; } }
    if (onStep === 4 && ON.debt.on && parseNum(ON.debt.total) > 0 && !(parseNum(ON.debt.monthly) > 0)) { toast(L('Pon cuánto pagas al mes', 'Enter how much you pay per month')); return; }
    if (onStep === ONSTEPS().length - 1) { finishSetup(); return; }
    onStep++; render(); window.scrollTo(0, 0);
  },
  tour: () => { closeSheet(); location.hash = 'inicio'; setTimeout(() => startTour(), 350); },
});

/* ---------- Tutorial guiado (usuarios nuevos) ---------- */
let TOUR = null;
function tourSteps() {
  const nm = S.settings.name ? ', ' + S.settings.name : '';
  const st = [
    {go:'inicio', pose:'hola', t:L(`¡Hola${nm}! Soy Ramón, tu asistente. Te enseño la app en un minuto. Puedes saltarlo cuando quieras.`, `Hi${nm}! I'm Luna, your assistant. Let me show you around the app in a minute. You can skip it any time.`)},
    {go:'inicio', sel:'.hero', t:preStart() ? L('Aquí ves cuándo llega tu primera nómina y cuánto será. Hasta entonces, la app va preparando tu plan.', 'Here you see when your first pay arrives and how much it will be. Until then, the app gets your plan ready.') : L('Esto es lo que puedes gastar hasta el próximo día de cobro, ya descontados tus fijos y lo que va a tus fondos. La barra se llena según gastas.', 'This is what you can spend until your next payday, after your fixed costs and what goes to your funds. The bar fills up as you spend.')},
    {go:'inicio', sel:'.paycta', t:L('El día de cobro pulsa «He cobrado»: pones lo que te ha llegado y te digo cuánto mover a cada cuenta y a cada fondo.', 'On payday tap "I\'ve been paid": enter what you received and I\'ll tell you how much to move to each account and fund.')},
    {go:'inicio', sel:'.card.goal', t:L('Tu ahorro previsto del mes. Si gastas menos de lo planeado sube, y si te pasas, te aviso.', 'Your expected savings this month. It goes up if you spend less than planned, and I\'ll warn you if you overspend.')},
    {go:'inicio', sel:'#tabs .fab', t:L('Con el botón + apuntas un gasto en dos segundos: importe, qué es, y listo.', 'Use the + button to log an expense in two seconds: amount, what it was, done.')},
    {go:'inicio', sel:'#ramonBtn', t:L('Y aquí estoy yo. Escríbeme o háblame: «cena 45 el viernes y taxi 12». También leo el extracto CSV de tu banco sin duplicar nada. Entiendo español e inglés.', 'And here I am. Type or talk to me: "dinner 45 on Friday and taxi 12". I can also read your bank\'s CSV statement without duplicating anything. I understand English and Spanish.')},
    {go:'gastos', sel:'#tabs [data-go="gastos"]', t:L('En Gastos están tus presupuestos y tus gastos fijos. Los presupuestos aprenden de lo que gastas de verdad y se ajustan solos cada mes.', 'Spending has your budgets and fixed costs. Budgets learn from what you really spend and adjust themselves every month.')},
    {go:'fondos', sel:'#tabs [data-go="fondos"]', t:L('En Fondos, cada libra tiene un trabajo: ahorro, inversión, viajes… Abajo ves la previsión de cuánto tendrás en cada uno.', 'In Funds, every pound has a job: savings, investing, travel… Further down you see a forecast of how much each one will have.')},
    {go:'mercados', sel:'#tabs [data-go="mercados"]', t:ESP() ? L('En Mercados sigues tus acciones y los grandes índices de bolsa.', 'Markets tracks your shares and the major stock indices.') : L('En Mercados sigues la libra frente al euro, tus acciones y los grandes índices, con consejos de cuándo cambiar dinero.', 'Markets tracks the pound against the euro, your shares and the major indices, with tips on when to change money.')},
    {go:'inicio', sel:'#top [data-go="revision"]', t:L('Revisión mantiene el plan al día: el domingo apuntas la semana, el día de cobro confirmas la nómina y a fin de mes cierras. Te mando avisos si los activas.', 'Review keeps the plan up to date: on Sunday you log the week, on payday you confirm your pay, and at month end you close it. I\'ll send reminders if you turn them on.')},
    {go:'inicio', sel:'#top [data-act="more"]', t:L('Aquí tienes más herramientas: tickets y garantías, simulador, viajes, patrimonio… y Ajustes, donde puedes cambiar el idioma o volver a ver este tutorial.', 'Here you\'ll find more tools: receipts and warranties, simulator, trips, net worth… and Settings, where you can change the language or watch this tour again.')},
    {go:'inicio', pose:'celebrando', t:L('¡Ya está! Empieza apuntando tu primer gasto o diciéndome lo que has gastado hoy.', 'That\'s it! Start by logging your first expense or telling me what you spent today.'), end:true},
  ];
  return st;
}
function startTour() {
  if (!S.settings.ready || $('#tour')) return;
  const el = document.createElement('div'); el.id = 'tour'; el.setAttribute('data-noi18n', ''); document.body.appendChild(el);
  TOUR = {i:0, steps:tourSteps(), el};
  window.addEventListener('resize', tourPlace);
  tourShow();
}
function tourEnd() {
  if (!TOUR) return; TOUR.el.remove(); TOUR = null; window.removeEventListener('resize', tourPlace);
  if (S.settings.tour !== 'done') { S.settings.tour = 'done'; save(); }
  if (route() !== 'inicio') location.hash = 'inicio';
}
function tourShow() {
  const T = TOUR; if (!T) return;
  let s = T.steps[T.i];
  if (route() !== s.go) { location.hash = s.go; setTimeout(tourShow, 260); return; }
  if (s.sel && !$(s.sel)) { T.i++; if (T.i >= T.steps.length) return tourEnd(); return tourShow(); }
  const n = T.steps.length, last = T.i === n - 1;
  const fig = s.pose ? `<div class="tfig">${RAMON_SVG(80, true, s.pose)}</div>` : '';
  T.el.innerHTML = `<div class="thole ${s.sel ? '' : 'none'}"></div><div class="tbub" role="dialog" aria-live="polite">${fig}<div class="row" style="gap:10px;align-items:flex-start">${s.pose ? '' : RAMON_HEAD(36)}<p>${esc(s.t)}</p></div>
    <div class="row between" style="margin-top:12px"><div class="tdots">${T.steps.map((_, i) => `<i class="${i === T.i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="row" style="gap:8px">${last ? '' : `<button class="btn ghost sm" data-t="skip">${L('Saltar', 'Skip')}</button>`}${T.i ? `<button class="btn ghost sm" data-t="back" aria-label="${L('Atrás', 'Back')}">‹</button>` : ''}<button class="btn sm" data-t="next">${last ? L('Empezar', 'Let\'s go') : L('Siguiente', 'Next')}</button></div></div></div>`;
  T.el.onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; const a = b.dataset.t; if (a === 'skip' || (a === 'next' && last)) return tourEnd(); T.i = a === 'back' ? Math.max(0, T.i - 1) : T.i + 1; if (a === 'back') { while (T.i > 0 && T.steps[T.i].sel && !$(T.steps[T.i].sel)) T.i--; } tourShow(); };
  const tg = s.sel && $(s.sel);
  if (tg && !tg.closest('#tabs, #top')) { const r = tg.getBoundingClientRect(); if (r.top < 70 || r.bottom > innerHeight - 260) window.scrollTo(0, Math.max(0, scrollY + r.top - 90)); }
  else if (!tg) window.scrollTo(0, 0);
  requestAnimationFrame(tourPlace);
}
function tourPlace() {
  const T = TOUR; if (!T) return; const s = T.steps[T.i], hole = $('.thole', T.el), bub = $('.tbub', T.el); if (!hole || !bub) return;
  const tg = s.sel && $(s.sel);
  if (!tg) { bub.style.top = Math.max(20, (innerHeight - bub.offsetHeight) / 2) + 'px'; return; }
  const r = tg.getBoundingClientRect(), p = 6;
  Object.assign(hole.style, {left:r.left - p + 'px', top:r.top - p + 'px', width:r.width + p * 2 + 'px', height:r.height + p * 2 + 'px'});
  const below = r.bottom + 14 + bub.offsetHeight < innerHeight - 8 && r.top < innerHeight / 2;
  bub.style.top = (below ? r.bottom + 14 : Math.max(10, r.top - 14 - bub.offsetHeight)) + 'px';
}

/* ---------- Perfil España: todo en euros ---------- */
function esFix(root) {
  if (!ESP() || !root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  const fx = t => t.replace(/£ ?(Libras|Pounds)/g, '€ Euros').replace(/\bCada libra\b/g, 'Cada euro').replace(/\bcada libra\b/g, 'cada euro').replace(/\bEvery pound\b/g, 'Every euro').replace(/\bevery pound\b/g, 'every euro').replace(/\(£\)/g, '(€)').replace(/£/g, '€').replace(/\blibras\b/g, 'euros').replace(/\bLibras\b/g, 'Euros').replace(/\bpounds\b/g, 'euros').replace(/\bPounds\b/g, 'Euros');
  while ((n = w.nextNode())) { if (/£|ibras|ounds/.test(n.nodeValue)) { const v = fx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } }
  root.querySelectorAll?.('[placeholder]').forEach(e => { const p = e.getAttribute('placeholder'); if (/£|ibras|ounds/.test(p)) e.setAttribute('placeholder', fx(p)); });
  root.querySelectorAll?.('select').forEach(sel => { const v = [...sel.options].map(o => o.value); if (v.includes('EUR') && v.includes('GBP') && v.length <= 3) { const l = sel.closest('label.f'); if (l && !l.hidden) l.hidden = true; } });
  root.querySelectorAll?.('[data-c="EUR"]').forEach(b => { const g = b.closest('.seg'); if (g && !g.hidden) g.hidden = true; });
}
new MutationObserver(ms => { if (!ESP()) return; const seen = new Set(); ms.forEach(m => { const r = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (r && !seen.has(r)) { seen.add(r); esFix(r); } }); }).observe(document.body, {childList:true, subtree:true, characterData:true});

/* ---------- Arranque ---------- */
if (!checkPlanLink()) {
  if (route() === 'nuevo') { history.replaceState(null, '', '#inicio'); render(); if (S.settings.ready) txSheet(); }
  else if (route() === 'cobro' || route() === 'cierre') { const a = route(); history.replaceState(null, '', '#revision'); render(); if (S.settings.ready) a === 'cobro' ? startCycleSheet() : closeSheetCycle(pendingCloses()[0] || curKey()); }
  else render();
}
$('#ramonBtn').innerHTML = RAMON_HEAD(42);
if (S.lock?.on) showLock();
setTimeout(() => $('#splash').classList.add('out'), 350);
setTimeout(() => $('#splash').remove(), 800);
if (S.settings.ready && S.settings.tour === 'todo' && !S.lock?.on) setTimeout(startTour, 900);
loadFX().then(() => { if (['inicio', 'mercados', 'fondos'].includes(route())) render(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).then(reg => { document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtrl && !reloaded && $('#sheetWrap').hidden) { reloaded = true; location.reload(); } });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('#sheetWrap').hidden) render(); });
})();
