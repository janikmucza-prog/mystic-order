// Übergang von einem Ort zum anderen: Der Held löst sich im Licht auf, der Ort wechselt, er tritt wieder heraus.
// Solange steht die Welt still, damit niemand auf ihn einschlägt.
import { zustand } from './zustand.js';
import { betrete } from './level.js';
import { melde } from '../kern/ereignisse.js';

export const HIN = 0.75; // Sekunden bis zum Wechsel
export const AN = 0.65; // Sekunden, bis er wieder dasteht

// reise: { art 'portal' oder 'stein', nach, an, ort: wohin es ihn zieht, schliesst: das Tor geht danach zu }
export function beginneUebergang(reise) {
  if (zustand.uebergang) return;
  Object.assign(zustand, { uebergang: { ...reise, t: 0, da: false }, pfad: [], ziel: null, besuch: null, bann: null });
  melde('uebergang', reise.art);
}

// Gibt zurück, ob die Welt noch stillsteht
export function rechneUebergang(dt) {
  const u = zustand.uebergang;
  if (!u) return false;
  u.t += dt;
  if (!u.da && u.t >= HIN) {
    u.da = true;
    if (u.schliesst) zustand.portal = null;
    betrete(u.nach, u.an);
  }
  if (u.t >= HIN + AN) zustand.uebergang = null;
  return true;
}

// Wie sehr sich der Held gerade aufgelöst hat, 0 bis 1
export function aufgeloest() {
  const u = zustand.uebergang;
  if (!u) return 0;
  return u.t < HIN ? (u.t / HIN) ** 2 : Math.max(0, 1 - (u.t - HIN) / AN) ** 2;
}
