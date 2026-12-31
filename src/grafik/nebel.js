// Ziehende Dunstschwaden über der Landschaft, wenn das Thema Nebel hat: { farbe, kraft, schwaden (Anzahl, sonst 12) }.
import { rnd } from '../kern/mathe.js';
import { rund } from './effekte.js';

const bilder = {};
const schwade = (farbe) =>
  (bilder[farbe] ||= rund([
    [0, `rgba(${farbe},1)`],
    [0.5, `rgba(${farbe},.4)`],
    [1, `rgba(${farbe},0)`],
  ]));

export function zeichneNebel(g, sicht, t, nebel) {
  if (!nebel) return;
  const [W, H] = [sicht.W + 900, sicht.H + 500];
  const um = (v, n) => ((v % n) + n) % n;
  g.globalAlpha = nebel.kraft;
  for (let k = 0; k < (nebel.schwaden || 12); k++) {
    const b = 500 + rnd(k, 3) * 400;
    // Hängt an der Welt, damit der Dunst beim Laufen nicht mitgezogen wird
    const x = um(rnd(k, 1) * W + sicht.cx + t * (8 + rnd(k, 4) * 10), W) - 450;
    const y = um(rnd(k, 2) * H + sicht.cy, H) - 250;
    g.drawImage(schwade(nebel.farbe), x - b / 2, y - b / 5, b, b / 2.5);
  }
  g.globalAlpha = 1;
}
