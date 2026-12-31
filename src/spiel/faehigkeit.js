// Fähigkeiten auslösen: Kosten, Abklingzeit, Ausholen, Auren und was beim Tod eines Gegners von selbst geschieht.
import { zustand, sage } from './zustand.js';
import { werte } from './werte.js';
import { karte } from './karte.js';
import { holeAus, schlagdauer } from './schlag.js';
import { lande, vergissEinschlag } from './wucht.js';
import { zielIn } from './ziele.js';
import { gelernte, rang, manaVon } from './koennen.js';
import { anschluss } from './anschluss.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { abstand } from '../kern/mathe.js';
import { melde, bei } from '../kern/ereignisse.js';

// Zeigt den Bogen der Waffe zum Ziel, sonst zum nächsten Gegner
function schwinge() {
  const { held, ziel, gegner } = zustand;
  const zu = ziel || [...gegner].sort((a, b) => abstand(a, held) - abstand(b, held))[0];
  if (zu) zustand.effekte.push({ k: 'schwung', x: held.x, y: held.y, zu: { x: zu.x, y: zu.y }, t: 0 });
}

const istNah = (f) => !(f.reichweite > 3);

// Der Augenblick des Treffers. Ist das Ziel inzwischen gefallen, gilt der Schlag dem nächsten.
function triff(f, ziel) {
  const neu = ziel && ziel.hp <= 0 ? zielIn(f.reichweite) : ziel;
  if (f.reichweite && !neu) return;
  if (istNah(f)) schwinge();
  vergissEinschlag();
  f.wirke(anschluss(f, neu));
  if (istNah(f)) lande();
}

const abklingen = {};

function hindernis(f, ziel) {
  if (karte.sicher && f.id !== 'trank' && f.art !== 'aura') return 'Hier wird nicht gekämpft';
  if (zustand.mana < manaVon(f)) return 'Zu wenig Mana';
  if (f.reichweite && !ziel) return 'Kein Ziel in Sicht';
  return f.id === 'trank' && !zustand.beutel.some((i) => i.use === 'heal') ? 'Kein Heiltrank' : '';
}

// Es klingt immer nur eine Aura, dieselbe noch einmal schaltet sie aus
function schalteAura(f) {
  zustand.aura = zustand.aura === f.id ? null : f.id;
  if (zustand.aura) {
    zustand.effekte.push({ k: 'klang', x: zustand.held.x, y: zustand.held.y, t: 0 });
    melde('zauber', f.klang || 'klang');
  }
  melde('geaendert');
}

// Gibt die Abklingzeit zurück, wenn die Fähigkeit gewirkt wurde, sonst 0.
export function wirke(name, jetzt = Date.now()) {
  const f = FAEHIGKEITEN[name];
  if (abklingen[name] > jetzt || zustand.pause || zustand.tot || (f.schlag && zustand.held.schlaegt)) return 0;
  const ziel = f.reichweite && zielIn(f.reichweite);
  zustand.visier = null;
  const grund = hindernis(f, ziel);
  if (grund) {
    sage(grund);
    return 0;
  }
  const dauer = f.schlag ? Math.round(f.abklingzeit / (1 + werte().boni.eile / 100)) : f.abklingzeit;
  zustand.mana -= manaVon(f);
  if (f.art === 'aura') schalteAura(f);
  else if (f.schlag) {
    const bis = holeAus(zustand.held, schlagdauer(dauer), () => triff(f, ziel), !istNah(f));
    melde('schlag', { nah: istNah(f), bis });
  } else f.wirke(anschluss(f, ziel));
  abklingen[name] = jetzt + dauer;
  return dauer;
}

let bisPuls = 0;

// Was eine laufende Aura jede Sekunde ringsum tut
export function pulsiere(dt) {
  if ((bisPuls -= dt) > 0) return;
  bisPuls = 1;
  const f = zustand.aura && FAEHIGKEITEN[zustand.aura];
  if (f?.puls && !karte.sicher) f.puls(anschluss(f));
}

// Dauerhafte Fähigkeiten, die beim Tod eines Gegners losgehen
bei('gefallen', (m) => {
  for (const f of gelernte()) if (f.beiTod && rang(f.id)) f.beiTod(anschluss(f, m), m);
});
