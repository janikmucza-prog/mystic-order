// Gräbt den Plan einer Höhle aus dem Fels: unregelmäßige Höhlen, eingebrochene Kammern, geknickte und gemauerte Gänge.
import { LEER, BODEN } from '../grundriss.js';

const leeresFeld = (n, wert) => Array.from({ length: n }, () => Array(n).fill(wert));
const drin = (n, i, j) => i > 0 && j > 0 && i < n - 1 && j < n - 1;
const NACHBARN = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function jedesFeld(n, x, y, r, tue) {
  for (let j = Math.floor(y - r); j <= y + r; j++)
    for (let i = Math.floor(x - r); i <= x + r; i++) if (drin(n, i, j)) tue(i, j, i + 0.5 - x, j + 0.5 - y);
}

// Klecks mit Buchten: der Halbmesser schwankt mit dem Winkel
function grabeKlecks(g, z, x, y, r) {
  const wellen = [2, 3, 5].map((k) => [k, z() * 6.3, z.von(0.08, 0.2)]);
  jedesFeld(g.n, x, y, r * 1.5, (i, j, dx, dy) => {
    const a = Math.atan2(dy, dx);
    const grenze = r * (0.92 + wellen.reduce((s, [k, start, kraft]) => s + Math.sin(a * k + start) * kraft, 0));
    if (Math.hypot(dx, dy) <= grenze) g.felder[j][i] = BODEN;
  });
}

function grabeHoehle(g, z, { x, y, r }) {
  grabeKlecks(g, z, x, y, r * 0.86);
  if (r < 2.4) return;
  for (let k = 0; k < 2; k++) {
    const a = z() * 6.3;
    grabeKlecks(g, z, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * z.von(0.45, 0.65));
  }
}

const rechteck = (g, x0, y0, x1, y1, tue) => {
  for (let j = Math.round(y0); j < Math.round(y1); j++)
    for (let i = Math.round(x0); i < Math.round(x1); i++) if (drin(g.n, i, j)) tue(i, j);
};

const KLEIN = 2.4; // kleinere Kammern bleiben ganz, sonst wäre nach dem Einsturz nichts übrig

// Gemauerter Raum: zwei versetzte Rechtecke, Nischen, eine Ecke ist eingestürzt
function grabeKammer(g, z, raum) {
  const { x, y, r } = raum;
  const [b, h] = [r * z.von(0.75, 1), r * z.von(0.75, 1)];
  const boden = (i, j) => (g.felder[j][i] = BODEN);
  rechteck(g, x - r - 2, y - r - 2, x + r + 2, y + r + 2, (i, j) => (g.gemauert[j][i] = true));
  rechteck(g, x - b, y - h * 0.6, x + b, y + h * 0.75, boden);
  const s = z.von(-0.3, 0.3) * b;
  rechteck(g, x + s - b * 0.6, y - h, x + s + b * 0.55, y + h, boden);
  for (let k = 0; k < 2; k++) {
    const seite = z.aus([-1, 1]);
    const [ny, nx] = [y + z.von(-0.4, 0.3) * h, x + seite * b];
    rechteck(g, Math.min(nx, nx + seite), ny - 1, Math.max(nx, nx + seite), ny + 1, boden);
  }
  if (r < KLEIN) return;
  // Die hintere Ecke liegt im Blick, dort fällt der Schutt am meisten auf
  const [ex, ey] = z.aus([
    [-1, -0.6],
    [1, -0.6],
    [-1, 0.75],
  ]);
  raum.einsturz = { x: x + ex * b, y: y + ey * h };
  jedesFeld(g.n, raum.einsturz.x, raum.einsturz.y, z.von(1.4, 2), (i, j, dx, dy) => {
    if (Math.hypot(dx, dy) < z.von(1.1, 1.9)) g.felder[j][i] = LEER;
    g.gemauert[j][i] = false;
  });
}

