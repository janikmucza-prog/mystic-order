// Malt ein Wandfeld: die sichtbaren Seiten entlang der Wandlinie und die dunkle Oberseite, dazu Schimmel und Asche.
import { ISO_B, ISO_H, iso } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { weich } from './flecken.js';

const NIEDRIG = 12; // Wände vor einem Raum, damit sie nichts verdecken

// Ein Stück Wand zwischen zwei Punkten, ha und hb: Höhe an beiden Enden, u: Lage auf der Textur
function maleSeite(g, a, b, ha, hb, textur, u, wie) {
  const [[ax, ay], [bx, by]] = [iso(...a), iso(...b)];
  const breite = bx - ax;
  if (breite < 0.5) return; // schaut von uns weg
  const h = Math.max(ha, hb);
  g.save();
  g.beginPath();
  g.moveTo(ax - 0.4, ay + 0.5);
  g.lineTo(ax - 0.4, ay - ha);
  g.lineTo(bx + 0.4, by - hb);
  g.lineTo(bx + 0.4, by + 0.5);
  g.clip();
  g.transform(breite / 64, (by - ay) / 64, 0, 1, ax, ay - h);
  g.translate(-u, 0);
  g.fillStyle = g.createPattern(textur, 'repeat');
  g.fillRect(u - 2, -40, 68, h + 80);
  wie.belag?.(g, u, h);
  // Flächen nach links unten liegen im Licht, nach rechts unten im Schatten
  const [nx, ny] = [b[1] - a[1], b[0] - a[0]];
  const schatten = (0.46 * nx * nx + 0.06 * ny * ny) / (nx * nx + ny * ny || 1);
  g.fillStyle = `rgba(0,0,0,${Math.max(0, schatten + (rnd(a[0] * 5, b[1] * 3) - 0.5) * 0.14)})`;
  g.fillRect(u - 2, -40, 68, h + 80);
  if (!wie.niedrig) {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, 'rgba(0,0,0,.35)');
    q.addColorStop(0.3, 'rgba(0,0,0,0)');
    q.addColorStop(1, 'rgba(0,0,0,.72)');
    g.fillStyle = q;
    g.fillRect(u - 2, -40, 68, h + 80);
  }
  g.restore();
}

function maleOberseite(g, punkte, textur, tiefimFels) {
  g.save();
  g.beginPath();
  for (const [p, h] of punkte) {
    const [x, y] = iso(...p);
    g.lineTo(x, y - h);
  }
  g.closePath();
  g.strokeStyle = 'rgba(12,10,9,1)';
  g.lineWidth = 1;
  g.stroke();
  g.clip();
  g.transform(ISO_B / 2 / 128, ISO_H / 2 / 128, -ISO_B / 2 / 128, ISO_H / 2 / 128, 0, -punkte[0][1]);
  const [[x, y]] = punkte[0];
  for (const farbe of [g.createPattern(textur, 'repeat'), `rgba(0,0,0,${tiefimFels ? 0.78 : 0.68})`]) {
    g.fillStyle = farbe;
    g.fillRect(x * 128 - 260, y * 128 - 260, 650, 650);
  }
  g.restore();
}

// Grüner Schimmel, der von unten und aus den Fugen wächst
const schimmel = (i, j) => (g, u, h) => {
  if (rnd(Math.floor(i / 3) + 4, Math.floor(j / 3)) < 0.62) return;
  for (let k = 0; k < 7; k++)
    weich(g, u + rnd(k, i + j) * 64, h * (0.35 + rnd(i, k + j) * 0.6), 9 + rnd(k, j) * 20, 'rgba(66,118,60,.5)');
};

// feld: { i, j, niedrig, innen (kein Boden direkt daneben), gemauert, offen: { rechts, unten } (dort ist die Seite zu sehen) }
// wie: { hoehe, linie, thema, texturen }
export function maleMauer(g, { i, j, niedrig, innen, gemauert, offen }, { hoehe, linie, thema, texturen }) {
  const hoch = (a, b) => (niedrig ? NIEDRIG * (0.7 + rnd(a * 2, b) * 0.7) : hoehe * linie.hoehe(a, b));
  // Jeder Punkt einer Kante mit seiner Höhe, der mittlere liegt etwa dazwischen
  const mitHoehe = (a, b, c, d) => {
    const [p, m, q] = linie.kante(a, b, c, d);
    const [h0, h1] = [hoch(a, b), hoch(c, d)];
    return [
      [p, h0],
      [m, ((h0 + h1) / 2) * (0.96 + rnd(a + c, b + d) * 0.1)],
      [q, h1],
    ];
  };
  const oben = mitHoehe(i, j, i + 1, j);
  const rechts = mitHoehe(i + 1, j, i + 1, j + 1);
  const unten = mitHoehe(i, j + 1, i + 1, j + 1);
  const links = mitHoehe(i, j, i, j + 1);
  const textur = gemauert ? texturen.mauer : texturen.fels || texturen.mauer;
  const wie = { niedrig, belag: thema.schimmel && !niedrig ? schimmel(i, j) : null };
  const seite = ([a, ha], [b, hb], u) => maleSeite(g, a, b, ha, hb, textur, u, wie);
  for (const k of [0, 1]) {
    if (offen.unten) seite(unten[k], unten[k + 1], ((i * 128) % 512) + k * 64);
    // rechts läuft von hinten nach vorn, im Bild also von rechts nach links
    if (offen.rechts) seite(rechts[k + 1], rechts[k], ((j * 128) % 512) + k * 64);
  }
  const ring = [oben[0], oben[1], rechts[0], rechts[1], unten[2], unten[1], links[2], links[1]];
  maleOberseite(g, ring, texturen.boden, innen);
}
