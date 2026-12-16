import webpush from 'web-push';

// Avisos de RaMoney para varios móviles. Cada móvil está en el secreto PUSH_SUBSCRIPTION
// (un código o una lista [código, código, ...]). Cada código lleva su idioma y su día de cobro.
const PUBLIC_KEY = 'BBP-CB45XGe7O9Vu2hL5ytviB8jeTrU5N47zjC5VJpP_xPsRNe-udRzusYTWF_1IsfCOhKOYap5xOV-3coGuYBQ';
const APP = 'https://ramonln03.github.io/ramoney/';
const MSG = {
  es: {
    sunday: {title: 'Revisión del domingo', body: 'Ramón te espera: súbele los extractos de la semana y lo cuadra todo.', url: APP + '#ramon'},
    close: {title: 'Mañana cobras', body: 'Cierra el mes: confirma lo que has gastado y el plan se reajusta.', url: APP + '#cierre'},
    payday: {title: 'Día de cobro', body: 'Dile a Ramón cuánto has cobrado y te reparte el dinero entre tus fondos.', url: APP + '#ramon'},
  },
  en: {
    sunday: {title: 'Sunday review', body: 'Luna is waiting: upload this week\'s statements and she\'ll match everything up.', url: APP + '#ramon'},
    close: {title: 'Payday is tomorrow', body: 'Close the month: confirm what you spent and the plan readjusts.', url: APP + '#cierre'},
    payday: {title: 'Payday', body: 'Tell Luna how much you were paid and she\'ll split it between your funds.', url: APP + '#ramon'},
  },
};

// Hora y fecha de Londres ahora
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', hourCycle: 'h23', weekday: 'short'}).formatToParts(new Date()).map(p => [p.type, p.value]));
const Y = +parts.year, M = +parts.month, D = +parts.day, H = +parts.hour, SUN = parts.weekday === 'Sun';
const daysIn = (y, m) => new Date(y, m, 0).getDate();
const payDay = (pd, y, m) => Math.min(Math.max(1, +pd || 15), daysIn(y, m));
const tomorrow = (() => { const d = new Date(Date.UTC(Y, M - 1, D + 1)); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; })();

const forced = process.env.KIND || '';
function kindsFor(sub) {
  if (forced) return [forced];
  const out = [];
  if (SUN && H === 15) out.push('sunday');
  if (H === 20 && tomorrow[2] === payDay(sub.payday, tomorrow[0], tomorrow[1])) out.push('close');
  if (H === 9 && D === payDay(sub.payday, Y, M)) out.push('payday');
  return out;
}

const raw = process.env.PUSH_SUBSCRIPTIONS || process.env.PUSH_SUBSCRIPTION;
if (!process.env.VAPID_PRIVATE_KEY || !raw) { console.log('Faltan los secretos VAPID_PRIVATE_KEY o PUSH_SUBSCRIPTION'); process.exit(1); }
webpush.setVapidDetails('mailto:ramoney@users.noreply.github.com', PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY.trim());
let subs = JSON.parse(raw);
if (!Array.isArray(subs)) subs = [subs];

let sent = 0, due = 0;
for (const s of subs) {
  const lang = s.lang === 'en' ? 'en' : 'es';
  for (const kind of kindsFor(s)) {
    due++;
    const m = MSG[lang][kind] || MSG[lang].sunday;
    try {
      await webpush.sendNotification({endpoint: s.endpoint, keys: s.keys}, JSON.stringify({...m, tag: kind}), {TTL: 6 * 3600, urgency: 'normal'});
      sent++;
    } catch (e) { console.log('Error enviando a un móvil:', e.statusCode, e.body); }
  }
}
console.log(`Londres ${D}/${M} ${H}:00 · ${subs.length} móviles · ${due} avisos tocaban · ${sent} enviados`);
if (due && !sent) process.exit(1);
