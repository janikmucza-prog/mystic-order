// Platz in Beutel, Truhe und Auslage: Gegenstände belegen unterschiedlich große Kästen in einem Raster.
// feld ist die Größe aus GRUND, ort die linke obere Ecke [x, y].
export const BEUTEL = { b: 8, h: 7 };
export const TRUHE = { b: 8, h: 14 };
export const AUSLAGE = { b: 8, h: 20 }; // Ware eines Händlers

export const groesse = (it) => it.feld || [1, 1];

function belegt(liste) {
  const voll = new Set();
  for (const it of liste) {
    if (!it.ort) continue;
    const [b, h] = groesse(it);
    for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) voll.add(`${it.ort[0] + i},${it.ort[1] + j}`);
  }
  return voll;
}

function frei(voll, kasten, [b, h], x, y) {
  if (x < 0 || y < 0 || x + b > kasten.b || y + h > kasten.h) return false;
  for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) if (voll.has(`${x + i},${y + j}`)) return false;
  return true;
}

function suche(voll, kasten, it) {
  for (let y = 0; y < kasten.h; y++)
    for (let x = 0; x < kasten.b; x++) if (frei(voll, kasten, groesse(it), x, y)) return [x, y];
  return null;
}

// Gibt allem ohne Ort einen. Zurück kommt, was nicht hineinpasst
export function richteEin(liste, kasten) {
  return liste.filter((it) => !it.ort && !(it.ort = suche(belegt(liste), kasten, it) || undefined));
}

export function platzFrei(liste, kasten, it) {
  richteEin(liste, kasten);
  return suche(belegt(liste), kasten, it);
}

// Legt etwas hinein, wenn Platz ist
export function verstaue(liste, kasten, it) {
  const ort = platzFrei(liste, kasten, it);
  if (!ort) return false;
  it.ort = ort;
  liste.push(it);
  return true;
}

export function nimmAus(liste, it) {
  const i = liste.indexOf(it);
  if (i < 0) return false;
  liste.splice(i, 1);
  delete it.ort;
  return true;
}

// Schiebt etwas an eine bestimmte Stelle, wenn sie frei ist
export function ruecke(liste, kasten, it, x, y) {
  const voll = belegt(liste.filter((o) => o !== it));
  if (!frei(voll, kasten, groesse(it), x, y)) return false;
  it.ort = [x, y];
  return true;
}

// Räumt auf: Großes zuerst, Gleiches nebeneinander. Geht es nicht auf, bleibt alles, wie es war
export function ordne(liste, kasten) {
  const vorher = liste.map((it) => it.ort);
  const wert = (it) => groesse(it)[1] * 10 + groesse(it)[0];
  const sortiert = [...liste].sort((a, b) => wert(b) - wert(a) || a.art.localeCompare(b.art) || b.q - a.q);
  for (const it of sortiert) delete it.ort;
  if (richteEin(sortiert, kasten).length) liste.forEach((it, k) => (it.ort = vorher[k]));
}
