// Wetter und Schwebendes vor dem Bild: Regen, Salzstaub, Sporen, Glut. Neue Art: Eintrag in ARTEN.
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

// tempo [x, y] in Punkten je Sekunde, schweif: Strich statt Punkt, wiegen: seitliches Pendeln
const ARTEN = {
  regen: { anzahl: 130, tempo: [-260, 1150], schweif: 0.03, farbe: 'rgba(165,185,205,.3)' },
  staub: { anzahl: 46, tempo: [16, 9], wiegen: 24, farbe: '200,225,220', groesse: 4, kraft: 0.4 },
  sporen: { anzahl: 40, tempo: [5, -12], wiegen: 40, farbe: '150,220,110', groesse: 6, kraft: 0.55 },
  asche: { anzahl: 70, tempo: [11, 15], wiegen: 34, farbe: '188,182,174', groesse: 3.4, kraft: 0.42 },
  glut: { anzahl: 44, tempo: [7, -34], wiegen: 26, farbe: '255,90,35', groesse: 6, kraft: 0.6 },
};
const um = (v, n) => ((v % n) + n) % n;

export function zeichneTeilchen(g, sicht, t, name) {
  const a = ARTEN[name];
  if (!a) return;
  const [W, H] = [sicht.W + 80, sicht.H + 80];
  g.save();
  if (a.schweif) {
    g.strokeStyle = a.farbe;
    g.lineWidth = 1.1;
    g.beginPath();
  } else g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < a.anzahl; k++) {
    const nah = 0.6 + rnd(k, 5) * 0.8;
    // Hängt halb an der Welt, damit beim Laufen Tiefe entsteht
    const x = um(rnd(k, 1) * W + t * a.tempo[0] * nah + sicht.cx * nah, W) - 40;
    const y = um(rnd(k, 2) * H + t * a.tempo[1] * nah + sicht.cy * nah, H) - 40;
    if (a.schweif) {
      g.moveTo(x, y);
      g.lineTo(x + a.tempo[0] * a.schweif * nah, y + a.tempo[1] * a.schweif * nah);
      continue;
    }
    const s = a.groesse * nah;
    g.globalAlpha = a.kraft * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + k)));
    g.drawImage(glanz(a.farbe), x + Math.sin(t * 0.8 + k * 2) * a.wiegen - s, y - s, 2 * s, 2 * s);
  }
  if (a.schweif) g.stroke();
  g.restore();
}
