// Legt das gemalte Bild von Rüstung, Handschuhen oder Stiefeln als dünne Hülle um den Körper. Sie bewegt sich mit der Haut.
import { umriss } from './bildpunkte.js';
import { laenge, minus, normalen as weiche, ohne, punkt, richtung } from './rechnen.js';
import { knochenNr } from './koerper.js';

const [BREIT, HOCH] = [96, 128]; // Größe des aufgerollten Bildes
const BAENDER = 24; // in so vielen Höhen wird gemessen, wie breit der Körper ist

// Zieht jede Zeile des Gemalten auf die volle Breite, so bleibt an den Seiten kein Streifen Haut frei.
// haelfte: nur das linke Stück eines Paares
export function rolleAuf({ punkte }, { stahl = 0 }, haelfte) {
  const { data, width } = punkte;
  const da = (x, y) => data[(y * width + x) * 4 + 3] > 120 && (!haelfte || x < width / 2 - 2);
  const k = umriss(punkte, da);
  const aus = new ImageData(BREIT, HOCH);
  let spanne = [k.l, k.r];
  for (let y = 0; y < HOCH; y++) {
    const zeile = Math.round(k.o + ((y + 0.5) / HOCH) * (k.u - k.o));
    const gemalt = [];
    for (let x = k.l; x <= k.r; x++) if (da(x, zeile)) gemalt.push(x);
    if (gemalt.length > 6) spanne = [gemalt[0] + 1, gemalt[gemalt.length - 1] - 1];
    for (let x = 0; x < BREIT; x++) {
      // Beide Seiten gemittelt: Der Maler ließ das Licht von einer Seite kommen, am Körper fällt es aus jeder Richtung
      const q = x / (BREIT - 1);
      const [a, b] = [q, 1 - q].map((w) => (zeile * width + Math.round(spanne[0] + w * (spanne[1] - spanne[0]))) * 4);
      const farbe = [0, 1, 2].map((s) => (data[a + s] + data[b + s]) / 2);
      const grau = (farbe[0] + farbe[1] + farbe[2]) / 3;
      for (let s = 0; s < 3; s++) aus.data[(y * BREIT + x) * 4 + s] = farbe[s] * (1 - stahl) + grau * stahl;
      aus.data[(y * BREIT + x) * 4 + 3] = 255;
    }
  }
  return aus;
}

// Anteil einer Gruppe von Knochen an jedem Punkt der Haut
function anteil({ haut }, nummern) {
  const aus = new Float32Array(haut.orte.length / 3);
  for (let i = 0; i < haut.knochen.length; i++)
    if (nummern.includes(haut.knochen[i])) aus[i >> 2] += haut.anteile[i] / 255;
  return aus;
}

// Eine Zone: welche Knochen, wo sie beginnt und endet und welcher Teil des Bildes darauf liegt
function miss(koerper, { knochen, von, bis, quer, weit = 9 }) {
  const { orte } = koerper.haut;
  const teil = anteil(
    koerper,
    knochen.map((n) => knochenNr(koerper, n)),
  );
  const achse = minus(bis, von);
  const lang = punkt(achse, achse);
  const s = ohne(quer, richtung(achse));
  const [v, q] = [new Float32Array(teil.length), new Float32Array(teil.length)];
  const [links, rechts] = [new Float32Array(BAENDER).fill(9), new Float32Array(BAENDER).fill(-9)];
  for (let i = 0; i < teil.length; i++) {
    const p = minus(orte.subarray(i * 3, i * 3 + 3), von);
    v[i] = punkt(p, achse) / lang;
    q[i] = punkt(p, s);
    if (
      laenge(
        minus(
          p,
          [0, 1, 2].map((k) => achse[k] * v[i]),
        ),
      ) >
      weit * koerper.hoehe
    )
      teil[i] = 0;
    if (teil[i] < 0.5 || v[i] < 0 || v[i] > 1) continue;
    const b = Math.min(BAENDER - 1, Math.floor(v[i] * BAENDER));
    links[b] = Math.min(links[b], q[i]);
    rechts[b] = Math.max(rechts[b], q[i]);
  }
  const u = (i) => {
    const b = Math.max(0, Math.min(BAENDER - 1, Math.floor(v[i] * BAENDER)));
    return rechts[b] > links[b] ? Math.max(0, Math.min(1, (q[i] - links[b]) / (rechts[b] - links[b]))) : 0.5;
  };
  return { teil, v, u };
}

