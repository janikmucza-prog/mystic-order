// Spiegelbilder: Trugbilder, die Gegner ablenken und mitkämpfen. Aufbau einer Fähigkeit siehe daten/faehigkeiten.js.
import { abnehmend } from '../../../kern/mathe.js';

const DOPPEL = { art: 'held', ton: '#7f9cc8', hoehe: 116, tempo: 3.4 };

export const spiegelbilder = {
  name: 'Spiegelbilder',
  text: 'Trugbilder, die Gegner ablenken.',
  faehigkeiten: [
    {
      id: 'trugbild',
      name: 'Trugbild',
      spalte: 1,
      text: 'Ein Trugbild verwirrt alle Gegner ringsum.',
      hilfe: { spiegelkabinett: 5 },
      mana: 8,
      abklingzeit: 7000,
      zahlen: (r) => ({ radius: 4, dauer: 3 + r * 0.1 }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.naheGegner(k.z.radius).forEach((m) => k.halte(m, k.z.dauer));
      },
    },
    {
      id: 'platztausch',
      name: 'Platztausch',
      spalte: 0,
      braucht: ['trugbild'],
      text: 'Du tauschst mit deinem Ziel den Platz, die Scherben schneiden ringsum.',
      hilfe: { trugbild: 6, klingenlauf: 5 },
      mana: 8,
      abklingzeit: 3500,
      reichweite: 6,
      macht: ['waffe', 1.3],
      zahlen: () => ({ radius: 2 }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.tausche(k.ziel);
        k.effekt('scherben');
        k.treffe(k.naheGegner(k.z.radius));
        if (k.ziel.hp > 0) k.treffe([k.ziel]);
      },
    },
    {
      id: 'doppelgaenger',
      name: 'Doppelgänger',
      spalte: 2,
      braucht: ['trugbild'],
      text: 'Dein Spiegelbild tritt heraus und kämpft an deiner Seite.',
      hilfe: { trugbild: 5, kreuzschnitt: 4 },
      mana: 15,
      abklingzeit: 9000,
      macht: ['waffe', 0.6],
      zahlen: (r) => ({ diener: 1 + Math.floor(r / 7), dienerleben: 50 + r * 20, dauer: 40 }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.rufe(DOPPEL);
      },
    },
    {
      id: 'blendung',
      name: 'Blendung',
      spalte: 0,
      braucht: ['platztausch'],
      text: 'Ein Lichtblitz: Gegner schlagen schwächer und sind leichter zu treffen.',
      hilfe: { trugbild: 5, glashaut: 3 },
      mana: 12,
      abklingzeit: 7000,
      macht: ['waffe', 0.3],
      zahlen: (r) => ({
        radius: 4.5,
        dauer: 5 + r * 0.2,
        schwach: Math.round(abnehmend(r, 25, 60)),
        fluch: Math.round(abnehmend(r, 15, 50)),
      }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.naheGegner(k.z.radius).forEach((m) => {
          k.schwaeche(m, k.z.dauer, k.z.schwach);
          k.verfluche(m, k.z.dauer, k.z.fluch);
          k.treffe([m]);
        });
      },
    },
    {
      id: 'gefolge',
      name: 'Gefolge',
      spalte: 2,
      art: 'passiv',
      braucht: ['doppelgaenger'],
      text: 'Meisterschaft: Deine Spiegelbilder werden zäher und schlagen härter.',
      bonus: (r) => ({ diener: 12 + r * 12 }),
    },
    {
      id: 'spiegelkabinett',
      name: 'Leeres Spiegelkabinett',
      spalte: 1,
      braucht: ['blendung', 'gefolge'],
      text: 'Überall stehst du. Gegner erstarren, während deine Bilder zuschlagen.',
      hilfe: { trugbild: 6, doppelgaenger: 7 },
      mana: 32,
      abklingzeit: 22000,
      macht: ['waffe', 0.7],
      zahlen: (r) => ({ radius: 5, diener: 4, dienerleben: 40 + r * 15, dauer: 12 + r * 0.4 }),
      wirke: (k) => {
        k.effekt('spiegel');
        k.effekt('omen');
        k.naheGegner(k.z.radius).forEach((m) => k.halte(m, 2.5));
        k.rufe(DOPPEL);
      },
    },
  ],
};
