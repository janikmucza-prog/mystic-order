// Was unter den Inseln liegt: Sole, Meer, Abgrund oder Blut, langsam fließend.
import { flach } from './boden.js';

export function zeichneTiefe(g, sicht, t, welt) {
  const { tiefe } = welt.thema;
  if (!tiefe) return;
  welt.muster ||= g.createPattern(welt.texturen.tiefe, 'repeat');
  // Sichtbares Rechteck in Weltpunkten, großzügig in die flache Karte umgerechnet
  const [mx, my] = sicht.zurWelt(sicht.W / 2, sicht.H / 2);
  const [fx, fy] = [(mx / 88 + my / 44) * 128, (my / 44 - mx / 88) * 128];
  const r = ((sicht.W / 88 + sicht.H / 44) / sicht.Z / 2 + 1) * 128;
  g.save();
  flach(g);
  g.fillStyle = welt.muster;
  // Zwei Lagen gegeneinander verschoben wirken wie träge Strömung
  for (const [k, kraft] of [
    [1, 1],
    [-0.6, 0.5],
  ]) {
    const d = t * tiefe.tempo * k;
    g.globalAlpha = kraft;
    g.globalCompositeOperation = k > 0 ? 'source-over' : 'lighter';
    g.translate(d, d * 0.4);
    g.fillRect(fx - r - d, fy - r - d * 0.4, 2 * r, 2 * r);
    g.translate(-d, -d * 0.4);
  }
  g.restore();
}
