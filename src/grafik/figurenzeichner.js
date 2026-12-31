// Setzt eine Figur an ihren Platz: Schatten, Ringe, gemaltes Bild, Name und Lebensbalken.
import { zustand } from '../spiel/zustand.js';
import { istVerborgen } from '../spiel/verhalten/verzeichnis.js';
import { WELLE } from '../spiel/verhalten/boss.js';
import { ISO_B, iso, oval } from '../kern/leinwand.js';
import { rund } from './effekte.js';
import { figurVon } from './figuren/verzeichnis.js';
import { haltung } from './figuren/haltung.js';
import { zeichneGemalt } from './figuren/gemalt.js';

const schatten = rund([
  [0, 'rgba(0,0,0,.8)'],
  [0.5, 'rgba(0,0,0,.5)'],
  [1, 'rgba(0,0,0,0)'],
]);
const FELD = ISO_B * Math.SQRT1_2; // Radius eines Feldes auf dem Bildschirm

const toenung = (o) => (o.hit > 0 ? 'treffer' : o.cold > 0 ? 'kalt' : o.gift ? 'gift' : o.fluch > 0 ? 'fluch' : '');

function zeichneRing(g, x, y, farbe, r, breite = 1.8) {
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.beginPath();
  g.ellipse(x, y, r, r / 2, 0, 0, 7);
  g.stroke();
}

function zeichneRinge(g, o, istHeld, x, y, r) {
  if (zustand.ziel === o) zeichneRing(g, x, y, '#a3231a', r);
  if (o.fest > 0) zeichneRing(g, x, y, '#d8b45a', r + 5);
  if (istHeld && zustand.staerke > 0) zeichneRing(g, x, y, '#ff8a2a', r + 3);
  if (istHeld && zustand.schutz > 0) zeichneRing(g, x, y, '#b89a5a', r + 8);
  if (istHeld && o.langsam > 0) zeichneRing(g, x, y, '#7d9a86', r - 4, 3);
}

// Warnung vor der Flutwelle: der Kreis füllt sich, bis sie losbricht
function zeichneAnsage(g, o, x, y) {
  const r = WELLE * FELD;
  oval(g, x, y, r, r / 2, 'rgba(60,170,150,.14)');
  oval(g, x, y, r * (1 - o.ansage), (r / 2) * (1 - o.ansage), 'rgba(110,230,205,.3)');
  zeichneRing(g, x, y, '#9fe8d6', r, 2.5);
}

function zeichneLeben(g, o, figur, x, y) {
  const b = figur.verhalten === 'boss' ? 150 : 42;
  const oben = y - figur.hoehe - 12;
  if (zustand.ziel === o || b > 42) {
    g.textAlign = 'center';
    g.font = 'bold 14px Palatino,Georgia';
    g.fillStyle = '#e4d3a8';
    g.fillText(figur.name, x, oben - 6);
  }
  if (o.hp >= o.max) return;
  g.fillStyle = '#000c';
  g.fillRect(x - b / 2, oben, b, 6);
  g.fillStyle = '#8e160f';
  g.fillRect(x - b / 2 + 1, oben + 1, ((b - 2) * o.hp) / o.max, 4);
}

export function zeichneFigur(g, o, art, t) {
  const figur = figurVon(art);
  if (istVerborgen(o, figur)) return zeichneBlasen(g, o, t);
  const [x, y] = iso(o.x, o.y);
  const istHeld = art === 'held';
  const r = Math.max(20, figur.hoehe * 0.24);
  const lage = haltung(o, istHeld, figur, t);
  if (o.ansage > 0) zeichneAnsage(g, o, x, y);
  g.drawImage(schatten, x - r * 1.5, y - r * 0.7, r * 3, r * 1.4);
  zeichneRinge(g, o, istHeld, x, y, r);
  zeichneGemalt(g, figur.bild, figur.hoehe, { ...lage, toenung: toenung(o) }, x + lage.vor[0], y + lage.vor[1]);
  if (!istHeld) zeichneLeben(g, o, figur, x, y);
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
