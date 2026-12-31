// Was sich ändert, wenn man ein Stück anlegt. Rechnet mit denselben Formeln wie das Spiel, siehe werte.js.
import { zustand } from './zustand.js';
import { berechne } from './werte.js';
import { platzFuer } from './inventar.js';
import { startwaffen } from './held.js';
import { ATTRIBUTE } from '../daten/gegenstaende.js';
import { BONI } from '../daten/boni.js';

const mitte = ([von, bis]) => (von + bis) / 2;
const ZEILEN = [
  ['Schaden', (w) => mitte(w.dmg)],
  ['Zauberschaden', (w) => mitte(w.zauber)],
  ['Verteidigung', (w) => w.def],
  ['Blocken', (w) => w.block, '%'],
  ['Leben', (w) => w.maxLeben],
  ['Mana', (w) => w.maxMana],
  ...['str', 'dex', 'vit', 'ene'].map((k) => [ATTRIBUTE[k], (w) => w[k]]),
  // Was schon in den Zeilen darüber steckt, wird nicht noch einmal genannt
  ...Object.entries(BONI)
    .filter(([k]) => !['schaden', 'waffe', 'zauber', 'def', 'leben', 'mana'].includes(k))
    .map(([k, [name, einheit]]) => [name, (w) => w.boni[k], einheit]),
];

const mit = (it) => berechne({ ...zustand, angelegt: { ...zustand.angelegt, [platzFuer(it)]: it } });

// [{ name, um, einheit }], um über 0: besser
export function vergleiche(it) {
  const [jetzt, dann] = [berechne(zustand), mit(it)];
  return ZEILEN.map(([name, wert, einheit = '']) => ({
    name,
    einheit,
    um: Math.round((wert(dann) - wert(jetzt)) * 10) / 10,
  })).filter((z) => z.um);
}

const NEBENHER = 0.3; // so viel zählt der Schaden, den die Klasse kaum nutzt

// Wer mit einem Stab beginnt, lebt vom Zauberschaden, alle anderen von der Waffe
function kraft(w) {
  const [haupt, neben] = startwaffen().weapon === 'stab' ? [w.zauber, w.dmg] : [w.dmg, w.zauber];
  const schaden = mitte(haupt) + mitte(neben) * NEBENHER;
  return schaden * (1 + w.boni.krit / 100) * (1 + w.boni.eile / 200) * (1 + w.boni.raub / 50);
}
const zaehigkeit = (w) => (w.maxLeben + w.boni.heilt * 10) / w.durchlass / (1 - w.boni.ausweichen / 100);

// 1: im Ganzen besser als das Angelegte, -1: schlechter, 0: kaum ein Unterschied
export function urteil(it) {
  if (!it.slot) return 0;
  const [jetzt, dann] = [berechne(zustand), mit(it)];
  const mal = (kraft(dann) / kraft(jetzt)) * (zaehigkeit(dann) / zaehigkeit(jetzt));
  return mal > 1.01 ? 1 : mal < 0.99 ? -1 : 0;
}
