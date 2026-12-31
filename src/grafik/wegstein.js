// Wegstein: runde Platte mit Runen im Boden, vier Stümpfe am Rand. Wach glimmen die Runen und auf den Stümpfen brennt kaltes Licht.
import { backe, iso } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { karte } from '../spiel/karte.js';
import { istWach } from '../spiel/wegstein.js';
import { glanz, zeichneFlamme } from './effekte.js';

const R = 66; // Bildpunkte bis zum Rand, in der Höhe halb so viel
const FARBE = '110,190,255';
const RUNEN = 12;
const STUEMPFE = [0.25, 0.75, 1.25, 1.75].map((w) => [
  Math.cos(w * Math.PI) * R * 0.98,
  Math.sin(w * Math.PI) * R * 0.49,
]);
let platte = null;
let runen = null;

// Eine Rune aus drei Strichen, um den Mittelpunkt gedreht und mit der Platte flachgedrückt
function rune(g, k) {
  g.save();
  g.rotate((k / RUNEN) * 2 * Math.PI);
  g.translate(R * 0.74, 0);
  g.beginPath();
  g.moveTo(-6, -5);
  g.lineTo(6, -5 + rnd(k, 1) * 6);
  g.moveTo(-6 + rnd(k, 2) * 8, -7);
  g.lineTo(-3 + rnd(k, 3) * 8, 7);
  g.moveTo(-5, 6);
  g.lineTo(5, 6 - rnd(k, 4) * 9);
  g.stroke();
  g.restore();
}

function malePlatte(g) {
  const kreis = (r, farbe) => {
    g.fillStyle = farbe;
    g.beginPath();
    g.arc(0, 0, r, 0, 7);
    g.fill();
  };
  g.translate(R + 6, R / 2 + 8);
  g.scale(1, 0.5);
  g.save();
  g.translate(0, 12);
  kreis(R + 1, '#0b0a0c'); // Dicke der Platte
  g.restore();
  kreis(R, '#4d4a4c');
  kreis(R * 0.95, '#39363a');
  for (let k = 0; k < 160; k++) {
    const [a, r] = [rnd(k, 5) * 6.28, Math.sqrt(rnd(k, 6)) * R * 0.94];
    g.fillStyle = rnd(k, 7) > 0.5 ? 'rgba(160,150,140,.10)' : 'rgba(0,0,0,.22)';
    g.beginPath();
    g.arc(Math.cos(a) * r, Math.sin(a) * r, 2 + rnd(k, 8) * 7, 0, 7);
    g.fill();
  }
  g.strokeStyle = '#19171a';
  g.lineWidth = 3;
  for (const r of [0.9, 0.58, 0.3]) {
    g.beginPath();
    g.arc(0, 0, R * r, 0, 7);
    g.stroke();
  }
  g.beginPath();
  g.moveTo(-R * 0.2, -R * 0.93); // ein alter Sprung
  g.lineTo(-R * 0.05, -R * 0.4);
  g.lineTo(-R * 0.22, -R * 0.1);
  g.lineWidth = 2;
  g.stroke();
}

function maleRunen(g, farbe) {
  g.translate(R + 6, R / 2 + 8);
  g.scale(1, 0.5);
  g.strokeStyle = farbe;
  g.lineWidth = 2.6;
  g.lineCap = 'round';
  for (let k = 0; k < RUNEN; k++) rune(g, k);
  g.beginPath();
  for (let k = 0; k <= 5; k++) {
    const w = (k * 4 * Math.PI) / 5 - 0.3;
    g.lineTo(Math.cos(w) * R * 0.44, Math.sin(w) * R * 0.44);
  }
  g.stroke();
}

function backeBilder() {
  const [w, h] = [2 * R + 12, R + 22];
  platte = backe(w, h, (g) => (malePlatte(g), g.setTransform(1.5, 0, 0, 1.5, 0, 0), maleRunen(g, '#1c1a1e')));
  runen = backe(w, h, (g) => maleRunen(g, `rgb(${FARBE})`));
}

// Die Platte liegt am Boden, unter allen Figuren
export function zeichneWegstein(g, t) {
  if (!karte.wegstein) return;
  if (!platte) backeBilder();
  const [x, y] = iso(...karte.wegstein);
  const lage = [x - R - 6, y - R / 2 - 8, 2 * R + 12, R + 22];
  g.drawImage(platte, ...lage);
  if (!istWach(karte.id)) return;
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.75 + Math.sin(t * 2.2) * 0.25;
  g.drawImage(runen, ...lage);
  g.globalAlpha = 0.28 + Math.sin(t * 2.2) * 0.08;
  g.drawImage(glanz(FARBE), x - R * 1.3, y - R * 0.65, R * 2.6, R * 1.3);
  g.restore();
}

// Stümpfe stehen auf dem Boden und verdecken, wer dahinter steht: [Tiefe, zeichnen]
export function wegsteinStuempfe(g, t) {
  if (!karte.wegstein) return [];
  const [x, y] = iso(...karte.wegstein);
  const wach = istWach(karte.id);
  return STUEMPFE.map(([dx, dy], k) => [
    karte.wegstein[0] + karte.wegstein[1] + dy / 22,
    () => {
      const [px, py] = [x + dx, y + dy];
      const hoch = 20 + (k % 3) * 5;
      g.fillStyle = '#0008';
      g.beginPath();
      g.ellipse(px, py + 2, 13, 6, 0, 0, 7);
      g.fill();
      const v = g.createLinearGradient(px - 9, 0, px + 9, 0);
      v.addColorStop(0, '#6a6668');
      v.addColorStop(0.5, '#454245');
      v.addColorStop(1, '#1d1b1e');
      g.fillStyle = v;
      g.beginPath();
      g.moveTo(px - 9, py + 2);
      g.lineTo(px - 7, py - hoch);
      g.lineTo(px + 2, py - hoch - 4 + (k % 2) * 3);
      g.lineTo(px + 7, py - hoch + 1);
      g.lineTo(px + 9, py + 2);
      g.quadraticCurveTo(px, py + 7, px - 9, py + 2);
      g.fill();
      if (wach) zeichneFlamme(g, px, py - hoch - 1, t, { gross: 0.62, farbe: FARBE, same: k });
    },
  ]);
}

export const wegsteinLicht = () =>
  karte.wegstein && istWach(karte.id)
    ? [{ x: karte.wegstein[0], y: karte.wegstein[1], r: 190, hoch: 20, farbe: FARBE }]
    : [];
