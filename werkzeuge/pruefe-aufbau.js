// Wächter gegen Spaghetticode: Schichten, Dateilänge, Kopfkommentar, keine Oberfläche in den Regeln.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const MAX_ZEILEN = 300;
const REGELN = ['core', 'mapgen', 'entities', 'items', 'loot', 'combat', 'skills', 'ai', 'spiel'];
// Wer darf aus welcher Schicht importieren (außer aus sich selbst)
const ERLAUBT = {
  core: [],
  mapgen: ['core'],
  entities: ['core', 'mapgen', 'combat/formeln'],
  items: ['core', 'entities'],
  loot: ['core', 'entities', 'items'],
  combat: ['core', 'entities', 'loot'],
  skills: ['core', 'entities', 'combat'],
  ai: ['core', 'entities', 'combat', 'mapgen'],
  spiel: REGELN,
  grafik: ['core', 'mapgen', 'entities'],
  ui: [...REGELN, 'grafik'],
};

const dateien = (ordner) =>
  readdirSync(ordner).flatMap((n) => {
    const p = join(ordner, n);
    return statSync(p).isDirectory() ? dateien(p) : p.endsWith('.ts') ? [p] : [];
  });

const fehler = [];
for (const datei of dateien('src')) {
  const text = readFileSync(datei, 'utf8');
  const teile = relative('src', datei).split('/');
  const schicht = teile.length > 1 ? teile[0] : null; // main.ts darf alles
  if (text.split('\n').length > MAX_ZEILEN) fehler.push(`${datei}: länger als ${MAX_ZEILEN} Zeilen`);
  if (!text.startsWith('//')) fehler.push(`${datei}: Kopfkommentar fehlt`);
  if (REGELN.includes(schicht) && /\b(document|window)\.|Math\.random/.test(text))
    fehler.push(`${datei}: Regeln kennen weder Oberfläche noch Math.random`);
  for (const [, ziel] of text.matchAll(/(?:from|import) '([^']+)'/g)) {
    if (ziel === 'three' && schicht !== 'grafik') fehler.push(`${datei}: three.js nur in grafik/`);
    if (!ziel.startsWith('.')) continue;
    const pfad = relative('src', resolve(dirname(datei), ziel));
    if (!schicht || pfad.startsWith('..')) continue; // Werte aus data/ sind überall erlaubt
    const zielSchicht = pfad.split('/')[0];
    if (zielSchicht !== schicht && !ERLAUBT[schicht]?.some((e) => e === zielSchicht || e === pfad))
      fehler.push(`${datei}: ${schicht} darf nicht aus ${pfad} importieren`);
  }
}
console.log(fehler.length ? fehler.join('\n') : 'Aufbau in Ordnung');
process.exit(fehler.length ? 1 : 0);
