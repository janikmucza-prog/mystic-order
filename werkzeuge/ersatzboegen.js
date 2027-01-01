// Lässt das Spiel jede Klasse mit ihrer Startwaffe malen und legt das Blatt als fertigen Bogen ab: bilder/figuren/<klasse>.webp
// samt Maßen. Den bekommen Geräte ohne WebGL 2. Aufruf nach packe_helden.py: node werkzeuge/ersatzboegen.js. Braucht Playwright.
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const ARTEN = { '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
const MASSE = 'bilder/figuren/masse.json';

// Läuft im Browser. Gibt je Klasse das Blatt als Daten-Adresse und seine Angaben zurück
async function maleKlasse(klasse) {
  const lade = (n) => import(`/src/grafik/helden/${n}.js`);
  const { legeAn, koerperVon } = await lade('anlegen');
  const { MALFLAECHE, angaben, maleBlatt, plane } = await lade('blatt');
  const { ladeKoerper } = await lade('koerper');
  const { malwerk } = await lade('malwerk');
  const angelegt = Object.fromEntries(Object.entries(klasse.start).map(([platz, art]) => [platz, { art }]));
  const koerper = await ladeKoerper(koerperVon(klasse.id, angelegt));
  const { haltung, teile } = await legeAn(koerper, angelegt);
  const plan = plane(koerper, haltung, teile);
  const blatt = await maleBlatt(malwerk(...MALFLAECHE), koerper, plan, teile, async () => true);
  return { bild: blatt.toDataURL('image/webp', 0.82), angaben: angaben(koerper, plan) };
}

const server = createServer(async (q, a) => {
  const inhalt = q.url === '/' ? '<p>' : await readFile('.' + q.url).catch(() => null);
  a.writeHead(inhalt === null ? 404 : 200, { 'content-type': ARTEN[extname(q.url)] || 'text/html' }).end(inhalt);
}).listen(0);
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const seite = await browser.newPage();
await seite.goto(`http://localhost:${server.address().port}/`);
const masse = JSON.parse(await readFile(MASSE, 'utf8'));
const { klassen } = await import('../src/daten/klassen/verzeichnis.js');
for (const { id, start } of klassen) {
  const { bild, angaben } = await seite.evaluate(maleKlasse, { id, start });
  await writeFile(`bilder/figuren/${id}.webp`, Buffer.from(bild.split(',')[1], 'base64'));
  masse[id] = angaben;
  console.log(id);
}
const zeilen = Object.keys(masse)
  .sort()
  .map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(masse[k])}`);
await writeFile(MASSE, `{\n${zeilen.join(',\n')}\n}\n`);
await browser.close();
server.close();
