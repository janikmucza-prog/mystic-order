// Verlauf der Wände: verschiebt die Ecken des Rasters, damit Fels schräg, rund und ungleich hoch steht statt im rechten Winkel.
// Nachbarfelder teilen sich ihre Ecken, darum bleiben keine Lücken.
import { rnd } from '../kern/mathe.js';

const wand = (f, i, j) => !f[j]?.[i];
// Kanten, die von einer Ecke ausgehen: Nachbarecke und die beiden Felder links und rechts der Kante
const KANTEN = [
  [1, 0, 0, -1, 0, 0],
  [-1, 0, -1, -1, -1, 0],
  [0, 1, -1, 0, 0, 0],
  [0, -1, -1, -1, 0, -1],
];

// rau(i, j): 0 bis 1, wie felsig das Feld ist (0: Mauerwerk)
export function wandlinie(felder, rau) {
  const ecken = new Map();
  const rauAnEcke = (i, j) => Math.min(rau(i, j), rau(i - 1, j), rau(i, j - 1), rau(i - 1, j - 1));

  // Ort einer Rasterecke: Treppenstufen werden zu Schrägen, dazu etwas Zufall
  function ecke(i, j) {
    const schluessel = i + '/' + j;
    if (ecken.has(schluessel)) return ecken.get(schluessel);
    const am = KANTEN.filter(([, , a, b, c, d]) => wand(felder, i + a, j + b) !== wand(felder, i + c, j + d));
    const r = rauAnEcke(i, j);
    let p = [i, j];
    if (am.length) {
      const zug = am.length === 2 ? 0.52 * r : 0;
      const zufall = 0.05 + 0.2 * r;
      p = [
        i + ((am[0][0] + (am[1]?.[0] ?? 0)) / 2) * zug + (rnd(i, j * 3) - 0.5) * zufall,
        j + ((am[0][1] + (am[1]?.[1] ?? 0)) / 2) * zug + (rnd(j, i * 3) - 0.5) * zufall,
      ];
    }
    ecken.set(schluessel, p);
    return p;
  }

  // Punkte einer Kante von Ecke zu Ecke, in der Mitte noch einmal versetzt
  function kante(i0, j0, i1, j1) {
    const [a, b] = [ecke(i0, j0), ecke(i1, j1)];
    const r = Math.min(rauAnEcke(i0, j0), rauAnEcke(i1, j1));
    const v = (rnd(i0 + i1, (j0 + j1) * 2) - 0.5) * 0.34 * r;
    const quer = i0 === i1 ? [v, 0] : [0, v];
    return [a, [(a[0] + b[0]) / 2 + quer[0], (a[1] + b[1]) / 2 + quer[1]], b];
  }

  const amBoden = (i, j) =>
    !(wand(felder, i, j) && wand(felder, i - 1, j) && wand(felder, i, j - 1) && wand(felder, i - 1, j - 1));

  // Anteil der vollen Höhe an einer Ecke: Fels wogt, Mauerwerk ist hier und da eingebrochen. Weiter hinten steht alles in voller Höhe.
  function hoehe(i, j) {
    if (!amBoden(i, j)) return 1;
    const sanft = (rnd(i, j) * 2 + rnd(i + 1, j) + rnd(i, j + 1) + rnd(i - 1, j) + rnd(i, j - 1)) / 6;
    const r = rauAnEcke(i, j);
    const eingebrochen = rnd(Math.floor(i / 3), Math.floor(j / 3) + 7) > 0.66;
    return (0.7 + sanft * 0.4) * r + (eingebrochen ? 0.45 + sanft * 0.4 : 0.98) * (1 - r);
  }
  return { ecke, kante, hoehe };
}

// Alle Grenzen zwischen Boden und Wand als Linien [[x, y], ...]
export function grenzen(felder, linie) {
  const alle = [];
  felder.forEach((zeile, j) =>
    zeile.forEach((f, i) => {
      if (!f) return;
      if (wand(felder, i - 1, j)) alle.push(linie.kante(i, j, i, j + 1));
      if (wand(felder, i, j - 1)) alle.push(linie.kante(i, j, i + 1, j));
      if (wand(felder, i + 1, j)) alle.push(linie.kante(i + 1, j, i + 1, j + 1));
      if (wand(felder, i, j + 1)) alle.push(linie.kante(i, j + 1, i + 1, j + 1));
    }),
  );
  return alle;
}
