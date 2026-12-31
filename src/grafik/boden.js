// Malt den Boden eines Levels zwischen Mauern: Textur, Schatten am Mauerfuß, Spuren.
import { ISO_B, ISO_H } from '../kern/leinwand.js';
import { maleUebergaenge } from './uebergang.js';
import { FLECKEN } from './flecken.js';

// Je Nachbar: Richtung, Verlauf von und bis, dunkles Rechteck
const KANTEN = [
  [-1, 0, 0, 0, 60, 0, 0, 0, 60, 128],
  [0, -1, 0, 0, 0, 60, 0, 0, 128, 60],
  [1, 0, 128, 0, 68, 0, 68, 0, 60, 128],
  [0, 1, 0, 128, 0, 68, 0, 68, 128, 60],
];

function maleKanten(g, felder, i, j) {
  const [x, y] = [i * 128, j * 128];
  for (const [a, b, x0, y0, x1, y1, rx, ry, w, h] of KANTEN) {
    if (felder[j + b]?.[i + a]) continue;
    const q = g.createLinearGradient(x + x0, y + y0, x + x1, y + y1);
    q.addColorStop(0, 'rgba(0,0,0,.7)');
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(x + rx, y + ry, w, h);
  }
}

// Ab hier zählt die flache Karte, ein Feld ist 128 Punkte groß
export const flach = (g) => g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, 0);
export const zellenVon = (felder) => felder.flatMap((zeile, j) => zeile.flatMap((f, i) => (f ? [[i, j]] : [])));

export function maleFlecken(g, zellen, thema) {
  for (const name of thema.flecken) zellen.forEach(([i, j]) => FLECKEN[name](g, i * 128, j * 128, i, j));
}

export function maleBoden(g, felder, thema, texturen) {
  const zellen = zellenVon(felder);
  g.save();
  flach(g);
  g.beginPath();
  zellen.forEach(([i, j]) => g.rect(i * 128 - 1, j * 128 - 1, 130, 130));
  g.fillStyle = g.createPattern(texturen.boden, 'repeat');
  g.fill();
  g.clip();
  maleUebergaenge(g, felder, thema, texturen.dazu);
  zellen.forEach(([i, j]) => maleKanten(g, felder, i, j));
  maleFlecken(g, zellen, thema);
  g.restore();
}
