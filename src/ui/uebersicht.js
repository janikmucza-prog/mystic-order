// Übersichtskarte: durchscheinende Linien über dem Spielbild, die sich beim Laufen aufdecken. Der Held steht in der Mitte.
import { zustand } from '../spiel/zustand.js';
import { karte } from '../spiel/karte.js';
import { gesehen, nummer } from '../spiel/erkundung.js';
import { offeneAusgaenge } from '../spiel/level.js';
import { steinHier, istWach } from '../spiel/wegstein.js';
import { leichenHier } from '../spiel/tod.js';
import { LEVEL } from '../daten/level/verzeichnis.js';
import { backe } from '../kern/leinwand.js';

const knopf = document.getElementById('karte');
const flaeche = document.getElementById('uebersicht');
const g = flaeche.getContext('2d');
const B = 22; // Breite eines Feldes auf der Karte in Bildpunkten
const FEIN = 2;
// Je Kante: Nachbarfeld, Anfang und Ende der Linie in Feldern
const KANTEN = [
  [-1, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 1],
  [0, -1, 0, 0, 1, 0],
  [0, 1, 0, 1, 1, 1],
];
let an = false;
let gemalt = { id: null, zahl: -1, bild: null };

const punkt = (x, y) => [((x - y) * B) / 2, ((x + y) * B) / 4];

// Nur neu gemalt, wenn etwas dazukam
function grundriss() {
  const bekannt = gesehen();
  if (gemalt.id === karte.id && gemalt.zahl === bekannt.size) return gemalt.bild;
  const n = karte.groesse;
  const zeichneLinien = (s) => {
    s.translate((n * B) / 2 + 2, 2);
    const felder = [...bekannt].map((k) => [k % n, Math.floor(k / n)]);
    s.fillStyle = 'rgba(150,130,90,.16)';
    s.beginPath();
    for (const [i, j] of felder) {
      s.moveTo(...punkt(i, j));
      s.lineTo(...punkt(i + 1, j));
      s.lineTo(...punkt(i + 1, j + 1));
      s.lineTo(...punkt(i, j + 1));
    }
    s.fill();
    s.lineCap = 'round';
    for (const [breite, farbe] of [
      [4, 'rgba(0,0,0,.55)'],
      [1.8, 'rgba(226,202,146,.85)'],
    ]) {
      s.lineWidth = breite;
      s.strokeStyle = farbe;
      s.beginPath();
      for (const [i, j] of felder)
        for (const [a, b, x0, y0, x1, y1] of KANTEN) {
          if (karte.felder[j + b]?.[i + a]) continue;
          s.moveTo(...punkt(i + x0, j + y0));
          s.lineTo(...punkt(i + x1, j + y1));
        }
      s.stroke();
    }
  };
  if (gemalt.bild) gemalt.bild.width = 0;
  gemalt = { id: karte.id, zahl: bekannt.size, bild: backe(n * B + 4, (n * B) / 2 + 4, zeichneLinien, FEIN) };
  return gemalt.bild;
}

function zeichen(x, y, farbe, r) {
  const [px, py] = punkt(x, y);
  g.beginPath();
  g.moveTo(px, py - r);
  g.lineTo(px + r, py);
  g.lineTo(px, py + r);
  g.lineTo(px - r, py);
  g.closePath();
  g.fillStyle = farbe;
  g.strokeStyle = '#000b';
  g.lineWidth = 2;
  g.stroke();
  g.fill();
}

function schrift(x, y, text, farbe) {
  const [px, py] = punkt(x, y);
  g.lineWidth = 4;
  g.strokeStyle = '#000c';
  g.strokeText(text, px, py - 11);
  g.fillStyle = farbe;
  g.fillText(text, px, py - 11);
}

function zeichneOrte() {
  const bekannt = gesehen();
  for (const a of offeneAusgaenge()) {
    const [x, y] = a.ort;
    if (!a.portal && !bekannt.has(nummer(Math.floor(x), Math.floor(y)))) continue;
    zeichen(x, y, a.portal ? '#7fb4ff' : '#e6c46a', 6);
    schrift(x, y, LEVEL[a.nach].name, a.portal ? '#a9ccff' : '#e6c46a');
  }
  const s = steinHier();
  if (s && bekannt.has(nummer(Math.floor(s.x), Math.floor(s.y)))) {
    zeichen(s.x, s.y, istWach(karte.id) ? '#7fc4ff' : '#6b6a70', 7);
    schrift(s.x, s.y, 'Wegstein', istWach(karte.id) ? '#a9d8ff' : '#a3a1a6');
  }
  for (const l of leichenHier()) zeichen(l.x, l.y, '#d8483a', 6);
  zeichen(zustand.held.x, zustand.held.y, '#fff', 5);
}

function passeAn() {
  Object.assign(flaeche, { width: innerWidth * FEIN, height: innerHeight * FEIN });
}

export function aktualisiereUebersicht() {
  if (!an) return;
  if (flaeche.width !== innerWidth * FEIN || flaeche.height !== innerHeight * FEIN) passeAn();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, flaeche.width, flaeche.height);
  g.setTransform(FEIN, 0, 0, FEIN, 0, 0);
  const [x, y] = punkt(zustand.held.x, zustand.held.y);
  g.translate(innerWidth / 2 - x, (innerHeight - 80) / 2 - y);
  const n = karte.groesse;
  g.drawImage(grundriss(), (-n * B) / 2 - 2, -2, n * B + 4, (n * B) / 2 + 4);
  g.font = '600 13px Palatino,Georgia,serif';
  g.textAlign = 'center';
  zeichneOrte();
}

export function starteUebersicht() {
  knopf.onclick = () => {
    an = !an;
    flaeche.hidden = !an;
    knopf.setAttribute('aria-pressed', an);
  };
}
