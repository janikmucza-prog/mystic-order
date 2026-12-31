// Ankündigungen am Boden, Treffer- und Zaubereffekte, Geschosse.
import { ISO_B, iso } from '../core/iso';
import { streu } from '../core/mathe';
import { artVon } from '../entities/monster';
import type { Effekt, Geschoss, Monster, Spielstand } from '../entities/typen';
import { zwischen } from './figurenzeichner';
import { fleck, linie } from './leinwand';

// Ein Kreis mit Radius r Feldern erscheint in der Schrägansicht als Ellipse.
export const RX = (r: number) => (r * ISO_B) / Math.SQRT2;

export function gefahrenKreis(g: CanvasRenderingContext2D, x: number, y: number, r: number, fortschritt: number) {
  const rx = RX(r),
    ry = rx / 2;
  g.save();
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.strokeStyle = '#D1364A';
  g.lineWidth = 2.5;
  g.stroke();
  g.clip();
  g.fillStyle = 'rgba(209,54,74,.28)';
  g.beginPath();
  g.ellipse(x, y, rx * fortschritt, ry * fortschritt, 0, 0, 7);
  g.fill();
  // Schraffur: auch ohne Farbsehen erkennbar
  for (let k = -rx * 2; k < rx * 2; k += 13)
    linie(g, x + k, y - ry, x + k + ry * 2, y + ry, 'rgba(209,54,74,.75)', 1.5);
  g.restore();
}

// Jeder Angriff wird sichtbar angekündigt.
export function zeichneAnkuendigung(g: CanvasRenderingContext2D, s: Spielstand, m: Monster) {
  if (m.ausholen <= 0) return;
  const a = artVon(m).angriff;
  const fortschritt = 1 - m.ausholen / a.ausholen;
  if ('flaeche' in a) gefahrenKreis(g, ...iso(m.angriffsPunkt.x, m.angriffsPunkt.y), a.flaeche!, fortschritt);
  else if ('geschoss' in a) {
    g.setLineDash([9, 7]);
    const [x, y] = iso(m.x, m.y),
      [zx, zy] = iso(s.held.x, s.held.y);
    linie(g, x, y, zx, zy, `rgba(209,54,74,${0.3 + fortschritt * 0.6})`, 2);
    g.setLineDash([]);
  } else gefahrenKreis(g, ...iso(m.x, m.y), 0.5, fortschritt);
}

export function zeichneGeschoss(g: CanvasRenderingContext2D, q: Geschoss, a: number) {
  const p = zwischen(q, a);
  const [x, y] = iso(p.x, p.y);
  const [nx, ny] = iso(p.x - q.dx * 0.06, p.y - q.dy * 0.06);
  linie(g, nx, ny - 48, x, y - 48, '#E3DCC8', 4);
  linie(g, nx, ny, x, y, 'rgba(6,10,12,.4)', 4);
}

const ART = {
  hall: {
    bild: fleck([
      [0, 'rgba(255,240,200,.9)'],
      [0.4, 'rgba(240,165,49,.45)'],
      [1, 'rgba(120,70,10,0)'],
    ]),
    weite: 110,
    anzahl: 36,
    groesse: 17,
    modus: 'lighter' as const,
  },
  glut: {
    bild: fleck([
      [0, 'rgba(255,220,150,.95)'],
      [0.3, 'rgba(240,120,30,.6)'],
      [1, 'rgba(150,20,0,0)'],
    ]),
    weite: 60,
    anzahl: 30,
    groesse: 14,
    modus: 'lighter' as const,
  },
  staub: {
    bild: fleck([
      [0, 'rgba(160,150,130,.8)'],
      [1, 'rgba(60,55,45,0)'],
    ]),
    weite: 95,
    anzahl: 26,
    groesse: 22,
    modus: 'source-over' as const,
  },
  // Gegner zerfallen zu Salz
  salz: {
    bild: fleck([
      [0, 'rgba(235,230,215,1)'],
      [0.5, 'rgba(200,195,180,.6)'],
      [1, 'rgba(150,145,135,0)'],
    ]),
    weite: 55,
    anzahl: 34,
    groesse: 9,
    modus: 'source-over' as const,
  },
};

export function zeichneEffekt(g: CanvasRenderingContext2D, f: Effekt) {
  const [x, y] = iso(f.x, f.y);
  const art = ART[f.art];
  const hoch = f.art === 'salz' ? 40 * (1 - f.t) : 12;
  g.globalCompositeOperation = art.modus;
  g.globalAlpha = Math.max(0, 1 - f.t * f.t);
  for (let k = 0; k < art.anzahl; k++) {
    const a = (k / art.anzahl) * 6.283 + streu(k, 1);
    const m = art.weite * f.t * (0.6 + streu(k, 2) * 0.5);
    const R = art.groesse * (1 - f.t * 0.4) * (0.6 + streu(k, 3));
    g.drawImage(
      art.bild,
      x + Math.cos(a) * m - R,
      y - hoch * streu(k, 5) - 6 + (Math.sin(a) * m) / 2 - R,
      2 * R,
      2 * R,
    );
  }
  if (f.art === 'hall') {
    g.strokeStyle = '#F0A531';
    g.lineWidth = 4 * (1 - f.t);
    g.beginPath();
    g.ellipse(x, y, RX(1.5) * f.t, (RX(1.5) * f.t) / 2, 0, 0, 7);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
