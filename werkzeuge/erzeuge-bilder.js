// Erzeugt Bilder aus entwuerfe/bildauftraege.md mit FLUX.2 klein über Cloudflare Workers AI, vier zugleich.
// Aufruf: CF_KONTO=<Konto-ID> node werkzeuge/erzeuge-bilder.js [name.png ...] [--varianten 2] [--ansichten] [--probe]
// --ansichten malt hinten und schlag nach entwuerfe/bilder/vorlage/<name>.png (höchstens 500 Punkte groß).
// Den Schlüssel fügt in der Cloud-Umgebung der Netzwerk-Proxy ein. Am eigenen Rechner: CF_TOKEN setzen, nie einchecken.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { join } from 'node:path';
import { leseAuftraege, ANSICHTEN, ANSICHTSTIL } from './auftraege.js';

const MODELL = '@cf/black-forest-labs/flux-2-klein-4b';
const ZIEL = 'entwuerfe/bilder';
const { CF_KONTO, CF_TOKEN } = process.env;
const args = process.argv.slice(2);
const v = args.indexOf('--varianten');
const varianten = v >= 0 ? Number(args[v + 1]) : 1;
const nur = args.filter((a) => a.endsWith('.png'));

// curl statt fetch, weil es den Proxy der Cloud-Umgebung von selbst nutzt
async function hole({ prompt, breite, hoehe, vorlage }, seed) {
  const felder = { prompt, width: breite, height: hoehe, seed };
  const { stdout } = await promisify(execFile)(
    'curl',
    [
      '-sS',
      '--max-time',
      '120',
      ...(CF_TOKEN ? ['-H', `Authorization: Bearer ${CF_TOKEN}`] : []),
      ...Object.entries(felder).flatMap(([k, w]) => ['--form-string', `${k}=${w}`]),
      ...(vorlage ? ['-F', `input_image_0=@${vorlage}`] : []),
      `https://api.cloudflare.com/client/v4/accounts/${CF_KONTO}/ai/run/${MODELL}`,
    ],
    { maxBuffer: 64e6 },
  );
  const antwort = JSON.parse(stdout);
  const bild = antwort.result?.image;
  if (!bild) throw new Error(JSON.stringify(antwort.errors ?? antwort).slice(0, 300));
  return Buffer.from(bild, 'base64');
}

function plane() {
  const alle = leseAuftraege(readFileSync('entwuerfe/bildauftraege.md', 'utf8'));
  const auswahl = alle.filter((a) => !nur.length || nur.includes(a.datei));
  const einzeln = args.includes('--ansichten')
    ? auswahl.flatMap((a) =>
        Object.entries(ANSICHTEN).map(([name, was]) => ({
          datei: a.datei.replace('.png', `-${name}.png`),
          prompt: `${was}. ${a.prompt.split(', original dark fantasy character')[0]}. ${ANSICHTSTIL}`,
          breite: a.breite,
          hoehe: a.hoehe,
          vorlage: join(ZIEL, 'vorlage', a.datei),
        })),
      )
    : auswahl;
  return einzeln.flatMap((a) => Array.from({ length: varianten }, (_, n) => ({ ...a, n: n + 1 })));
}

async function start() {
  const liste = plane();
  if (args.includes('--probe')) return liste.forEach((a) => console.log(`${a.datei}\n  ${a.prompt}`));
  if (!CF_KONTO) throw new Error('CF_KONTO fehlt (Konto-ID aus der Cloudflare-Adresse)');
  mkdirSync(ZIEL, { recursive: true });
  const arbeite = async () => {
    for (let a = liste.shift(); a; a = liste.shift()) {
      const name = `${a.datei.replace('.png', '')}-${a.n}.jpg`;
      try {
        writeFileSync(join(ZIEL, name), await hole(a, 1000 + a.n));
        console.log(name);
      } catch (e) {
        console.log(`${name} fehlgeschlagen: ${e.message.replaceAll(CF_TOKEN || '-', '[Schlüssel]').slice(0, 300)}`);
      }
    }
  };
  await Promise.all([1, 2, 3, 4].map(arbeite));
}

start();
