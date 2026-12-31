// Wer gespielt wird: Klasse, Name und Startwerte.
import { zustand } from './zustand.js';
import { klassen } from '../daten/klassen/verzeichnis.js';
import { startraenge, grundbelegung } from './koennen.js';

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
    rang: startraenge(k),
    belegung: grundbelegung(k),
  });
}

export const klassenname = () => klasseVon(zustand.klasse)?.name ?? 'Ritter';
export const startwaffen = () => klasseVon(zustand.klasse)?.start ?? { weapon: 'schwert', shield: 'schild' };
