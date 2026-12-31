// Was bei einem Treffer aus dem Gegner spritzt: Tropfen oder Splitter fliegen vom Schlag weg und fallen zu Boden.
import { rnd } from '../kern/mathe.js';
import { STOFFE } from '../daten/stoffe.js';

const DAUER = 0.75; // Anteil der Effektzeit, nach dem alles liegt
const FALL = 150; // Bildpunkte, um die ein Tropfen am Ende gefallen ist
const LIEGT = 0.45; // Flughöhe über dem Boden als Anteil der Figurenhöhe

// f: { stoff, wucht (0 bis 1), hoehe (des Gegners), von: [x, y] Richtung des Schlags auf der Karte, saat }
export function zeichneSpritzer(g, f, x, y) {
  const { tropfen, splitter } = STOFFE[f.stoff];
  const p = Math.min(1, f.t / DAUER);
  const anzahl = 14 + Math.round(f.wucht * 24);
  const [weg, tief] = [f.von[0] - f.von[1], (f.von[0] + f.von[1]) / 2];
  const oben = f.hoehe * LIEGT;
  g.globalAlpha = f.t < DAUER ? 1 : Math.max(0, (1 - f.t) / (1 - DAUER));
  for (let k = 0; k < anzahl; k++) {
    const z = (n) => rnd(f.saat + k, n);
    const kraft = (26 + z(1) * 62) * (0.7 + f.wucht * 0.6);
    const px = x + (weg * kraft + (z(2) - 0.5) * 58) * p;
    const boden = y + tief * kraft * 0.6 + (z(3) - 0.5) * 22;
    const py = Math.min(boden, y - oben - (18 + z(4) * 46) * p + FALL * p * p);
    const r = (0.8 + z(5) ** 3 * 3) * (splitter ? 0.95 : 1);
    g.fillStyle = tropfen[k % tropfen.length];
    if (splitter) {
      g.save();
      g.translate(px, py);
      g.rotate(z(6) * 6 + p * 9 * (z(7) - 0.5));
      g.fillRect(-r * 1.5, -r * 0.4, r * 3, r * 0.8);
      g.restore();
      continue;
    }
    // In der Luft in Flugrichtung gezogen, am Boden flach
    const liegt = py === boden;
    g.beginPath();
    g.ellipse(px, py, liegt ? r * 1.7 : r, liegt ? r * 0.75 : r * 1.5, 0, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}
