// Gegenstände erzeugen und auswürfeln.
import { GRUND, ZUSAETZE } from '../daten/gegenstaende.js';
import { wuerfle } from '../kern/mathe.js';

export function erzeuge(art, q = 0) {
  const grund = GRUND[art];
  const it = { ...grund, art, bonus: {}, q };
  if (grund.dmg) it.dmg = [...grund.dmg];
  const anzahl = grund.slot ? Math.max(grund.min || 0, q) : 0;
  const auswahl = [...ZUSAETZE];
  let zusatz = '';
  for (let k = 0; k < anzahl; k++) {
    const [wert, , name, von, bis] = auswahl.splice(wuerfle(0, auswahl.length - 1), 1)[0];
    it.bonus[wert] = wuerfle(von, bis);
    if (!k) zusatz = ' ' + name;
  }
  if (grund.min && !q) it.q = 1;
  it.n = grund.n + (it.q ? zusatz : '');
  return it;
}

export function zufallsGegenstand(mitBonus) {
  const r = Math.random() + (mitBonus ? 0.2 : 0);
  const q = r > 0.93 ? 2 : r > 0.6 ? 1 : 0;
  const arten = Object.keys(GRUND);
  const art = arten[wuerfle(0, arten.length - 1)];
  return erzeuge(art, GRUND[art].slot ? q : 0);
}

// Ein Ausrüstungsstück mit fester Güte: 1 magisch, 2 selten
export function besonderer(q) {
  const arten = Object.keys(GRUND).filter((a) => GRUND[a].slot);
  return erzeuge(arten[wuerfle(0, arten.length - 1)], q);
}