// Zieht jeden Punkt zur Mitte seiner Nachbarn, das nimmt Falten und Zipfel heraus
function glaette(orte, netz, runden) {
  const zahl = new Uint16Array(orte.length / 3);
  for (const i of netz) zahl[i] += 2;
  for (let n = 0; n < runden; n++) {
    const summe = new Float32Array(orte.length);
    for (let k = 0; k < netz.length; k += 3)
      for (let s = 0; s < 3; s++) {
        const [a, b, c] = [netz[k] * 3 + s, netz[k + 1] * 3 + s, netz[k + 2] * 3 + s];
        summe[a] += orte[b] + orte[c];
        summe[b] += orte[a] + orte[c];
        summe[c] += orte[a] + orte[b];
      }
    for (let i = 0; i < orte.length; i++) if (zahl[(i / 3) | 0]) orte[i] = summe[i] / zahl[(i / 3) | 0];
  }
}

// zonen: [{ knochen, von, bis, quer, weit (Abstand von der Achse), bild: [u von, u bis, v von, v bis] }]
// Gibt auch zurück, welche Punkte der Haut darunter verschwinden
export function huelle(koerper, zonen, { dick, glatt = 0, hell = 1 }) {
  const { orte, knochen, anteile, flaechen } = koerper.haut;
  const gemessen = zonen.map((z) => ({ ...miss(koerper, z), bild: z.bild }));
  const neu = new Int32Array(orte.length / 3).fill(-1);
  const aus = { orte: [], uv: [], knochen: [], anteile: [] };
  const auftrag = []; // so weit rückt jeder Punkt nach außen, am Saum weniger
  const verdeckt = new Uint8Array(orte.length / 3);
  const imGepaeck = (i) =>
    koerper.gepaeck.some((raum) => raum.every(([a, b], s) => orte[i * 3 + s] > a && orte[i * 3 + s] < b));
  const nimm = (i) => {
    const z = gemessen.reduce((a, b) => (b.teil[i] > a.teil[i] ? b : a));
    const v = z.v[i];
    if (z.teil[i] < 0.3 || v < 0 || v > 1 || imGepaeck(i)) return -2;
    const saum = Math.min(v, 1 - v) / 0.06;
    if (saum > 0.6) verdeckt[i] = 1;
    auftrag.push(dick * koerper.hoehe * Math.min(1, saum + 0.35));
    aus.orte.push(...orte.subarray(i * 3, i * 3 + 3));
    const [u0, u1, v0, v1] = z.bild;
    aus.uv.push(u0 + (u1 - u0) * z.u(i), v0 + (v1 - v0) * v);
    aus.knochen.push(...knochen.subarray(i * 4, i * 4 + 4));
    aus.anteile.push(...anteile.subarray(i * 4, i * 4 + 4));
    return aus.orte.length / 3 - 1;
  };
  const netz = [];
  for (let k = 0; k < flaechen.length; k += 3) {
    const e = [flaechen[k], flaechen[k + 1], flaechen[k + 2]];
    for (const i of e) if (neu[i] === -1) neu[i] = nimm(i);
    if (e.every((i) => neu[i] >= 0)) netz.push(...e.map((i) => neu[i]));
  }
  const neue = new Float32Array(aus.orte);
  glaette(neue, netz, glatt);
  const normalen = weiche(neue, netz);
  for (let i = 0; i < neue.length; i++) neue[i] += normalen[i] * auftrag[(i / 3) | 0];
  return {
    orte: neue,
    normalen,
    hell,
    verdeckt,
    uv: new Float32Array(aus.uv),
    knochen: new Uint8Array(aus.knochen),
    anteile: new Uint8Array(aus.anteile),
    flaechen: new Uint16Array(netz),
  };
}
