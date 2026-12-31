// Regeln der Fähigkeitenbäume: Ränge, Voraussetzungen, Punkte und wie sich Fähigkeiten gegenseitig stärken.
import { zustand } from './zustand.js';
import { klasseVon } from './held.js';
import { karte } from './karte.js';
import { BAUMSTUFEN } from '../daten/klassen/verzeichnis.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { melde } from '../kern/ereignisse.js';

export const HOECHSTRANG = 20;
const JE_RANG = 0.14; // Schaden, den jeder weitere Rang dazugibt
const MANA_JE_RANG = 0.05;

export const baeume = () => klasseVon(zustand.klasse)?.baeume ?? [];
export const alleFaehigkeiten = () => baeume().flatMap((b) => b.faehigkeiten);
export const rang = (id) => zustand.rang[id] || 0;
export const gelernte = () => alleFaehigkeiten().filter((f) => rang(f.id));

// Ab welcher Stufe der erste Punkt möglich ist: je Reihe des Baums später
export function abStufe(id) {
  for (const b of baeume()) {
    const reihe = b.faehigkeiten.findIndex((f) => f.id === id);
    if (reihe >= 0) return BAUMSTUFEN[reihe];
  }
  return 1;
}

// Wie bei den Vorbildern verlangt jeder weitere Rang eine Stufe mehr
export const stufeFuer = (id, naechster) => abStufe(id) + naechster - 1;

// Was dem nächsten Punkt im Weg steht, leer, wenn nichts
export function hindernis(id) {
  const f = FAEHIGKEITEN[id];
  const fehlt = (f.braucht || []).filter((v) => !rang(v));
  if (rang(id) >= HOECHSTRANG) return 'Höchster Rang erreicht';
  if (fehlt.length) return `Braucht zuerst: ${fehlt.map((v) => FAEHIGKEITEN[v].name).join(', ')}`;
  const stufe = stufeFuer(id, rang(id) + 1);
  if (zustand.stufe < stufe) return `Ab Stufe ${stufe}`;
  return zustand.koennenpunkte ? '' : 'Kein Punkt frei';
}

export function lerne(id) {
  if (hindernis(id)) return false;
  zustand.rang[id] = rang(id) + 1;
  zustand.koennenpunkte--;
  const frei = zustand.belegung.indexOf(null);
  // Was man auslösen kann, legt sich beim ersten Punkt auf einen freien Platz der Leiste
  if (rang(id) === 1 && FAEHIGKEITEN[id].art !== 'passiv' && frei >= 0) zustand.belegung[frei] = id;
  melde('gelernt', id);
  melde('geaendert');
  return true;
}

// Um wie viel die Punkte in anderen Fähigkeiten diese hier stärken (Faktor). Nur echte Punkte zählen.
export const verstaerkung = (id) =>
  1 + Object.entries(FAEHIGKEITEN[id].hilfe || {}).reduce((s, [von, prozent]) => s + rang(von) * prozent, 0) / 100;

// Welche Fähigkeiten von dieser gestärkt werden: [[Fähigkeit, Prozent je Punkt]]
export const staerkt = (id) =>
  alleFaehigkeiten()
    .filter((f) => f.hilfe?.[id])
    .map((f) => [f, f.hilfe[id]]);

export const machtVon = (id, r = Math.max(1, rang(id))) => (1 + JE_RANG * (r - 1)) * verstaerkung(id);
export const manaVon = (f, r = Math.max(1, rang(f.id))) => Math.round(f.mana * (1 + MANA_JE_RANG * (r - 1)));

// Die Zahlen einer Fähigkeit auf einem Rang. Heilung wächst immer durch die Hilfe anderer, die Dauer nur,
// wenn die Fähigkeit weder Schaden noch Boni hat, die davon stärker würden
export function zahlenVon(f, r = Math.max(1, rang(f.id))) {
  const z = f.zahlen?.(r) || {};
  const mehr = verstaerkung(f.id);
  if (z.heilung) z.heilung = Math.min(100, Math.round(z.heilung * mehr));
  if (z.dauer && !f.macht && !f.segen) z.dauer *= mehr;
  return z;
}

export const startraenge = (k) => Object.fromEntries(k.baeume.map((b) => [b.faehigkeiten[0].id, 1]));
const vergeben = () => Object.values(zustand.rang).reduce((a, b) => a + b, 0) - baeume().length;

// Neu verteilen: in der Siedlung, gegen Gold
export const umlernpreis = () => zustand.stufe * 25;
export const kannUmlernen = () => karte.sicher && vergeben() > 0 && zustand.gold >= umlernpreis();
export function lerneUm() {
  if (!kannUmlernen()) return;
  zustand.gold -= umlernpreis();
  zustand.koennenpunkte += vergeben();
  const k = klasseVon(zustand.klasse);
  zustand.rang = startraenge(k);
  Object.assign(zustand, { aura: null, segen: {}, diener: [], belegung: grundbelegung(k) });
  melde('geaendert');
}

export const PLAETZE_LEISTE = 5;
export const grundbelegung = (k) => {
  const ids = k.baeume.map((b) => b.faehigkeiten[0].id);
  return Array.from({ length: PLAETZE_LEISTE }, (_, i) => ids[i] ?? null);
};
