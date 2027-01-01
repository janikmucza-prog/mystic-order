// Ein Bild zeichnen: Boden, dann alles nach Tiefe sortiert, dann Licht, Effekte, Schrift.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';
import { karte } from '../spiel/karte.js';
import { stift as g, sicht } from './sicht.js';
import { aktuelleWelt, holeWand } from './welt.js';
import { zeichneObjekt, verdeckt, LEUCHTEN } from './objekte.js';
import { zeichneLuft } from './luft.js';
import { zeichneTiefe } from './tiefe.js';
import { zeichneTeilchen } from './teilchen.js';
import { zeichneUmwelt, umweltDinge, umweltLicht } from './umwelt/verzeichnis.js';
import { offeneAusgaenge } from '../spiel/level.js';
import { ausgangsDinge, ausgangsLicht, heldentiefe, imDurchgang } from './oeffnung.js';
import { zeichneWasser } from './wasser.js';
import { zeichneNebel } from './nebel.js';
import { zeichneFigur } from './figurenzeichner.js';
import { figurVon } from './figuren/verzeichnis.js';
import { zeichneFlamme, zeichneEffekt } from './effekte.js';
import { zeichneSchwung } from './schwung.js';
import { zeichneStrahl } from './strahl.js';
import { zeichneWegstein, wegsteinStuempfe, wegsteinLicht } from './wegstein.js';
import { imUebergang, zeichneSaeule, zeichneBlende } from './reiselicht.js';
import { zeichneBann } from './bann.js';
import { zeichneVisier } from './visier.js';
import { zeichneAufstieg, zeichneSieg } from './lichtmoment.js';
import { zeichneZonen, stehendeZonen } from './zonen.js';
import { zeichneSpritzer } from './spritzer.js';
import { zeichneGeschoss } from './geschosse.js';
import { zeichneLicht } from './licht.js';
import { zeichneBeute, zeichneTexte, zeichneWegweiser, zeichneNamen } from './beschriftung.js';
import { zeichneLeichnam, zeichneGlimmen } from './leichnam.js';
import { masse } from './masse.js';
import { anwesende } from '../spiel/leute.js';
import { leichenHier } from '../spiel/tod.js';

// Effekte mit eigenem Bild, sonst effekte.js
const ZEICHNER = {
  schwung: zeichneSchwung,
  spritzer: zeichneSpritzer,
  strahl: zeichneStrahl,
  aufstieg: zeichneAufstieg,
  sieg: zeichneSieg,
};

const SCHATTEN = { schatten: true };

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
    if (sicht.sieht(w.x, w.y)) liste.push([w.tiefe, () => g.drawImage(holeWand(w), w.x, w.y, w.w, w.h)]);
  for (const l of zustand.gefallene)
    if (sicht.sieht(...iso(l.x, l.y))) liste.push([l.x + l.y - 0.5, () => zeichneLeichnam(g, l, l.t)]);
  for (const l of leichenHier()) {
    const ort = iso(l.x, l.y);
    const seit = zustand.tot && l === leichenHier().at(-1) ? zustand.tot.t : 1;
    liste.push([
      l.x + l.y - 0.5,
      () => (zeichneLeichnam(g, { x: l.x, y: l.y, art: 'held' }, seit), zeichneGlimmen(g, ...ort, t)),
    ]);
  }
  const derHeld = () => imUebergang(g, () => imDurchgang(g, () => zeichneFigur(g, held, 'held', t)));
  if (!zustand.tot) liste.push([heldentiefe(held), derHeld]);
  for (const m of gegner)
    if (sicht.sieht(...iso(m.x, m.y))) liste.push([m.x + m.y, () => zeichneFigur(g, m, m.art, t)]);
  liste.push(...stehendeZonen(g, t), ...wegsteinStuempfe(g, t));
  for (const d of zustand.diener) liste.push([d.x + d.y, () => zeichneFigur(g, d, d.art, t)]);
  // Rote und gelbe Flammen nutzen das Feuerbild, andere Farben ihren eigenen Schein
  const flamme = thema.glut.startsWith('255') ? null : thema.glut;
  const feuerschalen = karte.fackeln.map(([i, j]) => ({
    x: i + 0.5,
    y: j + 0.5,
    art: 'fackel',
    wie: {},
    farbe: flamme,
  }));
  const truhen = zustand.schaetze.map((s) => ({
    ...s,
    art: s.offen ? 'schatztruhe-offen' : 'schatztruhe',
    wie: SCHATTEN,
  }));
  const [hx, hy] = iso(held.x, held.y);
  for (const { x: i, y: j, art, wie, farbe } of [...dinge, ...feuerschalen, ...truhen, ...umweltDinge()]) {
    const [x, y] = iso(i, j);
    if (!sicht.sieht(x, y - 50)) continue;
    // Bäume und Masten vor dem Helden werden durchsichtig
    const deckung = verdeckt(art, x, y, hx, hy, wie.gross) ? 0.5 : 1;
    const { feuer, hoch, seite = 0 } = LEUCHTEN[art] || {};
    liste.push([
      i + j + (art === 'fackel' ? 0.2 : 0),
      () => {
        zeichneObjekt(g, art, x, y, { ...wie, deckung });
        if (feuer)
          zeichneFlamme(g, x + (wie.spiegel ? -seite : seite), y - hoch + 5, t, {
            gross: feuer,
            farbe,
            same: i * 3 + j,
          });
      },
    ]);
  }
  liste.push(...ausgangsDinge(g, t));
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

