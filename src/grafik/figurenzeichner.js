// Setzt eine Figur an ihren Platz: Schatten, Ringe, gemaltes Bild, Name und Lebensbalken.
import { zustand } from '../spiel/zustand.js';
import { istVerborgen } from '../spiel/verhalten/verzeichnis.js';
import { wasserBei } from '../spiel/umwelt/gezeiten.js';
import { ISO_B, iso, oval } from '../kern/leinwand.js';
import { rund } from './effekte.js';
import { sicht } from './sicht.js';
import { zugVon } from '../spiel/elite.js';
import { figurVon } from './figuren/verzeichnis.js';
import { haltung } from './figuren/haltung.js';
import { zeichneGemalt } from './figuren/gemalt.js';

const schatten = rund([
  [0, 'rgba(0,0,0,.8)'],
  [0.5, 'rgba(0,0,0,.5)'],
  [1, 'rgba(0,0,0,0)'],
]);
export const FELD = ISO_B * Math.SQRT1_2; // Radius eines Feldes auf dem Bildschirm

const GROSS = ['boss', 'herz']; // Endgegner bekommen einen breiten Lebensbalken

const BLITZ = 0.075; // Sekunden
const toenung = (o) =>
  o.ruck?.t < BLITZ
    ? 'blitz'
    : o.hit > 0
      ? 'treffer'
      : o.cold > 0
        ? 'kalt'
        : o.gift
          ? 'gift'
          : o.fluch > 0
            ? 'fluch'
            : '';

export function zeichneRing(g, x, y, farbe, r, breite = 1.8) {
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.beginPath();
  g.ellipse(x, y, r, r / 2, 0, 0, 7);
  g.stroke();
}

function zeichneRinge(g, o, istHeld, x, y, r) {
  if (zustand.ziel === o) zeichneRing(g, x, y, '#a3231a', r);
  if (o.fest > 0) zeichneRing(g, x, y, '#d8b45a', r + 5);
  if (istHeld) Object.values(zustand.segen).forEach((s, nr) => zeichneRing(g, x, y, s.farbe, r + 3 + nr * 4));
  if (istHeld && o.langsam > 0) zeichneRing(g, x, y, '#7d9a86', r - 4, 3);
}

// Schein am Boden, an dem ein Elite-Gegner schon von weitem zu erkennen ist
function zeichneAura(g, x, y, r, t, farbe) {
  g.globalAlpha = 0.45 + Math.sin(t * 3) * 0.2;
  zeichneRing(g, x, y, farbe, r + 6, 2.5);
  g.globalAlpha *= 0.35;
  oval(g, x, y, r + 6, (r + 6) / 2, farbe);
  g.globalAlpha = 1;
}

// Warnung vor einem Flächenangriff: der Kreis füllt sich, bis er losbricht
function zeichneAnsage(g, o, x, y) {
  const r = o.weite * FELD;
  oval(g, x, y, r, r / 2, 'rgba(60,170,150,.14)');
  const voll = Math.max(0, 1 - o.ansage);
  oval(g, x, y, r * voll, (r / 2) * voll, 'rgba(110,230,205,.3)');
  zeichneRing(g, x, y, '#9fe8d6', r, 2.5);
}

// Druckwelle des Herzens: ein Ring, der über den Boden läuft
function zeichneWelle(g, o, x, y) {
  const r = o.welle * FELD;
  zeichneRing(g, x, y, 'rgba(255,90,40,.9)', r, 7);
  zeichneRing(g, x, y, 'rgba(255,200,150,.7)', Math.max(1, r - 12), 3);
}

function zeichneLeben(g, o, figur, x, y) {
  const b = GROSS.includes(figur.verhalten) ? 150 : o.elite ? 92 : 42;
  const oben = y - figur.hoehe - 12;
  if (zustand.ziel === o || b > 42) {
    g.textAlign = 'center';
    g.font = 'bold 14px Palatino,Georgia';
    g.fillStyle = zugVon(o)?.farbe || '#e4d3a8';
    g.fillText(figur.name, x, oben - (o.elite ? 20 : 6));
    if (o.elite) {
      g.font = '12px Palatino,Georgia';
      g.fillText(zugVon(o).name, x, oben - 6);
    }
  }
  if (o.hp >= o.max) return;
  g.fillStyle = '#000c';
  g.fillRect(x - b / 2, oben, b, 6);
  g.fillStyle = o.diener ? '#4f8a3a' : '#8e160f';
  g.fillRect(x - b / 2 + 1, oben + 1, ((b - 2) * o.hp) / o.max, 4);
}

export function zeichneFigur(g, o, art, t) {
  const figur = figurVon(art, o.elite, o.diener && o);
  if (istVerborgen(o, figur)) return zeichneBlasen(g, o, t);
  const [x, y] = iso(o.x, o.y);
  const istHeld = art === 'held' && !o.diener;
  const r = Math.max(20, figur.hoehe * 0.24);
  const lage = haltung(o, istHeld, figur, t);
  if (o.welle != null) zeichneWelle(g, o, x, y);
  if (o.ansage > 0) zeichneAnsage(g, o, x, y);
  g.drawImage(schatten, x - r * 1.5, y - r * 0.7, r * 3, r * 1.4);
  if (o.elite) zeichneAura(g, x, y, r, t, zugVon(o).farbe);
  if (istHeld && zustand.aura) zeichneAura(g, x, y, r + 16, t, '#e0b050');
  zeichneRinge(g, o, istHeld, x, y, r);
  const tauche = figur.gang === 'schweben' ? 0 : wasserBei(zustand.umwelt.gezeiten, o.x, o.y) * 16;
  const bild = { ...lage, toenung: toenung(o), ton: figur.ton || '', tauche };
  zeichneGemalt(g, figur.bild, figur.hoehe, bild, x + lage.vor[0], y + lage.vor[1]);
  if (tauche > 3) zeichneRing(g, x, y + 2, 'rgba(190,225,215,.5)', r * (0.7 + ((t * 0.6 + o.x) % 1) * 0.5), 1.2);
  if (!istHeld && sicht.zeigt(x, y)) zeichneLeben(g, o, figur, x, y);
}

// Ein verborgener Lauerer verrät sich nur durch Blasen im Schlamm
function zeichneBlasen(g, o, t) {
  const [x, y] = iso(o.x, o.y);
  oval(g, x, y, 24, 11, 'rgba(12,16,12,.55)');
  for (let k = 0; k < 3; k++) {
    const p = (t * 0.6 + k / 3) % 1;
    g.globalAlpha = 1 - p;
    zeichneRing(g, x - 10 + k * 10, y + (k % 2) * 4 - 2, '#8fa08a', 1 + p * 6, 1);
  }
  g.globalAlpha = 1;
}
