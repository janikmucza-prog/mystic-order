// Was eine Fähigkeit auf einem Rang leistet, in Worten und Zahlen. Die Oberfläche zeigt nur an, was hier steht.
import { werte } from './werte.js';
import { machtVon, manaVon, zahlenVon } from './koennen.js';
import { bonusVon } from './boni.js';
import { BONI, ZAHLEN } from '../daten/boni.js';

const rund = (n) => (Math.abs(n) >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toString().replace('.', ',');

// Schaden je Treffer: [von, bis]
export function schadenVon(f, r) {
  if (!f.macht) return null;
  const [quelle, anteil] = f.macht;
  return werte()[quelle].map((n) => Math.max(1, Math.round(n * anteil * machtVon(f.id, r))));
}

// Gift je Sekunde
export function giftVon(f, r, z) {
  const w = werte();
  return ((w.zauber[0] + w.zauber[1]) / 2) * z.gift * machtVon(f.id, r) * (1 + w.boni.gift / 100);
}

// Alle Zeilen für einen Rang: [[Bezeichnung, Wert]]
export function angaben(f, r) {
  const zeilen = [];
  const z = zahlenVon(f, r);
  const schaden = schadenVon(f, r);
  if (schaden) zeilen.push(['Schaden', schaden.join(' bis ')]);
  if (z.gift) zeilen.push(['Schaden je Sekunde', rund(giftVon(f, r, z))]);
  for (const [k, v] of Object.entries(z)) if (ZAHLEN[k]) zeilen.push([ZAHLEN[k][0], rund(v) + ZAHLEN[k][1]]);
  if (f.bonus || f.segen)
    for (const [k, v] of Object.entries(bonusVon(f, r))) {
      const [name, einheit, hoechstens = Infinity] = BONI[k];
      zeilen.push([name, `+${rund(Math.min(hoechstens, v))}${einheit && ' ' + einheit}`]);
    }
  if (f.mana) zeilen.push(['Mana', rund(manaVon(f, r))]);
  return zeilen;
}
