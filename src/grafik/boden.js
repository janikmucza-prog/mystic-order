// Malt den Boden eines Levels zwischen Mauern: Textur, Schatten am Mauerfuß, Spuren.
import { ISO_B, ISO_H } from '../kern/leinwand.js';
import { maleUebergaenge } from './uebergang.js';
import { FLECKEN, SPUR } from './flecken.js';
import { grenzen } from './wandlinie.js';

// Weicher Schatten am Fuß der Wände, folgt der Wandlinie
function maleWandschatten(g, felder, linie) {
  g.lineCap = g.lineJoin = 'round';
  g.beginPath();
  for (const punkte of grenzen(felder, linie))
    punkte.forEach(([x, y], k) => (k ? g.lineTo(x * 128, y * 128) : g.moveTo(x * 128, y * 128)));
  for (const [breite, kraft] of [
    [150, 0.14],
    [110, 0.16],
    [72, 0.2],
    [38, 0.26],
  ]) {
    g.lineWidth = breite;
    g.strokeStyle = `rgba(0,0,0,${kraft})`;
    g.stroke();
  }
}

// Ab hier zählt die flache Karte, ein Feld ist 128 Punkte groß
export const flach = (g) => g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, 0);
export const zellenVon = (felder) => felder.flatMap((zeile, j) => zeile.flatMap((f, i) => (f ? [[i, j]] : [])));

export function maleFlecken(g, zellen, thema) {
  for (const name of thema.flecken) zellen.forEach(([i, j]) => FLECKEN[name](g, i * 128, j * 128, i, j));
}

// Spuren, die im Level an einer festen Stelle liegen
export function maleSpuren(g, spuren) {
  for (const [x, y, art, zufall] of spuren) SPUR[art]?.(g, x * 128 - 64, y * 128 - 64, zufall * 97, zufall * 53);
}

export function maleBoden(g, { felder, spuren, gemauert }, thema, texturen, linie) {
  const zellen = zellenVon(felder);
  g.save();
  flach(g);
  g.beginPath();
  // Auch unter den Wandfeldern liegt Boden, denn schräge Wände geben einen Teil davon frei
  const mitRand = zellen.flatMap(([i, j]) => [
    [i, j],
    ...[
      [i - 1, j],
      [i, j - 1],
      [i + 1, j],
      [i, j + 1],
    ].filter(([a, b]) => !felder[b]?.[a]),
  ]);
  mitRand.forEach(([i, j]) => g.rect(i * 128 - 1, j * 128 - 1, 130, 130));
  g.fillStyle = g.createPattern(texturen.boden, 'repeat');
  g.fill();
  g.clip();
  maleUebergaenge(g, felder, thema, texturen.dazu, gemauert);
  maleFlecken(g, zellen, thema);
  maleSpuren(g, spuren);
  maleWandschatten(g, felder, linie);
  g.restore();
}
