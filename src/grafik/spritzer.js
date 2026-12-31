// Was bei einem Treffer aus dem Gegner spritzt: Tropfen oder Splitter fliegen vom Schlag weg und fallen zu Boden.
import { rnd } from '../kern/mathe.js';
import { STOFFE } from '../daten/stoffe.js';

const DAUER = 0.75; // Anteil der Effektzeit, nach dem alles liegt
const FALL = 150; // Bildpunkte, um die ein Tropfen am Ende gefallen ist
const LIEGT = 0.45; // Flughöhe über dem Boden als Anteil der Figurenhöhe

// f: { stoff, wucht (0 bis 1, beim letzten Hieb mehr), hoehe (des Gegners), von: [x, y] Richtung des Schlags auf der Karte, saat }
export function zeichneSpritzer(g, f, x, y) {
  const { tropfen, splitter } = STOFFE[f.stoff];
  const p = Math.min(1, f.t / DAUER);
  const anzahl = 18 + Math.round(f.wucht * 34);
  const [weg, tief] = [f.von[0] - f.von[1], (f.von[0] + f.von[1]) / 2];
  const oben = f.hoehe * LIEGT;
  g.globalAlpha = f.t < DAUER ? 1 : Math.max(0, (1 - f.t) / (1 - DAUER));
  for (let k = 0; k < anzahl; k++) {
    const z = (n) => rnd(f.saat + k, n);
    const kraft = (14 + z(1) ** 2 * 92) * (0.7 + f.wucht * 0.6);
    const [quer, hoch] = [weg * kraft + (z(2) - 0.5) * 62, 14 + z(4) ** 2 * 62];
    const boden = y + tief * kraft * 0.6 + (z(3) - 0.5) * 24;
    const luft = y - oben + (z(8) - 0.5) * oben * 0.7 - hoch * p + FALL * p * p;
    const liegt = luft >= boden;
    const r = splitter ? 0.7 + z(5) ** 2 * 2 : 0.5 + z(5) ** 4 * 2.1; // viele feine, wenige dicke
    g.fillStyle = tropfen[k % tropfen.length];
    g.save();
    g.translate(x + (z(9) - 0.5) * 18 + quer * p, liegt ? boden : luft);
    if (splitter) {
      g.rotate(z(6) * 6 + p * 9 * (z(7) - 0.5));
      g.fillRect(-r * 1.5, -r * 0.4, r * 3, r * 0.8);
    } else {
      // In der Luft lang gezogen in Flugrichtung, am Boden flach
      const sinkt = 2 * FALL * p - hoch;
      if (!liegt) g.rotate(Math.atan2(sinkt, quer));
      g.beginPath();
      g.ellipse(0, 0, liegt ? r * 1.8 : r * (1.2 + Math.hypot(sinkt, quer) / 110), r * 0.7, 0, 0, 7);
      g.fill();
    }
    g.restore();
  }
  g.globalAlpha = 1;
}
