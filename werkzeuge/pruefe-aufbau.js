// Wächter gegen Spaghetticode: Schichten, Dateilänge und Kopfkommentar.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';

const MAX_ZEILEN = 300;
// Wer darf von wem importieren
const ERLAUBT = {
  kern: ['kern'],
  daten: ['daten', 'kern'],
  spiel: ['spiel', 'daten', 'kern'],
  grafik: ['grafik', 'spiel', 'daten', 'kern'],
  ui: ['ui', 'grafik', 'spiel', 'daten', 'kern'],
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
console.log(fehler.length ? fehler.join('\n') : 'Aufbau in Ordnung');
process.exit(fehler.length ? 1 : 0);
