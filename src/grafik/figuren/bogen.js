// Bilderbögen der Figuren: je Figur ein Bild mit allen Abläufen in allen Richtungen und eine Liste der Ausschnitte.
// Hält nur die Bögen bereit, die das Level braucht: den des Helden und die der anwesenden Gegner.
import { zustand } from '../../spiel/zustand.js';
import { bild, ladeBilder, setzeBild, vergiss } from '../bilder.js';
import { masse } from '../masse.js';
import { figurVon } from './verzeichnis.js';
import { RICHTUNGEN } from './richtung.js';

const gehalten = new Set();
export const bogenpfad = (name) => `figuren/${name}`;

const ablauf = (name, was) => masse.figuren[name]?.ablaeufe[was];
export const bilderzahl = (name, was) => ablauf(name, was)?.bilder ?? 0;
export const trefferbild = (name) => ablauf(name, 'schlag')?.trifft ?? 0; // in diesem Bild sitzt der Schlag
export const schrittweite = (name) => masse.figuren[name]?.weite || 1.2; // in Körperhöhen je Doppelschritt

// Der Ausschnitt eines Augenblicks: { b, sx, sy, sw, sh, fx, fy, hoehe }. fx, fy: Standpunkt im Ausschnitt,
// hoehe: Körperhöhe, alles in Bildpunkten des Bogens
export function ausschnitt(name, { was, nr, blick }) {
  const a = ablauf(name, was) || ablauf(name, 'steht');
  if (!a) return null;
  const b = bild(bogenpfad(name)) || hole(name);
  if (!b) return null;
  // Liegende gibt es nur in den vier schrägen Richtungen, Festgewachsene nur in einer
  const richtungen = a.felder.length / a.bilder;
  const zeile = Math.floor((blick * richtungen) / RICHTUNGEN);
  const [sx, sy, sw, sh, fx, fy] = a.felder[zeile * a.bilder + (nr % a.bilder)];
  return { b, sx, sy, sw, sh, fx, fy, hoehe: masse.figuren[name].hoehe };
}

function hole(name) {
  const p = bogenpfad(name);
  if (gehalten.has(p)) return null;
  gehalten.add(p);
  ladeBilder([p]);
  return null;
}

// Der Held malt seinen Bogen selbst, siehe helden/heldenbogen.js. Bis dahin wird keiner geladen
export const reserviere = (name) => gehalten.add(bogenpfad(name));
export function uebernimm(name, b, angaben) {
  setzeBild(bogenpfad(name), b);
  masse.figuren[name] = angaben;
}
// Kann das Gerät ihn nicht malen, kommt der fertige Bogen
export function gibFrei(name) {
  gehalten.delete(bogenpfad(name));
  return halteBoegen();
}

export function halteBoegen() {
  const arten = ['held', ...new Set(zustand.gegner.map((m) => m.art))];
  const noetig = new Set(arten.map((a) => bogenpfad(figurVon(a).bild)));
  for (const p of gehalten)
    if (!noetig.has(p) && bild(p)) {
      vergiss(p);
      gehalten.delete(p);
    }
  const neu = [...noetig].filter((p) => !bild(p) && !gehalten.has(p));
  for (const p of noetig) gehalten.add(p);
  return ladeBilder(neu);
}
