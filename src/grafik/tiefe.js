// Was unter den Inseln liegt: Sole, Meer, Abgrund oder Blut, langsam fließend.
import { flach } from './boden.js';

const grob = document.createElement('canvas');
const d = grob.getContext('2d');
const FEIN = 0.7; // Bildpunkte je Punkt des Schirms: trübes Wasser braucht keine volle Schärfe

// Zeichnet auf den ganzen Schirm, also außerhalb der Weltverschiebung aufrufen
export function zeichneTiefe(g, sicht, t, welt) {
  const { tiefe } = welt.thema;
  if (!tiefe) return;
  welt.muster ||= d.createPattern(welt.texturen.tiefe, 'repeat');
  const [w, h] = [Math.ceil(sicht.W * FEIN), Math.ceil(sicht.H * FEIN)];
  if (grob.width !== w || grob.height !== h) Object.assign(grob, { width: w, height: h });
  // Sichtbares Rechteck in Weltpunkten, großzügig in die flache Karte umgerechnet
  const [mx, my] = sicht.zurWelt(sicht.W / 2, sicht.H / 2);
  const [fx, fy] = [(mx / 88 + my / 44) * 128, (my / 44 - mx / 88) * 128];
  const r = ((sicht.W / 88 + sicht.H / 44) / sicht.Z / 2 + 1) * 128;
  const k = sicht.Z * FEIN;
  d.save();
  d.setTransform(k, 0, 0, k, sicht.cx * FEIN, sicht.cy * FEIN);
  flach(d);
  d.fillStyle = welt.muster;
  // Zwei Lagen gegeneinander verschoben wirken wie träge Strömung
  for (const [richtung, kraft] of [
    [1, 1],
    [-0.6, 0.5],
  ]) {
    const weg = t * tiefe.tempo * richtung;
    d.globalAlpha = kraft;
    d.globalCompositeOperation = richtung > 0 ? 'source-over' : 'lighter';
    d.translate(weg, weg * 0.4);
    d.fillRect(fx - r - weg, fy - r - weg * 0.4, 2 * r, 2 * r);
    d.translate(-weg, -weg * 0.4);
  }
  d.restore();
  g.drawImage(grob, 0, 0, w / FEIN, h / FEIN);
}
