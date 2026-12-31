// Misst alle Klänge in Chromium und schreibt src/klang/pegel.js, damit sie zueinander gleich laut wirken. Aufruf: node werkzeuge/miss-klang.js
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
// Ziel je Gruppe: Lautheit der lautesten 50 Millisekunden oberhalb von 220 Hz
const ZIEL = { treffer: 0.12, stimmen: 0.07, geraeusche: 0.07, umgebung: 0.028 };
const EINZELN = {
  schritt: 0.014,
  schwung: 0.045,
  gold: 0.05,
  fund: 0.035,
  beute: 0.05,
  trank: 0.05,
  tod: 0.12,
  getroffen: 0.08,
};

const server = createServer(async (q, a) => {
  const text = q.url.endsWith('.js') ? await readFile('.' + q.url).catch(() => '') : '<p>';
  a.writeHead(200, { 'content-type': q.url.endsWith('.js') ? 'text/javascript' : 'text/html' }).end(text);
}).listen(0);
const browser = await chromium.launch();
const seite = await browser.newPage();
await seite.goto(`http://localhost:${server.address().port}/`);
const gemessen = await seite.evaluate(async () => {
  const lade = (n) => import(`/src/klang/${n}.js`);
  const { TREFFER } = await lade('stoffe');
  const { STIMMEN } = await lade('stimmen');
  const { GERAEUSCHE } = await lade('geraeusche');
  const { UMGEBUNG } = await lade('umgebung');
  const RATE = 24000;
  const miss = async (klang) => {
    const ctx = new OfflineAudioContext(1, RATE * 2, RATE);
    const aus = ctx.createBiquadFilter();
    Object.assign(aus, { type: 'highpass' }).frequency.value = 220;
    aus.connect(ctx.destination);
    klang({ ctx, aus, t: 0.02 });
    const d = (await ctx.startRendering()).getChannelData(0);
    let laut = 0;
    for (let k = 0; k + 1200 < d.length; k += 300)
      laut = Math.max(laut, Math.sqrt(d.slice(k, k + 1200).reduce((s, v) => s + v * v, 0) / 1200));
    return laut;
  };
  const gruppe = async (klaenge, wert) => {
    const paare = [];
    for (const [n, f] of Object.entries(klaenge)) {
      const laeufe = [];
      for (let k = 0; k < 5; k++) laeufe.push(await miss((o) => f(o, wert)));
      paare.push([n, laeufe.sort((a, b) => a - b)[2]]);
    }
    return Object.fromEntries(paare);
  };
  return {
    treffer: await gruppe(TREFFER, 0.6),
    stimmen: await gruppe(STIMMEN, { hoch: 1, tod: true }),
    geraeusche: await gruppe(GERAEUSCHE, 0.6),
    umgebung: await gruppe(UMGEBUNG),
  };
});
await browser.close();
server.close();
const pegel = {};
for (const [g, klaenge] of Object.entries(gemessen))
  pegel[g] = Object.fromEntries(
    Object.entries(klaenge).map(([n, laut]) => [n, +((EINZELN[n] ?? ZIEL[g]) / laut).toFixed(2)]),
  );
const kopf =
  '// Ausgleich der Lautstärken, damit alle Klänge zueinander passen. Erzeugt von werkzeuge/miss-klang.js.\n';
await writeFile('src/klang/pegel.js', `${kopf}export const PEGEL = ${JSON.stringify(pegel)};\n`);
