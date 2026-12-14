import webpush from 'web-push';

const PUBLIC_KEY = 'BBP-CB45XGe7O9Vu2hL5ytviB8jeTrU5N47zjC5VJpP_xPsRNe-udRzusYTWF_1IsfCOhKOYap5xOV-3coGuYBQ';
const APP = 'https://ramonln03.github.io/ramoney/';
const MSG = {
  sunday: {title: 'Revisión del domingo', body: 'Ramón te espera: súbele los extractos de la semana y lo cuadra todo.', url: APP + '#ramon', tag: 'sunday'},
  close: {title: 'Mañana cobras', body: 'Cierra el mes: confirma lo que has gastado y el plan se reajusta.', url: APP + '#cierre', tag: 'close'},
  payday: {title: 'Día de cobro', body: 'Confirma tu nómina y reparte el dinero entre tus fondos.', url: APP + '#cobro', tag: 'payday'},
};
const RULES = {
  '7 14 * * 0': ['sunday', true], '7 15 * * 0': ['sunday', false],
  '7 19 14 * *': ['close', true], '7 20 14 * *': ['close', false],
  '7 8 15 * *': ['payday', true], '7 9 15 * *': ['payday', false],
};
const isBST = () => /GMT\+1/.test(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', timeZoneName: 'shortOffset'}).format(new Date()));

let kind = process.env.KIND || '';
const sched = process.env.SCHED || '';
if (!kind) {
  const r = RULES[sched];
  if (!r) { console.log('Sin regla para', sched); process.exit(0); }
  if (r[1] !== isBST()) { console.log('Hora no aplicable hoy (cambio de horario)'); process.exit(0); }
  kind = r[0];
}
const msg = MSG[kind] || MSG.sunday;
if (!process.env.VAPID_PRIVATE_KEY || !process.env.PUSH_SUBSCRIPTION) { console.log('Faltan los secretos VAPID_PRIVATE_KEY o PUSH_SUBSCRIPTION'); process.exit(1); }
webpush.setVapidDetails('mailto:ramoney@users.noreply.github.com', PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY.trim());
let subs = JSON.parse(process.env.PUSH_SUBSCRIPTION);
if (!Array.isArray(subs)) subs = [subs];
let ok = 0;
for (const s of subs) {
  try { await webpush.sendNotification(s, JSON.stringify(msg), {TTL: 6 * 3600, urgency: 'normal'}); ok++; }
  catch (e) { console.log('Error enviando:', e.statusCode, e.body); }
}
console.log('Enviadas', ok, 'de', subs.length, '·', kind);
if (!ok) process.exit(1);
