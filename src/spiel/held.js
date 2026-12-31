// Wer gespielt wird: Klasse, Name, Startwerte und die Fähigkeiten auf der Leiste.
import { zustand } from './zustand.js';
import { klassen } from '../daten/klassen/verzeichnis.js';
import { RITTER_LEISTE } from '../daten/faehigkeiten.js';

export const klasseVon = (id) => klassen.find((k) => k.id === id);

// figur: { klasse, name, hardcore }. Ohne gültige Klasse bleibt es beim Ritter.
export function waehleHeld(figur) {
  const k = klasseVon(figur?.klasse);
  if (!k) return;
  const [str, dex, vit, ene, leben, mana] = k.werte;
  Object.assign(zustand, {
    klasse: k.id,
    name: figur.name,
    hardcore: !!figur.hardcore,
    attribute: { str, dex, vit, ene },
    grund: { leben, mana, vit, ene },
  });
}

export const klassenname = () => klasseVon(zustand.klasse)?.name ?? 'Ritter';
export const startwaffen = () => klasseVon(zustand.klasse)?.start ?? { weapon: 'schwert', shield: 'schild' };

// Die drei Fähigkeiten auf der Leiste, zuerst der Grundangriff
export function leiste() {
  const k = klasseVon(zustand.klasse);
  if (!k) return RITTER_LEISTE;
  return k.leiste.map((f, i) => ({ ...f, name: k.baeume[i].faehigkeiten[0] }));
}
