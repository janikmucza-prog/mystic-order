// Dunkelheit mit Lichtkreisen um Held, Leuchten und Zauber, dazu Lichtkegel und Aufhellung durch die Umwelt.
import { iso } from '../kern/leinwand.js';
import { rund } from './effekte.js';

const dunkel = document.createElement('canvas');
const d = dunkel.getContext('2d');
const OHNE_LICHT = ['schwung', 'spritzer', 'strahl', 'ring', 'wucht', 'blut', 'gift', 'schwarm', 'scherben'];
const FEIN = 4; // die Dunkelheit wird viermal gröber gezeichnet
const loch = rund([
  [0, '#000'],
  [0.45, '#000c'],
  [1, '#0000'],
]);
const scheine = {};
const schein = (farbe) =>
  (scheine[farbe] ||= rund([
    [0, `rgba(${farbe},.33)`],
    [1, `rgba(${farbe},0)`],
  ]));

const flackern = (l, t) => (l.kalt ? 1 : 1 + Math.sin(t * 9 + l.x * l.y) * 0.05);

// Vieleck eines Strahls auf dem Boden, k: { x, y, winkel, oeffnung, weite, farbe }
function kegelpfad(g, k) {
  const um = 0.6; // am Rand weicher: der Pfad wird mehrfach mit wachsender Öffnung gefüllt
  for (const breite of [um, 0.85, 1.1]) {
    g.beginPath();
    g.moveTo(...iso(k.x, k.y));
    for (const s of [-1, -0.5, 0, 0.5, 1]) {
      const a = k.winkel + s * k.oeffnung * breite;
      g.lineTo(...iso(k.x + Math.cos(a) * k.weite, k.y + Math.sin(a) * k.weite));
    }
    g.fill();
  }
}

function zeichneDunkelheit(sicht, t, bild) {
  const { held, effekte, thema, lichter, umwelt } = bild;
  const { Z, cx, cy } = sicht;
  d.setTransform(1, 0, 0, 1, 0, 0);
  d.globalCompositeOperation = 'source-over';
  d.clearRect(0, 0, dunkel.width, dunkel.height);
  d.globalAlpha = 1 - umwelt.hell * 0.8;
  d.fillStyle = thema.dunkel;
  d.fillRect(0, 0, dunkel.width, dunkel.height);
  d.globalAlpha = 1;
  d.globalCompositeOperation = 'destination-out';
  d.setTransform(Z / FEIN, 0, 0, Z / FEIN, cx / FEIN, cy / FEIN);
  const kreis = (wx, wy, r, hoch = 24, seite = 0) => {
    const [x, y] = iso(wx, wy);
    d.drawImage(loch, x + seite - r, y - hoch - r, 2 * r, 2 * r);
  };
  kreis(held.x, held.y, thema.heldlicht || 310);
  for (const l of lichter)
    if (sicht.sieht(...iso(l.x, l.y))) kreis(l.x, l.y, l.r * flackern(l, t), l.hoch / 2, l.seite);
  for (const f of effekte) if (!OHNE_LICHT.includes(f.k)) kreis(f.x, f.y, 360 * (1 - f.t));
  d.fillStyle = 'rgba(0,0,0,.6)';
  for (const k of umwelt.kegel) kegelpfad(d, k);
}

export function zeichneLicht(g, sicht, t, bild) {
  const LW = Math.ceil(sicht.W / FEIN);
  const LH = Math.ceil(sicht.H / FEIN);
  if (dunkel.width !== LW || dunkel.height !== LH) Object.assign(dunkel, { width: LW, height: LH });
  zeichneDunkelheit(sicht, t, bild);
  g.drawImage(dunkel, 0, 0, LW * FEIN, LH * FEIN);

  g.save();
  g.translate(sicht.cx, sicht.cy);
  g.scale(sicht.Z, sicht.Z);
  g.globalCompositeOperation = 'lighter';
  for (const l of bild.lichter) {
    const [x, y] = iso(l.x, l.y);
    const r = l.r * 0.5;
    if (sicht.sieht(x, y)) g.drawImage(schein(l.farbe), x + (l.seite || 0) - r, y - l.hoch * 0.7 - r, 2 * r, 2 * r);
  }
  for (const k of bild.umwelt.kegel) {
    g.fillStyle = `rgba(${k.farbe},.075)`;
    kegelpfad(g, k);
  }
  g.restore();
}