// Kasten um den Helden, in Weltpunkten
function koerper(held) {
  const [x, y] = iso(held.x, held.y);
  const { hoehe } = figurVon('held');
  return [x - hoehe * 0.3, y - hoehe, hoehe * 0.6, hoehe + 6];
}

export function zeichne(t) {
  sicht.folge();
  const welt = aktuelleWelt();
  const { boden, thema, lichter } = welt;
  g.imageSmoothingQuality = 'low'; // Boden, Tiefe und Dunst sind weich genug, die Figuren stellen selbst um
  g.fillStyle = '#07060a';
  g.fillRect(0, 0, sicht.W, sicht.H);
  zeichneTiefe(g, sicht, t, welt);
  inWelt(() => zeichneWasser(g, sicht, t, thema, lichter, karte.groesse));
  zeichneNebel(g, sicht, t, thema.wassernebel); // liegt auf dem Wasser, unter den Stegen
  inWelt(() => {
    g.drawImage(boden.bild, boden.x, boden.y, boden.w, boden.h);
    zeichneWegstein(g, t);
    zeichneUmwelt('boden', g, t);
    zeichneZonen(g, t, 'boden');
    zeichneMarke();
    g.imageSmoothingQuality = 'medium';
    zeichneNachTiefe(t, welt);
    g.imageSmoothingQuality = 'low';
  });
  zeichneNebel(g, sicht, t, thema.nebel);
  const { held } = zustand;
  const effekte = zustand.effekte.map((f) => (f.an ? { ...f, x: f.an.x, y: f.an.y } : f));
  const alleLichter = [...lichter, ...ausgangsLicht(), ...wegsteinLicht()];
  zeichneLicht(g, sicht, t, { held, effekte, thema, lichter: alleLichter, umwelt: umweltLicht() });
  zeichneTeilchen(g, sicht, t, thema.teilchen);
  inWelt(() => {
    zeichneUmwelt('luft', g, t);
    zeichneZonen(g, t, 'luft');
    zeichneLuft(g, sicht, t, alleLichter, thema);
    zeichneBann(g, t);
    zeichneVisier(g, t);
    for (const f of effekte) (ZEICHNER[f.k] || zeichneEffekt)(g, f, ...iso(f.x, f.y));
    for (const s of zustand.geschosse) zeichneGeschoss(g, s, t);
    zeichneWegweiser(g, offeneAusgaenge());
    zeichneNamen(g, benannte());
    zeichneBeute(g, zustand.beute, t, koerper(held));
    zeichneTexte(g, zustand.texte);
    zeichneSaeule(g, t);
  });
  zeichneBlende(g, sicht);
}
