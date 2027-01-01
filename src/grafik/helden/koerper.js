// Lädt den Körper einer Klasse in ihrem Kleid aus bilder/helden/: Haut, vier gemalte Ansichten, Knochen und ihre Lage in
// jedem Bild jedes Ablaufs.
import { normalen } from './rechnen.js';
import { bytes, zuViert } from './zahlen.js';

// Die vierte Zahl neben den drei Anteilen sagt, wie viel Licht der Punkt bekommt
function mitSchatten(anteile, schatten) {
  const aus = zuViert(anteile, 0);
  schatten.forEach((w, i) => (aus[i * 4 + 3] = w));
  return aus;
}

export function entpacke(d) {
  const orte = Float32Array.from(new Int16Array(bytes(d.orte).buffer), (w) => (w / 32000) * d.mass);
  const flaechen = new Uint16Array(bytes(d.flaechen).buffer);
  const haltungen = {};
  for (const h in d.haltungen)
    haltungen[h] = Float32Array.from(new Int16Array(bytes(d.haltungen[h]).buffer), (w) => w / d.fein);
  return {
    ...d,
    haut: {
      orte,
      flaechen,
      normalen: normalen(orte, flaechen),
      farben: zuViert(bytes(d.farben), 255),
      knochen: zuViert(bytes(d.haut), 0),
      anteile: mitSchatten(bytes(d.anteile), bytes(d.schatten)),
      sicht: bytes(d.sicht),
      karten: new Float32Array(d.karten),
    },
    haltungen,
  };
}

export async function ladeKoerper(name) {
  const [antwort, bild] = await Promise.all(['json', 'webp'].map((art) => fetch(`bilder/helden/${name}.${art}`)));
  if (!antwort.ok || !bild.ok) throw new Error(`Körper fehlt: ${name}`);
  const koerper = entpacke(await antwort.json());
  koerper.haut.bild = await createImageBitmap(await bild.blob());
  return koerper;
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
