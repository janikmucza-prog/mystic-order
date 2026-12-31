// Was in der Luft liegt: Lichtsäulen aus Deckenrissen, Staub im Schein, Funken über Feuern und Glühwürmchen über dem Wasser.
import { iso } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';

const punkt = (g, bild, x, y, r, kraft) => {
  if (kraft <= 0.02) return;
  g.globalAlpha = kraft;
  g.drawImage(bild, x - r, y - r, 2 * r, 2 * r);
};

// Schräge Lichtsäule, oben schmal, unten breit, in drei Lagen damit der Rand weich bleibt
function zeichneSaeule(g, l, x, y, t) {
  const hoch = 330;
  for (const [breite, kraft] of [
    [1, 0.05],
    [0.7, 0.06],
    [0.4, 0.07],
  ]) {
    const q = g.createLinearGradient(0, y - hoch, 0, y + 30);
    q.addColorStop(0, `rgba(${l.farbe},0)`);
    q.addColorStop(0.35, `rgba(${l.farbe},${kraft})`);
    q.addColorStop(0.85, `rgba(${l.farbe},${kraft * 1.3})`);
    q.addColorStop(1, `rgba(${l.farbe},0)`);
    g.globalAlpha = 0.9 + Math.sin(t * 0.5 + x) * 0.1;
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(x + 62 - 16 * breite, y - hoch);
    g.lineTo(x + 62 + 16 * breite, y - hoch);
    g.lineTo(x + 88 * breite, y);
    g.ellipse(x, y, 88 * breite, 40 * breite, 0, 0, Math.PI);
    g.fill();
  }
}

// Staub: zieht träge durch den Schein und verschwindet an dessen Rand
function zeichneStaub(g, l, x, y, t, nr) {
  const anzahl = l.strahl ? 16 : 7;
  for (let k = 0; k < anzahl; k++) {
    const p = (rnd(k, nr) + t * (0.02 + rnd(nr, k) * 0.03)) % 1;
    const a = rnd(k * 3, nr) * 6.3 + t * 0.12;
    const d = l.r * (0.1 + rnd(k, nr + 7) * 0.32);
    const [sx, sy] = [x + Math.cos(a) * d, y - 20 - p * 130 + Math.sin(a) * d * 0.4];
    punkt(g, glanz(l.farbe), sx, sy, 1.5 + rnd(nr, k + 4) * 1.6, Math.sin(p * Math.PI) * 0.6);
  }
}

function zeichneFunken(g, l, x, y, t, nr) {
  for (let k = 0; k < 5 * l.feuer + 1; k++) {
    const p = (t * (0.32 + rnd(k, nr) * 0.3) + rnd(nr, k)) % 1;
    const zug = Math.sin(t * 2.2 + k * 2.4 + nr) * 10 * p + (rnd(k, nr + 2) - 0.5) * 26 * p;
    punkt(g, glanz('255,130,40'), x + zug, y - 14 - p * 95 * l.feuer, 2.6 * (1 - p) + 0.8, (1 - p) * 0.95);
  }
}

// Glühwürmchen kreisen um feste Plätze der Welt und leuchten abwechselnd auf
function zeichneGluehwuermchen(g, sicht, t, anzahl) {
  for (let k = 0; k < anzahl; k++) {
    const [wx, wy] = [rnd(k, 21) * 30 - 1, rnd(k, 22) * 30 - 1];
    const [x, y] = iso(wx + Math.sin(t * 0.31 + k * 2) * 0.7, wy + Math.cos(t * 0.23 + k * 3) * 0.7);
    if (!sicht.sieht(x, y)) continue;
    const an = Math.max(0, Math.sin(t * (0.7 + rnd(k, 3) * 0.6) + k * 1.9)) ** 1.5;
    const hoch = 26 + rnd(k, 5) * 40 + Math.sin(t * 0.9 + k) * 9;
    punkt(g, glanz('170,230,80'), x, y - hoch, 13, an * 0.3);
    punkt(g, glanz('215,255,130'), x, y - hoch, 2.6, an);
  }
}

// Innerhalb der Weltverschiebung und nach der Dunkelheit aufrufen, sonst schluckt sie den Schein
export function zeichneLuft(g, sicht, t, lichter, thema) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  lichter.forEach((l, nr) => {
    const [x, y] = iso(l.x, l.y);
    if (!sicht.sieht(x, y)) return;
    const [lx, ly] = [x + (l.seite || 0), y - l.hoch];
    if (l.strahl) zeichneSaeule(g, l, x, y, t);
    if (thema.staub || l.strahl) zeichneStaub(g, l, lx, ly, t, nr);
    if (l.feuer) zeichneFunken(g, l, lx, ly, t, nr);
  });
  if (thema.gluehwuermchen) zeichneGluehwuermchen(g, sicht, t, thema.gluehwuermchen);
  g.restore();
}
