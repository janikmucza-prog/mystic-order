// Gegenstände erzeugen und auswürfeln. Güte q: 0 normal, 1 magisch, 2 selten, 3 einzigartig. grad: wie gefährlich der Fundort ist.
import { GRUND, ZUSAETZE, ATTRIBUTE } from '../daten/gegenstaende.js';
import { EINZIGARTIG } from '../daten/einzigartig.js';
import { ANFANG, ENDE } from '../daten/namen.js';
import { startwaffen } from './held.js';
import { wuerfle } from '../kern/mathe.js';

const JE_GRAD = 0.1; // um so viel wachsen Attribute, Leben und Verteidigung mit jedem Grad
const OHNE_PLATZ = 0.2; // Anteil der Tränke, Rollen und Saphire an der Beute
const EIGENE_WAFFE = 0.5; // so oft passt eine gefundene Waffe zur gespielten Klasse
// Chancen auf magisch, selten und einzigartig bei einem gewöhnlichen Fund
const CHANCE = [0.32, 0.055, 0.004];

const eines = (liste) => liste[wuerfle(0, liste.length - 1)];
export const faelltBei = (g, grad) => (g.ab || 1) <= grad && (g.bis || 99) >= grad;
const anzahlFuer = (q) => (q === 2 ? wuerfle(3, 4) : q === 1 ? wuerfle(1, 2) : 0);

// Gibt den Namenszusatz der ersten Eigenschaft zurück
function wuerfleZusaetze(it, anzahl, grad) {
  const auswahl = ZUSAETZE.filter(([, , , , plaetze]) => !plaetze || plaetze.split(' ').includes(it.slot));
  let zusatz = '';
  for (let k = 0; k < anzahl; k++) {
    const [wert, name, von, bis] = auswahl.splice(wuerfle(0, auswahl.length - 1), 1)[0];
    it.bonus[wert] = Math.round(wuerfle(von, bis) * (ATTRIBUTE[wert] ? 1 + (grad - 1) * JE_GRAD : 1));
    zusatz ||= name;
  }
  return zusatz;
}

export function erzeuge(art, q = 0, grad = 1) {
  const grund = GRUND[art];
  const it = { ...grund, art, bonus: {}, q: grund.slot ? Math.max(q, grund.min || 0) : 0 };
  if (!it.q) return it;
  const zusatz = wuerfleZusaetze(it, anzahlFuer(it.q), grad);
  it.n = it.q > 1 ? eines(ANFANG) + eines(ENDE[it.slot]) : `${grund.n} ${zusatz}`;
  return it;
}

export function erzeugeEinzigartig(id) {
  const { art, n, bonus } = EINZIGARTIG[id];
  const gewuerfelt = Object.fromEntries(Object.entries(bonus).map(([k, spanne]) => [k, wuerfle(...spanne)]));
  return { ...GRUND[art], art, q: 3, einzig: id, n, bonus: gewuerfelt };
}

// Waffen passen öfter zur Klasse, damit nicht fünf von sechs Funden für andere sind
function waehleArt(grad) {
  const arten = Object.keys(GRUND).filter((a) => GRUND[a].slot && faelltBei(GRUND[a], grad));
  const slot = eines([...new Set(arten.map((a) => GRUND[a].slot))]);
  const moeglich = arten.filter((a) => GRUND[a].slot === slot);
  const eigene = GRUND[startwaffen().weapon]?.icon;
  const passend = moeglich.filter((a) => GRUND[a].icon === eigene);
  return eines(passend.length && Math.random() < EIGENE_WAFFE ? passend : moeglich);
}

function waehleEinzigartig(grad) {
  const alle = Object.keys(EINZIGARTIG);
  const da = alle.filter((id) => (EINZIGARTIG[id].ab || GRUND[EINZIGARTIG[id].art].ab || 1) <= grad);
  const eigene = GRUND[startwaffen().weapon]?.icon;
  // Fremde Waffen nur jedes zweite Mal
  const fremd = (id) => GRUND[EINZIGARTIG[id].art].slot === 'weapon' && GRUND[EINZIGARTIG[id].art].icon !== eigene;
  return eines(da.filter((id) => !fremd(id) || Math.random() < 0.5));
}

// Ein Ausrüstungsstück mit fester Güte
export const besonderer = (q, grad = 1) =>
  q > 2 ? erzeugeEinzigartig(waehleEinzigartig(grad)) : erzeuge(waehleArt(grad), q, grad);

// glueck vervielfacht die Chancen auf alles Besondere
export function wuerfleGuete(glueck = 1) {
  const r = Math.random();
  const [magisch, selten, einzig] = CHANCE.map((c) => c * glueck);
  return r < einzig ? 3 : r < einzig + selten ? 2 : r < einzig + selten + magisch ? 1 : 0;
}

export function zufallsGegenstand(glueck = 1, grad = 1) {
  const q = wuerfleGuete(glueck);
  if (!q && Math.random() < OHNE_PLATZ * 1.6) return erzeuge(eines(Object.keys(GRUND).filter((a) => !GRUND[a].slot)));
  return besonderer(q, grad);
}
