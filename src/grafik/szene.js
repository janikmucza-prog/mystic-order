// Ein Bild zeichnen: Boden, dann alles nach Tiefe sortiert, dann Licht, Effekte, Schrift.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';
import { FACKELN, OBJEKTE } from '../daten/karte.js';
import { stift as g, sicht } from './sicht.js';
import { BODEN, bodenBild, mauern } from './welt.js';
import { objektBilder } from './objekte.js';
import { zeichneFigur } from './figurenzeichner.js';
import { zeichneFackel, zeichneEffekt } from './effekte.js';
import { zeichneGeschoss } from './geschosse.js';
import { zeichneLicht } from './licht.js';
import { zeichneBeute, zeichneTexte } from './beschriftung.js';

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

function zeichneNachTiefe(t) {
  const liste = [];
  const { held, gegner } = zustand;
  for (const w of mauern)
    if (sicht.sieht(w.x, w.y)) liste.push([w.tiefe, () => g.drawImage(w.bild, w.x, w.y, w.w, w.h)]);
  liste.push([held.x + held.y, () => zeichneFigur(g, held, 'held', t)]);
  for (const m of gegner)
    if (sicht.sieht(...iso(m.x, m.y))) liste.push([m.x + m.y, () => zeichneFigur(g, m, m.art, t)]);
  for (const [i, j] of FACKELN) liste.push([i + j + 1.2, () => zeichneFackel(g, ...iso(i + 0.5, j + 0.5), t, i, j)]);
  for (const [i, j, art] of OBJEKTE) {
    const [x, y] = iso(i, j);
    liste.push([i + j, () => g.drawImage(objektBilder[art], x - 80, y - 119, 160, 160)]);
  }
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
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, sicht.W, sicht.H);
  inWelt(() => {
    g.drawImage(bodenBild, BODEN.x, BODEN.y, BODEN.w, BODEN.h);
    zeichneMarke();
    zeichneNachTiefe(t);
  });
  zeichneLicht(g, sicht, t, zustand.held, zustand.effekte);
  inWelt(() => {
    for (const f of zustand.effekte) zeichneEffekt(g, f, ...iso(f.x, f.y));
    for (const s of zustand.geschosse) zeichneGeschoss(g, s, t);
    zeichneBeute(g, zustand.beute);
    zeichneTexte(g, zustand.texte);
  });
}
