// Wächter gegen Spaghetticode: Schichten, Dateilänge, Kopfkommentar und vorhandene Importe.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';

const MAX_ZEILEN = 300;
// Wer darf von wem importieren
const ERLAUBT = {
  kern: ['kern'],
  daten: ['daten', 'kern'],
  spiel: ['spiel', 'daten', 'kern'],
  grafik: ['grafik', 'spiel', 'daten', 'kern'],
  klang: ['klang', 'spiel', 'daten', 'kern'],
  ui: ['ui', 'klang', 'grafik', 'spiel', 'daten', 'kern'],
};

const dateien = (ordner) =>
  readdirSync(ordner).flatMap((n) => {
    const p = join(ordner, n);
    return statSync(p).isDirectory() ? dateien(p) : p.endsWith('.js') ? [p] : [];
  });

const fehler = [];
for (const datei of dateien('src')) {
  const text = readFileSync(datei, 'utf8');
  const schicht = relative('src', datei).split('/')[0];
  if (text.split('\n').length > MAX_ZEILEN) fehler.push(`${datei}: länger als ${MAX_ZEILEN} Zeilen`);
  if (!text.startsWith('//')) fehler.push(`${datei}: Kopfkommentar fehlt`);
  if (['spiel', 'daten'].includes(schicht) && /\b(document|window)\./.test(text))
    fehler.push(`${datei}: Spiellogik darf die Oberfläche nicht kennen`);
  for (const [, ziel] of text.matchAll(/from '(\.[^']+)'/g)) {
    const zielSchicht = relative('src', resolve(dirname(datei), ziel)).split('/')[0];
    if (ERLAUBT[schicht] && !ERLAUBT[schicht].includes(zielSchicht))
      fehler.push(`${datei}: ${schicht} darf nicht aus ${zielSchicht} importieren`);
  }
}
// Jeder importierte Name muss am Ziel auch angeboten werden, sonst startet das Spiel im Browser nicht
for (const datei of dateien('src')) {
  for (const [, namen, ziel] of readFileSync(datei, 'utf8').matchAll(/import \{([^}]+)\} from '(\.[^']+)'/g)) {
    const pfad = resolve(dirname(datei), ziel);
    if (!existsSync(pfad)) {
      fehler.push(`${datei}: ${ziel} gibt es nicht`);
      continue;
    }
    const text = readFileSync(pfad, 'utf8');
    for (const name of namen
      .split(',')
      .map((n) => n.trim().split(' ')[0])
      .filter(Boolean))
      if (!new RegExp(`export (async )?(const|let|function|class) ${name}\\b`).test(text))
        fehler.push(`${datei}: ${ziel} bietet ${name} nicht an`);
  }
}
console.log(fehler.length ? fehler.join('\n') : 'Aufbau in Ordnung');
process.exit(fehler.length ? 1 : 0);
