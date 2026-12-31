// Erzeugt Figuren und Texturen aus entwuerfe/bildauftraege.md mit FLUX.2 klein über Cloudflare Workers AI.
// Aufruf: CF_KONTO=<Konto-ID> node werkzeuge/erzeuge-bilder.js [Dateiname ...] [--varianten 4] [--probe]
// Den Schlüssel fügt in der Cloud-Umgebung der Netzwerk-Proxy ein. Am eigenen Rechner: CF_TOKEN setzen, nie einchecken.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const MODELL = '@cf/black-forest-labs/flux-2-klein-4b';
const ZIEL = 'entwuerfe/bilder';
const { CF_KONTO, CF_TOKEN } = process.env;
const args = process.argv.slice(2);
const probe = args.includes('--probe');
const v = args.indexOf('--varianten');
const varianten = v >= 0 ? Number(args[v + 1]) : 1;
const nur = args.filter((a, i) => a.endsWith('.png') && (v < 0 || i !== v + 1));

// Liest beide Tabellen: Figuren im Hochformat mit Grundstil, Texturen quadratisch mit Kachelzusatz
export function leseAuftraege(text) {
  const [figuren, texturen, kulisse] = text.split(/## Kachelbare Texturen|## Kulisse/);
  const stil = figuren.match(/^> (.+)$/m)[1];
  const zusatz = texturen.match(/Zusatz: `(.+?)`/)[1];
  const zeilen = (t) => [...t.matchAll(/^\| `(.+?\.png)` \| (.+?) \|$/gm)].map(([, datei, was]) => [datei, was]);
  return [
    ...zeilen(figuren).map(([datei, was]) => ({ datei, prompt: `${was}, ${stil}`, breite: 768, hoehe: 1152 })),
    ...zeilen(texturen).map(([datei, was]) => ({ datei, prompt: `${was}, ${zusatz}`, breite: 1024, hoehe: 1024 })),
    ...zeilen(kulisse).map(([datei, was]) => ({ datei, prompt: was, breite: 1152, hoehe: 1152 })),
  ];
}

// curl statt fetch, weil es den Proxy der Cloud-Umgebung von selbst nutzt
function hole(auftrag, seed) {
  const felder = { prompt: auftrag.prompt, width: auftrag.breite, height: auftrag.hoehe, seed };
  const kopf = CF_TOKEN ? ['-H', `Authorization: Bearer ${CF_TOKEN}`] : [];
  const roh = execFileSync(
    'curl',
    [
      '-sS',
      '--max-time',
      '120',
      ...kopf,
      ...Object.entries(felder).flatMap(([k, w]) => ['--form-string', `${k}=${w}`]),
      `https://api.cloudflare.com/client/v4/accounts/${CF_KONTO}/ai/run/${MODELL}`,
    ],
    { maxBuffer: 64e6 },
  );
  if (roh[0] !== 0x7b) return roh; // kein JSON: Bild kam direkt
  const antwort = JSON.parse(roh);
  const bild = antwort.result?.image ?? antwort.image;
  if (!bild) throw new Error(JSON.stringify(antwort.errors ?? antwort).slice(0, 400));
  return Buffer.from(bild, 'base64');
}

const endung = (b) => (b[0] === 0xff ? 'jpg' : b[0] === 0x52 ? 'webp' : 'png');

function start() {
  const alle = leseAuftraege(readFileSync('entwuerfe/bildauftraege.md', 'utf8'));
  const auswahl = alle.filter((a) => !nur.length || nur.includes(a.datei));
  if (probe) return auswahl.forEach((a) => console.log(`${a.datei} ${a.breite}x${a.hoehe}\n  ${a.prompt}`));
  if (!CF_KONTO) throw new Error('CF_KONTO fehlt (Konto-ID aus der Cloudflare-Adresse)');
  mkdirSync(ZIEL, { recursive: true });
  for (const a of auswahl)
    for (let n = 1; n <= varianten; n++) {
      const bild = hole(a, 1000 + n);
      const name = `${a.datei.replace('.png', '')}-${n}.${endung(bild)}`;
      writeFileSync(join(ZIEL, name), bild);
      console.log(`${name} ${Math.round(bild.length / 1024)} KB`);
    }
}

if (process.argv[1]?.endsWith('erzeuge-bilder.js')) start();
