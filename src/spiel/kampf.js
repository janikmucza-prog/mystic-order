// Schaden, Erfahrung und Fähigkeiten.
import { zustand, sage, neuerGegner } from './zustand.js';
import { werte, noetigeErfahrung } from './werte.js';
import { benutzen } from './inventar.js';
import { lasseFallen } from './beute.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { GEGNER } from '../daten/gegner.js';
import { GEGNER_START } from '../daten/karte.js';
import { wuerfle, abstand } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

export function schade(m, menge) {
  const s = Math.round(menge);
  m.hp -= s;
  m.hit = 0.25;
  zustand.texte.push({ x: m.x, y: m.y, s, t: 1 });
  if (m.hp > 0) return;
  zustand.gegner.splice(zustand.gegner.indexOf(m), 1);
  lasseFallen(m);
  if (zustand.ziel === m) zustand.ziel = null;
  zustand.effekte.push({ k: 'staub', x: m.x, y: m.y, t: 0 });
  gibErfahrung(GEGNER[m.art].erfahrung);
  if (!zustand.gegner.length) setTimeout(() => zustand.gegner.push(...GEGNER_START.map(neuerGegner)), 6000);
  melde('geaendert');
}

function gibErfahrung(menge) {
  zustand.erfahrung += menge;
  while (zustand.erfahrung >= noetigeErfahrung(zustand.stufe)) {
    zustand.erfahrung -= noetigeErfahrung(zustand.stufe);
    zustand.stufe++;
    zustand.punkte += 5;
    zustand.leben = werte().maxLeben;
    zustand.mana = werte().maxMana;
    sage('Stufe ' + zustand.stufe + '!', 2.5);
  }
}

const abklingen = {};

// Gibt die Abklingzeit zurück, wenn die Fähigkeit gewirkt wurde, sonst 0.
export function wirke(name, jetzt = Date.now()) {
  const f = FAEHIGKEITEN[name];
  if (abklingen[name] > jetzt || zustand.pause) return 0;
  if (zustand.mana < f.mana) {
    sage('Zu wenig Mana');
    return 0;
  }
  if (name === 'trank' && !zustand.beutel.some((i) => i.use === 'heal')) {
    sage('Kein Heiltrank');
    return 0;
  }
  zustand.mana -= f.mana;
  const held = zustand.held;
  f.wirke({
    werte: werte(),
    wuerfle,
    schaden: schade,
    naheGegner: (r) => zustand.gegner.filter((m) => abstand(m, held) < r),
    effekt: (k) => zustand.effekte.push({ k, x: held.x, y: held.y, t: 0 }),
    schlag: () => (held.atk = 0.3),
    trank: () => benutzen(zustand.beutel.find((i) => i.use === 'heal')),
  });
  abklingen[name] = jetzt + f.abklingzeit;
  return f.abklingzeit;
}
