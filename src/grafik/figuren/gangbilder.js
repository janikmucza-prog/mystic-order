// Hält die Schrittbilder bereit, die das Level braucht: die des Helden und die der anwesenden Gegner.
import { zustand } from '../../spiel/zustand.js';
import { bild, ladeBilder, vergiss } from '../bilder.js';
import { masse } from '../masse.js';
import { figurVon } from './verzeichnis.js';

const gehalten = new Set();

export const gangpfade = (name) => (masse.figuren[name]?.geht ? ['vorn', 'hinten'].map((a) => pfad(name, a)) : []);
const pfad = (name, ansicht) => `figuren/${name}-geht-${ansicht}`;

// Das Raster einer Ansicht. Fehlt es noch, wird es geholt und solange das stehende Bild gezeigt.
export function gangbild(name, ansicht) {
  const p = pfad(name, ansicht);
  const b = bild(p);
  if (!b && !gehalten.has(p)) {
    gehalten.add(p);
    ladeBilder([p]);
  }
  return b;
}

export function halteGangbilder() {
  const arten = ['held', ...new Set(zustand.gegner.map((m) => m.art))];
  const noetig = new Set(arten.flatMap((a) => gangpfade(figurVon(a).bild)));
  for (const p of gehalten)
    if (!noetig.has(p) && bild(p)) {
      vergiss(p);
      gehalten.delete(p);
    }
  const neu = [...noetig].filter((p) => !bild(p) && !gehalten.has(p));
  for (const p of noetig) gehalten.add(p);
  return ladeBilder(neu);
}