// Geknickter Gang, dessen halbe Breite zwischen eng und weit schwankt
function grabeGang(g, z, [a, b], [eng, weit]) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const l = Math.hypot(dx, dy);
  const knick = () => z.aus([-1, 1]) * z.von(0.8, Math.min(3.4, l * 0.22));
  const punkte = [[a.x, a.y]];
  for (const t of l > 12 ? [0.33, 0.66] : [0.5]) {
    const q = knick();
    punkte.push([a.x + dx * t - (dy / l) * q, a.y + dy * t + (dx / l) * q]);
  }
  punkte.push([b.x, b.y]);
  let r = z.von(eng, (eng + weit) / 2);
  for (let k = 1; k < punkte.length; k++) {
    const [[x0, y0], [x1, y1]] = [punkte[k - 1], punkte[k]];
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2);
    for (let s = 0; s <= n; s++) {
      r = Math.max(eng, Math.min(weit, r + z.von(-0.22, 0.22)));
      const [x, y] = [x0 + ((x1 - x0) * s) / n, y0 + ((y1 - y0) * s) / n];
      jedesFeld(g.n, x, y, r, (i, j, ex, ey) => {
        if (Math.hypot(ex, ey) <= r) g.felder[j][i] = BODEN;
      });
    }
  }
}

// Gerader Gang aus Mauerwerk, zwei Felder breit, mit einer rechten Ecke. Wandpfeiler verengen ihn.
function mauereGang(g, z, [a, b]) {
  const ecke = z() < 0.5 ? [b.x, a.y] : [a.x, b.y];
  const stuecke = [
    [[a.x, a.y], ecke],
    [ecke, [b.x, b.y]],
  ];
  for (const [[x0, y0], [x1, y1]] of stuecke) {
    const [l, o] = [Math.min(x0, x1), Math.min(y0, y1)];
    const [r, u] = [Math.max(x0, x1), Math.max(y0, y1)];
    rechteck(g, l - 3, o - 3, r + 3, u + 3, (i, j) => (g.gemauert[j][i] = true));
    const waagrecht = r - l > u - o;
    rechteck(g, l - 1, o - 1, r + 1, u + 1, (i, j) => {
      const pfeiler = waagrecht ? i % 4 === 0 && j < Math.round(o) : j % 4 === 0 && i < Math.round(l);
      if (!pfeiler) g.felder[j][i] = BODEN;
    });
  }
}

// Räumt auf: keine Stellen, die sich nur über Eck berühren, keine einzelnen Löcher im Fels
function glaette({ felder, n }) {
  for (let runde = 0; runde < 3; runde++)
    for (let j = 1; j < n - 1; j++)
      for (let i = 1; i < n - 1; i++) {
        const [a, b, c, d] = [felder[j][i], felder[j][i + 1], felder[j + 1][i], felder[j + 1][i + 1]];
        if (i < n - 2 && j < n - 2 && !!a === !!d && !!b === !!c && !!a !== !!b)
          a ? (felder[j][i + 1] = BODEN) : (felder[j][i] = BODEN);
        if (!felder[j][i] && NACHBARN.every(([p, q]) => felder[j + q][i + p])) felder[j][i] = BODEN;
      }
}

// Alle Felder, die von (x, y) aus zu Fuß erreichbar sind, als Nummern
export function erreichbar(felder, x, y) {
  const n = felder.length;
  const offen = [Math.floor(y) * n + Math.floor(x)];
  const da = new Set(offen);
  for (let k = 0; k < offen.length; k++)
    for (const [a, b] of NACHBARN) {
      const [i, j] = [(offen[k] % n) + a, Math.floor(offen[k] / n) + b];
      if (felder[j]?.[i] !== BODEN || da.has(j * n + i)) continue;
      da.add(j * n + i);
      offen.push(j * n + i);
    }
  return da;
}

const BREITE = [0.85, 1.7]; // halbe Breite der Gänge, wenn der Bauplan nichts anderes sagt

// gaenge: 'gemauert' oder [eng, weit]
export function grabe(z, plan, { groesse: n, gaenge = BREITE }) {
  const g = { n, felder: leeresFeld(n, LEER), gemauert: leeresFeld(n, false) };
  for (const r of plan.raeume) (r.teil.form === 'kammer' ? grabeKammer : grabeHoehle)(g, z, r);
  for (const gang of plan.gaenge) gaenge === 'gemauert' ? mauereGang(g, z, gang) : grabeGang(g, z, gang, gaenge);
  glaette(g);
  const { x, y } = plan.anfang;
  const da = erreichbar(g.felder, x, y);
  g.felder.forEach((zeile, j) => zeile.forEach((f, i) => f && !da.has(j * n + i) && (zeile[i] = LEER)));
  return g;
}
