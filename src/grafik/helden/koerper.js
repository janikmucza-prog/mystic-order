// Lädt den Körper einer Klasse aus bilder/helden/: Haut mit Farben, Knochen und ihre Lage in jedem Bild jedes Ablaufs.
import { normalen } from './rechnen.js';
import { bytes, zuViert } from './zahlen.js';

export function entpacke(d) {
  const orte = Float32Array.from(new Int16Array(bytes(d.orte).buffer), (w) => (w / 32000) * d.mass);
  const flaechen = new Uint16Array(bytes(d.flaechen).buffer);
  const haltungen = {};
  for (const h in d.haltungen) haltungen[h] = new Float32Array(bytes(d.haltungen[h]).buffer);
  return {
    ...d,
    haut: {
      orte,
      flaechen,
      normalen: normalen(orte, flaechen),
      farben: zuViert(bytes(d.farben), 255),
      knochen: zuViert(bytes(d.haut), 0),
      anteile: zuViert(bytes(d.anteile), 0),
    },
    haltungen,
  };
}

export async function ladeKoerper(name) {
  const antwort = await fetch(`bilder/helden/${name}.json`);
  if (!antwort.ok) throw new Error(`Körper fehlt: ${name}`);
  return entpacke(await antwort.json());
}

export const knochenNr = (koerper, name) => koerper.knochen.findIndex((k) => k.name === name);

// Nummer eines Bildes über alle Abläufe hinweg
export function bildNr(koerper, was, nr) {
  let ab = 0;
  for (const a in koerper.bilder) {
    if (a === was) return ab + nr;
    ab += koerper.bilder[a];
  }
  return 0;
}

// Lage eines Knochens in einem Bild
export function lageVon(koerper, haltung, bild, knochen) {
  const ab = (bild * koerper.knochen.length + knochen) * 12;
  return koerper.haltungen[haltung].subarray(ab, ab + 12);
}
