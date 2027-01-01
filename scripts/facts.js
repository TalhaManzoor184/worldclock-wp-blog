/**
 * Time facts from the IANA database. Usage:
 *   node scripts/facts.js changes 2027 America/New_York Europe/London
 *   node scripts/facts.js diff 2027-03-20T13:00Z America/New_York Europe/London
 */
const [mode, when, ...zones] = process.argv.slice(2);
if (!['changes', 'diff'].includes(mode) || !zones.length) { console.log('See the usage comment in scripts/facts.js'); process.exit(1); }
console.log(`tz database ${process.versions.tz}`);
const off = (z, t) => { // minutes ahead of UTC
  const s = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'longOffset' }).formatToParts(t).find(p => p.type === 'timeZoneName').value;
  const m = s.match(/([+-])(\d\d):(\d\d)/);
  return m ? (m[1] === '-' ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
};
const utc = m => `UTC${m < 0 ? '-' : '+'}${Math.floor(Math.abs(m) / 60)}${m % 60 ? ':' + String(Math.abs(m) % 60).padStart(2, '0') : ''}`;
const at = (ms, o) => new Date(ms + o * 60000).toUTCString().replace(':00 GMT', '');
for (const z of zones) {
  if (mode === 'diff') { const t = new Date(when), o = off(z, t); console.log(`${z}: ${at(+t, o)} ${utc(o)}`); continue; }
  const start = Date.UTC(+when, 0, 1), end = Date.UTC(+when + 1, 0, 1);
  let prev = off(z, new Date(start)), found = false;
  console.log(`${z}: starts ${when} at ${utc(prev)}`);
  for (let t = start; t < end; t += 30 * 60000) {
    const o = off(z, new Date(t));
    if (o !== prev) { found = true; console.log(`  ${at(t, prev)} -> ${at(t, o)}  ${utc(prev)} to ${utc(o)}`); prev = o; }
  }
  if (!found) console.log('  no change');
}
