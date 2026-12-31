// Übergang von einem Ort zum anderen. Tor und Wegstein: Der Held löst sich im Licht auf und tritt anderswo heraus.
// Höhlen und Grüfte ('gang'): Er geht hinein, kurz ist es schwarz, dann kommt er drüben aus der Öffnung.
// Solange steht die Welt still, damit niemand auf ihn einschlägt.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { betrete } from './level.js';
import { gegenstueck, punktAn, wieTief } from './eingang.js';
import { EINGAENGE } from '../daten/eingaenge.js';
import { melde } from '../kern/ereignisse.js';

export const HIN = 0.75; // Sekunden bis zum Wechsel
export const AN = 0.65; // Sekunden, bis er wieder dasteht
const HINEIN = 0.95; // Felder, die er durch die Öffnung geht

const hier = () => [zustand.held.x, zustand.held.y];

// reise: { art 'portal', 'stein' oder 'gang', nach, an, ort: wohin es ihn zieht, schliesst: das Tor geht danach zu }
export function beginneUebergang(reise) {
  if (zustand.uebergang) return;
  const uebergang = { ...reise, t: 0, da: false };
  if (reise.art === 'gang') uebergang.gang = { durch: reise, von: hier(), bis: punktAn(reise, HINEIN) };
  Object.assign(zustand, { uebergang, pfad: [], ziel: null, besuch: null, bann: null });
  melde('uebergang', reise.art);
}

function wechsle(u) {
  const von = karte.id;
  u.da = true;
  if (u.schliesst) zustand.portal = null;
  betrete(u.nach, u.an);
  if (!u.gang) return;
  const durch = !u.an && gegenstueck(karte.ausgaenge, von);
  u.gang = durch ? { durch, von: punktAn(durch, HINEIN * 0.7), bis: hier() } : null;
}

// Gibt zurück, ob die Welt noch stillsteht
export function rechneUebergang(dt) {
  const u = zustand.uebergang;
  if (!u) return false;
  u.t += dt;
  if (!u.da && u.t >= HIN) wechsle(u);
  if (u.gang) {
    const { von, bis } = u.gang;
    const s = Math.min(1, u.da ? (u.t - HIN) / AN : u.t / HIN);
    Object.assign(zustand.held, { x: von[0] + (bis[0] - von[0]) * s, y: von[1] + (bis[1] - von[1]) * s });
  }
  if (u.t >= HIN + AN) zustand.uebergang = null;
  return true;
}

// Wie sehr sich der Held gerade aufgelöst hat, 0 bis 1
export function aufgeloest() {
  const u = zustand.uebergang;
  if (!u || u.art === 'gang') return 0;
  return u.t < HIN ? (u.t / HIN) ** 2 : Math.max(0, 1 - (u.t - HIN) / AN) ** 2;
}

// Geht der Held gerade durch eine Öffnung: wie weit er schon verschwunden ist (0 bis 1) und um wie viel höher er steht
export function verschwunden() {
  const gang = zustand.uebergang?.gang;
  if (!gang) return null;
  const tief = Math.max(0, wieTief(gang.durch, ...hier()));
  return { weg: Math.min(1, tief / (HINEIN * 0.85)), hoch: tief * EINGAENGE[gang.durch.bild].steigt };
}
