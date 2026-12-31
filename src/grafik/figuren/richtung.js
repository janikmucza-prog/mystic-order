// Blickrichtung einer Figur: acht Richtungen, von Bild zu Bild umgeschaltet. 0 schaut zum Betrachter, dann gegen den
// Uhrzeigersinn von oben gesehen: 2 nach rechts, 4 vom Betrachter weg, 6 nach links.
export const RICHTUNGEN = 8;
const SCHRITT = (2 * Math.PI) / RICHTUNGEN;
const SPIELRAUM = 0.12; // so weit (Bogenmaß) darf die Richtung über die Grenze hinaus, bevor umgeschaltet wird
const TAKT = 0.028; // Sekunden je Richtung: Eine Kehrtwende geht über die Bilder dazwischen und dauert ein Neuntel einer Sekunde

const runde = (k) => ((k % RICHTUNGEN) + RICHTUNGEN) % RICHTUNGEN;
// Kürzester Weg zwischen zwei Winkeln, von -halb bis halb
const kurz = (w, ganz) => w - ganz * Math.round(w / ganz);

// w: Richtung auf der Karte [x, y]
export const richtungVon = ([x, y]) => runde(Math.round(Math.atan2(x - y, x + y) / SCHRITT));

// Setzt b.soll und b.blick. w: Richtung auf der Karte oder nichts, sofort: ohne Zwischenbilder, zum Beispiel für einen Schlag
export function drehe(b, w, dt, sofort) {
  if (w && (w[0] || w[1])) {
    const winkel = Math.atan2(w[0] - w[1], w[0] + w[1]);
    if (b.soll == null || Math.abs(kurz(winkel - b.soll * SCHRITT, 2 * Math.PI)) > SCHRITT / 2 + SPIELRAUM)
      b.soll = richtungVon(w);
  }
  b.soll ??= 1;
  if (b.blick == null || sofort) return Object.assign(b, { blick: b.soll, gedreht: 0 }).blick;
  if (b.blick === b.soll) return b.blick;
  for (b.gedreht = (b.gedreht || 0) + dt; b.gedreht >= TAKT && b.blick !== b.soll; b.gedreht -= TAKT)
    b.blick = runde(b.blick + (Math.sign(kurz(b.soll - b.blick, RICHTUNGEN)) || 1));
  if (b.blick === b.soll) b.gedreht = 0;
  return b.blick;
}
