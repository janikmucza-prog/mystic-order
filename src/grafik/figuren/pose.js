// Wie der Körper im Stand, im Lauf, im Schlag und nach einem Treffer steht. Ergebnis sind die Angaben für biegen.js, dazu
// vor (Bildpunkte, die sich die Figur in Blickrichtung schiebt) und ausgeholt (die Waffe ist erhoben).
import { TREFFPUNKT } from '../../spiel/schlag.js';

const begrenzt = (v) => Math.max(0, Math.min(1, v));
const weich = (v) => begrenzt(v) ** 2 * (3 - 2 * begrenzt(v));

// a: 0 bis 1 vom Beginn bis zum Treffer. Erst in die Knie, dann weit zurück, zuletzt schnellt der Oberkörper vor
function holeAus(a) {
  if (a < 0.2) {
    const e = weich(a / 0.2);
    return { neigt: -0.4 * e, hocke: 0.05 * e, dreht: -0.5 * e, vor: -2 * e };
  }
  if (a < 0.84) {
    const e = weich((a - 0.2) / 0.38);
    return { ausgeholt: true, neigt: -0.4 - 0.7 * e, hocke: 0.05 - 0.02 * e, dreht: -0.5 - 0.5 * e, vor: -2 - 4 * e };
  }
  const e = ((a - 0.84) / 0.16) ** 2;
  return { ausgeholt: true, neigt: -1.1 + 1.8 * e, hocke: 0.03 + 0.04 * e, dreht: -1 + 1.7 * e, vor: -6 + 14 * e };
}

// b: 0 bis 1 vom Treffer bis zum Ende. Der Körper liegt im Hieb, dann richtet er sich auf
function schwingeNach(b) {
  const e = 1 - weich((b - 0.25) / 0.75);
  return { neigt: 1.2 * e, hocke: 0.085 * e, dreht: 0.9 * e, vor: 13 * e };
}

// Schießen und werfen: ruhig anlegen, danach der Rückstoß
function schiesse(q) {
  if (q < TREFFPUNKT) {
    const e = weich(q / TREFFPUNKT / 0.5);
    return { ausgeholt: q > 0.1, neigt: -0.22 * e, hocke: 0.03 * e, dreht: -0.3 * e };
  }
  const b = (q - TREFFPUNKT) / (1 - TREFFPUNKT);
  const e = (1 - b) ** 2;
  return { ausgeholt: b < 0.6, neigt: -0.65 * e, hocke: 0.03 * e, dreht: 0.4 * e, vor: -7 * e };
}

function schlag(o) {
  if (!(o.atk > 0)) return null;
  if (!o.schlaegt) return { ausgeholt: true, neigt: 0.25 }; // besondere Taten ohne Ausholen
  const q = 1 - o.atk / o.schlaegt;
  if (o.fern) return schiesse(q);
  return q < TREFFPUNKT ? holeAus(q / TREFFPUNKT) : schwingeNach((q - TREFFPUNKT) / (1 - TREFFPUNKT));
}

// Verlauf des Rucks: schlägt sofort voll aus, hält kurz und federt über die Mitte hinaus zurück
function federe(t) {
  if (t < 0.11) return Math.min(1, t / 0.05);
  const u = (t - 0.11) / 0.3;
  return Math.exp(-u * 2.6) * Math.cos(u * 3.4);
}

function ruck({ ruck }) {
  if (!ruck) return null;
  const { t, weg, kraft } = ruck;
  const k = federe(t) * kraft * 1.5;
  const [quer, tief] = [weg[0] - weg[1], weg[0] + weg[1]];
  const l = Math.hypot(quer, tief) || 1;
  return { lehnen: [(quer / l) * k, (tief / l) * k], hocke: 0.07 * Math.abs(k), dreht: (quer < 0 ? -0.6 : 0.6) * k };
}

// Stand: der Brustkorb hebt sich beim Atmen, und alle paar Sekunden wandert das Gewicht auf das andere Bein
function ruhe(t) {
  const bein = Math.tanh(Math.sin(t * 0.85) * 2.6);
  const atem = Math.sin(t * 2.1);
  return {
    huefte: 0.028 * bein,
    lehnen: [-0.1 * bein, 0],
    hocke: 0.012 * (1 - bein * bein) + 0.004,
    schultern: 0.016 * atem,
    drehen: 0.35 * bein,
  };
}

const LEHNT = 0.32; // Neigung im Lauf, in die Richtung, in die es wirklich geht
const ANTRITT = 0.7; // dazu beim Loslaufen, beim Anhalten ebenso viel zurück

// vorn: Blickrichtung im Bild, richtung: Laufrichtung im Bild, je [zur Seite, in die Tiefe]
// lauf und ruht: Anteil Bewegung und Stand, antritt: über 0 beim Loslaufen, unter 0 beim Anhalten
export function pose(o, { vorn, richtung, lauf, antritt, ruht, t }) {
  const s = schlag(o);
  const r = ruck(o);
  const n = s?.neigt || 0;
  const still = ruhe(t);
  const ruhig = s ? 0 : ruht;
  const eilt = s || r ? 0 : LEHNT * lauf + ANTRITT * antritt;
  const achse = (k) => vorn[k] * n + (r?.lehnen[k] || 0) + (richtung?.[k] || 0) * eilt + still.lehnen[k] * ruhig;
  return {
    lehnen: [achse(0), achse(1)],
    hocke: (s?.hocke || 0) + (r?.hocke || 0) + still.hocke * ruhig + 0.05 * Math.abs(s ? 0 : antritt),
    huefte: still.huefte * ruhig,
    schultern: still.schultern * ruhig,
    drehen: (s?.dreht || 0) * Math.sign(vorn[0]) + (r?.dreht || 0) + still.drehen * ruhig,
    vor: s?.vor,
    ausgeholt: s?.ausgeholt,
  };
}
