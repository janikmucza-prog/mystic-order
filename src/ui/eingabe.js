// Tippen auf die Spielfläche: Gegner angreifen, Beute holen oder laufen.
import { zustand } from '../spiel/zustand.js';
import { weg } from '../spiel/bewegung.js';
import { istBoden } from '../daten/karte.js';
import { ISO_B, ISO_H, iso } from '../kern/leinwand.js';
import { flaeche, sicht } from '../grafik/sicht.js';
import { kaesten } from '../grafik/beschriftung.js';

const trifftGegner = (px, py) =>
  zustand.gegner.find((m) => {
    const [x, y] = iso(m.x, m.y);
    return Math.abs(px - x) < 38 && py > y - 100 && py < y + 14;
  });

const trifftBeute = (px, py) =>
  zustand.beute.find((l) => {
    const k = kaesten.get(l);
    return k && px > k[0] - 8 && px < k[0] + k[2] + 8 && py > k[1] - 8 && py < k[1] + k[3] + 14;
  });

export function starteEingabe() {
  flaeche.addEventListener('pointerdown', (e) => {
    if (zustand.pause) return;
    const [px, py] = sicht.zurWelt(e.clientX, e.clientY);
    zustand.ziel = trifftGegner(px, py) || null;
    zustand.wunsch = zustand.ziel ? null : trifftBeute(px, py) || null;
    const punkt = zustand.ziel || zustand.wunsch;
    const tx = punkt ? punkt.x : px / ISO_B + py / ISO_H;
    const ty = punkt ? punkt.y : py / ISO_H - px / ISO_B;
    if (!punkt && !istBoden(tx, ty)) return;
    zustand.pfad = weg(zustand.held, tx, ty);
    zustand.marke = { x: tx, y: ty, t: 1 };
  });
}
