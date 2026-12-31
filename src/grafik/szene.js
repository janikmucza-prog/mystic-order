// Ein Bild zeichnen: Boden, dann alles nach Tiefe sortiert, dann Licht, Effekte, Schrift.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';
import { karte } from '../spiel/karte.js';
import { stift as g, sicht } from './sicht.js';
import { aktuelleWelt } from './welt.js';
import { zeichneObjekt, verdeckt } from './objekte.js';
import { zeichneTiefe } from './tiefe.js';
import { zeichneTeilchen } from './teilchen.js';
import { zeichneUmwelt, umweltDinge, umweltLicht } from './umwelt/verzeichnis.js';
import { offeneAusgaenge } from '../spiel/level.js';
import { zeichneNebel } from './nebel.js';
import { zeichneFigur } from './figurenzeichner.js';
import { zeichneFackel, zeichneEffekt } from './effekte.js';
import { zeichneSchwung } from './schwung.js';
import { zeichneStrahl } from './strahl.js';
import { zeichneZonen, stehendeZonen } from './zonen.js';
import { zeichneSpritzer } from './spritzer.js';
import { zeichneGeschoss } from './geschosse.js';
import { zeichneLicht } from './licht.js';
import { zeichneBeute, zeichneTexte, zeichneWegweiser, zeichneNamen } from './beschriftung.js';
import { zeichnePortal, portalLicht } from './portal.js';
import { zeichneLeichnam, zeichneGlimmen } from './leichnam.js';
import { masse } from './masse.js';
import { anwesende } from '../spiel/leute.js';
import { leichenHier } from '../spiel/tod.js';

const ZEICHNER = { schwung: zeichneSchwung, spritzer: zeichneSpritzer, strahl: zeichneStrahl }; // Effekte mit eigenem Bild, sonst effekte.js

function zeichneMarke() {
  const m = zustand.marke;
  if (!m || m.t <= 0) return;
  const [x, y] = iso(m.x, m.y);
  g.strokeStyle = `rgba(230,196,106,${m.t})`;
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(x, y, 22 * (1.4 - m.t * 0.4), 11 * (1.4 - m.t * 0.4), 0, 0, 7);
  g.stroke();
}

function zeichneNachTiefe(t, { mauern, dinge, thema }) {
  const liste = [];
  const { held, gegner } = zustand;
  for (const w of mauern)
    if (sicht.sieht(w.x, w.y)) liste.push([w.tiefe, () => g.drawImage(w.bild, w.x, w.y, w.w, w.h)]);
  for (const l of zustand.gefallene)
    if (sicht.sieht(...iso(l.x, l.y)))
      liste.push([l.x + l.y - 0.5, () => zeichneLeichnam(g, ...iso(l.x, l.y), l.art, l.t, l.elite)]);
  for (const l of leichenHier()) {
    const ort = iso(l.x, l.y);
    const seit = zustand.tot && l === leichenHier().at(-1) ? zustand.tot.t : 1;
    liste.push([l.x + l.y - 0.5, () => (zeichneLeichnam(g, ...ort, 'held', seit), zeichneGlimmen(g, ...ort, t))]);
  }
  if (!zustand.tot) liste.push([held.x + held.y, () => zeichneFigur(g, held, 'held', t)]);
  for (const m of gegner)
    if (sicht.sieht(...iso(m.x, m.y))) liste.push([m.x + m.y, () => zeichneFigur(g, m, m.art, t)]);
  liste.push(...stehendeZonen(g, t));
  for (const d of zustand.diener) liste.push([d.x + d.y, () => zeichneFigur(g, d, d.art, t)]);
  // Rote und gelbe Flammen nutzen das Feuerbild, andere Farben ihren eigenen Schein
  const flamme = thema.glut.startsWith('255') ? null : thema.glut;
  for (const [i, j] of karte.fackeln)
    liste.push([i + j + 1.2, () => zeichneFackel(g, ...iso(i + 0.5, j + 0.5), t, i, j, flamme)]);
  const [hx, hy] = iso(held.x, held.y);
  for (const { x: i, y: j, art, wie } of [...dinge, ...umweltDinge()]) {
    const [x, y] = iso(i, j);
    if (!sicht.sieht(x, y - 50)) continue;
    // Bäume und Masten vor dem Helden werden durchsichtig
    const deckung = verdeckt(art, x, y, hx, hy, wie.gross) ? 0.5 : 1;
    liste.push([i + j, () => zeichneObjekt(g, art, x, y, { ...wie, deckung })]);
  }
  // Treppen liegen am Boden, darum etwas weiter hinten
  for (const { ort, bild = 'treppe', portal } of offeneAusgaenge())
    liste.push([
      ort[0] + ort[1] - (portal ? 0 : 0.8),
      () => (portal ? zeichnePortal(g, ...iso(...ort), t) : zeichneObjekt(g, bild, ...iso(...ort))),
    ]);
  liste.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
}

function inWelt(male) {
  g.save();
  g.translate(sicht.cx, sicht.cy);
  g.scale(sicht.Z, sicht.Z);
  male();
  g.restore();
}

const benannte = () => [
  ...anwesende().map((p) => ({ ...p, hoehe: masse.objekte[p.bild].hoehe * (1 - masse.objekte[p.bild].unten) })),
  ...(zustand.tot ? [] : leichenHier().map((l) => ({ x: l.x, y: l.y, name: 'Dein Leichnam', hoehe: 30 }))),
];

export function zeichne(t) {
  sicht.folge();
  const welt = aktuelleWelt();
  const { boden, thema, lichter } = welt;
  g.imageSmoothingQuality = 'low'; // Boden, Tiefe und Dunst sind weich genug, die Figuren stellen selbst um
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, sicht.W, sicht.H);
  zeichneTiefe(g, sicht, t, welt);
  inWelt(() => {
    g.drawImage(boden.bild, boden.x, boden.y, boden.w, boden.h);
    zeichneUmwelt('boden', g, t);
    zeichneZonen(g, t, 'boden');
    zeichneMarke();
    g.imageSmoothingQuality = 'medium';
    zeichneNachTiefe(t, welt);
    g.imageSmoothingQuality = 'low';
  });
  zeichneNebel(g, sicht, t, thema.nebel);
  const { held, effekte } = zustand;
  const alleLichter = [
    ...lichter,
    ...offeneAusgaenge()
      .filter((a) => a.portal)
      .map(portalLicht),
  ];
  zeichneLicht(g, sicht, t, { held, effekte, thema, lichter: alleLichter, umwelt: umweltLicht() });
  zeichneTeilchen(g, sicht, t, thema.teilchen);
  inWelt(() => {
    zeichneUmwelt('luft', g, t);
    zeichneZonen(g, t, 'luft');
    for (const f of effekte) (ZEICHNER[f.k] || zeichneEffekt)(g, f, ...iso(f.x, f.y));
    for (const s of zustand.geschosse) zeichneGeschoss(g, s, t);
    zeichneWegweiser(g, offeneAusgaenge());
    zeichneNamen(g, benannte());
    zeichneBeute(g, zustand.beute, t);
    zeichneTexte(g, zustand.texte);
  });
}
