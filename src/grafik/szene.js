// Ein Bild zeichnen: Boden, dann alles nach Tiefe sortiert, dann Licht, Effekte, Schrift.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';
import { karte } from '../spiel/karte.js';
import { stift as g, sicht } from './sicht.js';
import { aktuelleWelt } from './welt.js';
import { zeichneObjekt } from './objekte.js';
import { zeichneNebel } from './nebel.js';
import { zeichneFigur } from './figurenzeichner.js';
import { zeichneFackel, zeichneEffekt } from './effekte.js';
import { zeichneGeschoss } from './geschosse.js';
import { zeichneLicht } from './licht.js';
import { zeichneBeute, zeichneTexte, zeichneWegweiser } from './beschriftung.js';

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

function zeichneNachTiefe(t, mauern) {
  const liste = [];
  const { held, gegner } = zustand;
  for (const w of mauern)
    if (sicht.sieht(w.x, w.y)) liste.push([w.tiefe, () => g.drawImage(w.bild, w.x, w.y, w.w, w.h)]);
  liste.push([held.x + held.y, () => zeichneFigur(g, held, 'held', t)]);
  for (const m of gegner)
    if (sicht.sieht(...iso(m.x, m.y))) liste.push([m.x + m.y, () => zeichneFigur(g, m, m.art, t)]);
  for (const [i, j] of karte.fackeln)
    liste.push([i + j + 1.2, () => zeichneFackel(g, ...iso(i + 0.5, j + 0.5), t, i, j)]);
  for (const [i, j, art] of karte.objekte) liste.push([i + j, () => zeichneObjekt(g, art, ...iso(i, j))]);
  // Der Rand der Treppe liegt am Boden, darum etwas weiter hinten
  for (const { ort } of karte.ausgaenge)
    liste.push([ort[0] + ort[1] - 0.8, () => zeichneObjekt(g, 'treppe', ...iso(...ort))]);
  liste.sort((a, b) => a[0] - b[0]).forEach((e) => e[1]());
}

function inWelt(male) {
  g.save();
  g.translate(sicht.cx, sicht.cy);
  g.scale(sicht.Z, sicht.Z);
  male();
  g.restore();
}

export function zeichne(t) {
  sicht.folge();
  const { boden, mauern, thema } = aktuelleWelt();
  g.imageSmoothingQuality = 'high';
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, sicht.W, sicht.H);
  inWelt(() => {
    g.drawImage(boden.bild, boden.x, boden.y, boden.w, boden.h);
    zeichneMarke();
    zeichneNachTiefe(t, mauern);
  });
  zeichneNebel(g, sicht, t, thema.nebel);
  zeichneLicht(g, sicht, t, zustand.held, zustand.effekte, thema);
  inWelt(() => {
    for (const f of zustand.effekte) zeichneEffekt(g, f, ...iso(f.x, f.y));
    for (const s of zustand.geschosse) zeichneGeschoss(g, s, t);
    zeichneWegweiser(g, karte.ausgaenge);
    zeichneBeute(g, zustand.beute);
    zeichneTexte(g, zustand.texte);
  });
}
