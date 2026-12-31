// Die Halle der Klassenwahl aus gemalten Bildern: Kulisse, sechs Figuren, Schatten, Glut und Nebel.
import { rnd } from '../kern/mathe.js';
import { schattenbild } from './schattenbilder.js';

// Alle Maße in Bildpunkten der Kulisse (1152 x 1152)
const GROESSE = 1152;
const MITTE = 588;
const FENSTER = { x: 588, y: 354, r: 104 };
const PLAETZE = [
  { x: 212, y: 965, h: 500 },
  { x: 318, y: 900, h: 445 },
  { x: 432, y: 850, h: 400 },
  { x: 738, y: 850, h: 400 },
  { x: 852, y: 900, h: 445 },
  { x: 958, y: 965, h: 500 },
];
const VORN = { x: MITTE, y: 1058, h: 655 };

const lade = (quelle) =>
  new Promise((gut, schlecht) => {
    const b = new Image();
    b.onload = () => gut(b);
    b.onerror = () => schlecht(new Error(`Bild fehlt: ${quelle.slice(0, 60)}`));
    b.src = quelle;
  });

// Abgedunkelte Fassung für Figuren im Hintergrund
function verdunkle(bild) {
  const l = document.createElement('canvas'),
    g = l.getContext('2d');
  l.width = bild.width;
  l.height = bild.height;
  g.drawImage(bild, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  const v = g.createLinearGradient(0, 0, 0, l.height);
  v.addColorStop(0, 'rgba(14,22,26,.5)');
  v.addColorStop(1, 'rgba(24,20,17,.68)');
  g.fillStyle = v;
  g.fillRect(0, 0, l.width, l.height);
  return l;
}

function schein(g, x, y, rx, ry, farbe) {
  g.save();
  g.translate(x, y);
  g.scale(1, ry / rx);
  const v = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  v.addColorStop(0, farbe(1));
  v.addColorStop(0.5, farbe(0.45));
  v.addColorStop(1, farbe(0));
  g.fillStyle = v;
  g.fillRect(-rx, -rx, 2 * rx, 2 * rx);
  g.restore();
}

export async function baueHalle(leinwand, ids, fortschritt) {
  const g = leinwand.getContext('2d');
  let fertig = 0;
  const [kulisse, schatten, ...bilder] = await Promise.all([
    lade('bilder/halle.jpg'),
    Promise.all(ids.map((id) => lade(schattenbild(id)).catch(() => null))),
    ...ids.map((id) =>
      lade(`bilder/klassen/${id}.webp`).then((b) => {
        fortschritt(++fertig);
        return b;
      }),
    ),
  ]);
  const figuren = bilder.map((bild, n) => ({ bild, dunkel: verdunkle(bild), n, licht: 0, ...PLAETZE[n] }));
  let gewaehlt = 0,
    sicht = 0,
    blick = { s: 1, x: 0, y: 0 };

  const passeAn = () => {
    const { clientWidth: b, clientHeight: h } = leinwand.parentElement;
    if (!b || !h) return;
    const dichte = Math.min(window.devicePixelRatio || 1, 2);
    leinwand.width = b * dichte;
    leinwand.height = h * dichte;
    const s = Math.max(leinwand.width, leinwand.height) / GROESSE;
    // Seitlich um den Riss zentrieren, unten bündig, ohne leeren Rand
    const x = Math.min(0, Math.max(leinwand.width - GROESSE * s, leinwand.width / 2 - MITTE * s));
    blick = { s, x, y: leinwand.height - GROESSE * s };
  };

  const breite = (f) => (f.h * f.bild.width) / f.bild.height;

  function zeichneFigur(f, t) {
    const b = breite(f),
      h = f.h * (1 + Math.sin(t * 1.5 + f.n * 1.7) * 0.004),
      x = f.x - b / 2,
      y = f.y - h;
    schein(g, f.x + f.h * 0.04, f.y - f.h * 0.02, f.h * 0.34, f.h * 0.075, (a) => `rgba(2,3,4,${0.9 * a})`);
    g.drawImage(f.dunkel, x, y, b, h);
    if (f.licht > 0.01) {
      g.globalAlpha = f.licht;
      g.drawImage(f.bild, x, y, b, h);
      g.globalAlpha = 1;
    }
  }

  const zeichneFenster = () => {
    const bild = schatten[gewaehlt],
      r = FENSTER.r * 0.8;
    if (!bild) return;
    g.globalAlpha = sicht * 0.9;
    g.drawImage(bild, FENSTER.x - r, FENSTER.y - r, r * 2, r * 2);
    g.globalAlpha = 1;
  };

  function zeichneGlut(t) {
    const puls = 0.85 + Math.sin(t * 2.1) * 0.1 + Math.sin(t * 5.3) * 0.05;
    g.globalCompositeOperation = 'lighter';
    schein(g, MITTE, 1010, 330, 105, (a) => `rgba(214,92,18,${0.2 * puls * a})`);
    for (let k = 0; k < 26; k++) {
      const lauf = (t * (0.05 + rnd(k, 1) * 0.06) + rnd(k, 2)) % 1,
        x = MITTE + (rnd(k, 3) - 0.5) * 260 + Math.sin(t * 0.7 + k) * 16,
        y = 1090 - lauf * (330 + rnd(k, 4) * 330);
      g.fillStyle = `rgba(255,${150 + Math.floor(rnd(k, 5) * 60)},70,${Math.sin(lauf * Math.PI) * 0.75})`;
      g.fillRect(x, y, 2.2, 2.2 + rnd(k, 6) * 2);
    }
    g.globalCompositeOperation = 'source-over';
  }

  const zeichneNebel = (t, y, kraft) => {
    for (let k = 0; k < 4; k++) {
      const x = ((k * 370 + t * (9 + k * 4)) % 1700) - 270;
      schein(g, x, y + Math.sin(t * 0.3 + k * 2) * 12, 340, 62, (a) => `rgba(118,132,130,${kraft * a})`);
    }
  };

  function bewege(sofort) {
    figuren.forEach((f) => {
      const an = f.n === gewaehlt,
        ziel = an ? VORN : PLAETZE[f.n],
        k = sofort ? 1 : 0.14;
      ['x', 'y', 'h'].forEach((w) => (f[w] += (ziel[w] - f[w]) * k));
      f.licht += ((an ? 1 : 0) - f.licht) * k;
    });
    sicht = sofort ? 1 : Math.min(1, sicht + 0.05);
  }

  return {
    passeAn,
    zeichne(t, sofort) {
      bewege(sofort);
      g.setTransform(blick.s, 0, 0, blick.s, blick.x, blick.y);
      g.drawImage(kulisse, 0, 0, GROESSE, GROESSE);
      zeichneFenster();
      const reihe = [...figuren].sort((a, b) => a.y - b.y);
      reihe.slice(0, -1).forEach((f) => zeichneFigur(f, t));
      zeichneNebel(t, 925, 0.1);
      zeichneGlut(t);
      zeichneFigur(reihe.at(-1), t);
      zeichneNebel(t + 40, 1080, 0.07);
    },
    waehle(n) {
      gewaehlt = n;
      sicht = 0;
    },
    // Welche Figur liegt unter dem Finger? x und y von 0 bis 1, -1 für keine
    trifft(x, y) {
      const px = (x * leinwand.width - blick.x) / blick.s,
        py = (y * leinwand.height - blick.y) / blick.s;
      const f = [...figuren]
        .sort((a, b) => b.y - a.y)
        .find((q) => Math.abs(px - q.x) < breite(q) * 0.33 && py < q.y && py > q.y - q.h);
      return f ? f.n : -1;
    },
  };
}
