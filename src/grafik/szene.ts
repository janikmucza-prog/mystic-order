// Ein Bild zeichnen: Boden, Ankündigungen, alles nach Tiefe, Licht, Effekte, Schrift.
import { ISO_B, ISO_H, iso } from '../core/iso';
import { streu, type Punkt } from '../core/mathe';
import type { Spielstand } from '../entities/typen';
import { BLOCK, block } from './boden';
import { RX, zeichneAnkuendigung, zeichneEffekt, zeichneGeschoss } from './effekte';
import { zeichneHeld, zeichneMonster, zwischen } from './figurenzeichner';
import { zeichneBeute, zeichneTexte } from './beschriftung';
import { zeichneLicht } from './licht';
import { fleck } from './leinwand';
import { objektBild } from './objekte';
import { sicht, stift as g } from './sicht';

export interface Anzeige {
  marke: { x: number; y: number; t: number } | null;
  zielen: { punkt: Punkt; radius: number } | null;
}

const nebel = fleck([
  [0, 'rgba(180,196,188,.16)'],
  [1, 'rgba(180,196,188,0)'],
]);

function zeichneBoden(s: Spielstand) {
  const ecken = [
    [0, 0],
    [sicht.W, 0],
    [0, sicht.H],
    [sicht.W, sicht.H],
  ].map(([x, y]) => sicht.zurKachel(x, y));
  const von = (f: (p: Punkt) => number) => Math.floor(Math.min(...ecken.map(f)) / BLOCK);
  const bis = (f: (p: Punkt) => number) => Math.floor(Math.max(...ecken.map(f)) / BLOCK);
  for (let by = von((p) => p.y); by <= bis((p) => p.y); by++)
    for (let bx = von((p) => p.x); bx <= bis((p) => p.x); bx++) {
      const links = ((bx - by - 1) * BLOCK * ISO_B) / 2,
        oben = ((bx + by) * BLOCK * ISO_H) / 2;
      const x = sicht.cx + links * sicht.Z,
        y = sicht.cy + oben * sicht.Z;
      if (x > sicht.W || y > sicht.H || x + BLOCK * ISO_B * sicht.Z < 0 || y + BLOCK * ISO_H * sicht.Z < 0) continue;
      const b = block(s.karte, bx, by);
      g.drawImage(b.bild, b.x, b.y, b.w + 0.5, b.h + 0.5);
    }
}

// Bodennebel unter Kniehöhe, treibt langsam
function zeichneNebel(held: Punkt, t: number) {
  const [hx, hy] = iso(held.x, held.y);
  for (let k = 0; k < 14; k++) {
    const x = hx + ((streu(k, 1) * 1600 + t * (6 + k)) % 1600) - 800;
    const y = hy + ((streu(k, 2) * 900 - (hy % 900) + 900) % 900) - 450;
    g.drawImage(nebel, x - 130, y - 40, 260, 80);
  }
}

function zeichneNachTiefe(s: Spielstand, a: number, t: number, held: Punkt) {
  const liste: [number, () => void][] = [];
  const [hx, hy] = iso(held.x, held.y);
  liste.push([held.x + held.y, () => zeichneHeld(g, s, a, t)]);
  for (const m of s.monster)
    if (sicht.sieht(...iso(m.x, m.y))) liste.push([m.x + m.y, () => zeichneMonster(g, s, m, a, t)]);
  for (const q of s.geschosse) liste.push([q.x + q.y, () => zeichneGeschoss(g, q, a)]);
  const objekte = [...s.karte.objekte, { art: 'ausgang' as const, ...s.karte.ausgang }];
  for (const o of objekte) {
    const [x, y] = iso(o.x, o.y);
    if (!sicht.sieht(x, y)) continue;
    // Was vor dem Helden steht, wird durchsichtig
    const verdeckt = o.x + o.y > held.x + held.y && Math.abs(x - hx) < 60 && y - hy < 110 && o.art !== 'schilf';
    liste.push([
      o.x + o.y,
      () => {
        g.globalAlpha = verdeckt ? 0.35 : 1;
        g.drawImage(objektBild(o.art, Math.floor(streu(o.x, o.y) * 3)), x - 80, y - 119, 160, 160);
        g.globalAlpha = 1;
      },
    ]);
  }
  liste.sort((p, q) => p[0] - q[0]).forEach((e) => e[1]());
}

function zeichneHinweise(s: Spielstand, ui: Anzeige, held: Punkt) {
  if (ui.marke && ui.marke.t > 0) {
    const [x, y] = iso(ui.marke.x, ui.marke.y);
    g.strokeStyle = `rgba(227,220,200,${ui.marke.t})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, 20 * (1.4 - ui.marke.t * 0.4), 10 * (1.4 - ui.marke.t * 0.4), 0, 0, 7);
    g.stroke();
  }
  if (ui.zielen) {
    const [x, y] = iso(ui.zielen.punkt.x, ui.zielen.punkt.y);
    const [hx, hy] = iso(held.x, held.y);
    g.strokeStyle = '#F0A531';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(hx, hy);
    g.lineTo(x, y);
    g.stroke();
    g.fillStyle = 'rgba(240,165,49,.22)';
    g.beginPath();
    g.ellipse(x, y, RX(ui.zielen.radius), RX(ui.zielen.radius) / 2, 0, 0, 7);
    g.fill();
    g.stroke();
  }
  for (const m of s.monster) if (sicht.sieht(...iso(m.x, m.y))) zeichneAnkuendigung(g, s, m);
}

function inWelt(male: () => void) {
  g.save();
  g.translate(sicht.cx, sicht.cy);
  g.scale(sicht.Z, sicht.Z);
  male();
  g.restore();
}

export function zeichne(s: Spielstand, ui: Anzeige, a: number, t: number) {
  const held = zwischen(s.held, a);
  sicht.folge(held);
  g.fillStyle = '#0B1518';
  g.fillRect(0, 0, sicht.W, sicht.H);
  inWelt(() => {
    zeichneBoden(s);
    zeichneHinweise(s, ui, held);
    zeichneNebel(held, t);
    zeichneNachTiefe(s, a, t, held);
  });
  zeichneLicht(g, s, held, t);
  inWelt(() => {
    for (const f of s.effekte) zeichneEffekt(g, f);
    zeichneBeute(g, s.beute);
    zeichneTexte(g, s.texte);
  });
}
