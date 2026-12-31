// Schaden, Erfahrung und Fähigkeiten.
import { zustand, sage } from './zustand.js';
import { werte, heileGanz, noetigeErfahrung, haerteVon, FLUCH } from './werte.js';
import { karte } from './karte.js';
import { stirb } from './tod.js';
import { holeAus, schlagdauer } from './schlag.js';
import { erschuettere, spuere } from './treffer.js';
import { fluchtpunkt } from './bewegung.js';
import { freieSicht } from './wegsuche.js';
import { benutzen } from './inventar.js';
import { lasseFallen } from './beute.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { istVerborgen } from './verhalten/verzeichnis.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { wuerfle, abstand } from '../kern/mathe.js';
import { zugVon, ERFAHRUNG } from './elite.js';
import { melde } from '../kern/ereignisse.js';

const LIEGEN = 24; // so viele Gefallene bleiben höchstens liegen

// schleichend: Gift und Ähnliches, das niemanden taumeln lässt
export function schade(m, menge, schleichend = false) {
  if (m.hp <= 0) return;
  const s = Math.max(1, Math.round(menge * (m.fluch > 0 ? FLUCH : 1) * (zugVon(m)?.panzer || 1)));
  m.hp -= s;
  m.wach = true;
  m.hit = 0.25;
  zustand.texte.push({ x: m.x, y: m.y, s, t: 1 });
  if (!schleichend) erschuettere(m, s, zustand.held);
  if (m.hp > 0) return;
  melde('gefallen', m);
  zustand.gegner.splice(zustand.gegner.indexOf(m), 1);
  if (!m.gerufen) lasseFallen(m);
  if (zustand.ziel === m) zustand.ziel = null;
  zustand.effekte.push({ k: 'staub', x: m.x, y: m.y, t: 0 });
  if (GEGNER[m.art].gang === 'laufen')
    zustand.gefallene = [...zustand.gefallene, { x: m.x, y: m.y, art: m.art, elite: m.elite, t: 0 }].slice(-LIEGEN);
  gibErfahrung(Math.round(GEGNER[m.art].erfahrung * m.kraft * (m.elite ? ERFAHRUNG : 1)));
  melde('geaendert');
}

// Schaden am Helden, gibt den verlorenen Anteil seines vollen Lebens zurück. Ohne Leben fällt er, siehe spiel/tod.js
export function verletzeHeld(menge) {
  if (zustand.tot) return 0;
  const w = werte();
  const s = menge * w.durchlass * haerteVon(karte.grad);
  zustand.leben = Math.max(0, zustand.leben - s);
  spuere(zustand.held, s, w.maxLeben);
  if (!zustand.leben) stirb();
  return s / w.maxLeben;
}

function gibErfahrung(menge) {
  zustand.erfahrung += menge;
  while (zustand.erfahrung >= noetigeErfahrung(zustand.stufe)) {
    zustand.erfahrung -= noetigeErfahrung(zustand.stufe);
    zustand.stufe++;
    zustand.punkte += 5;
    heileGanz();
    sage('Stufe ' + zustand.stufe + '!', 2.5);
    melde('stufe');
  }
}

const sichtbar = (radius) =>
  zustand.gegner
    .filter((m) => abstand(m, zustand.held) < radius && !istVerborgen(m, GEGNER[m.art]) && freieSicht(zustand.held, m))
    .sort((a, b) => abstand(a, zustand.held) - abstand(b, zustand.held));

export const naechsterGegner = (radius) => sichtbar(radius)[0] || null;

// Das angetippte Ziel, wenn es erreichbar ist, sonst der nächste sichtbare Gegner
function zielIn(radius) {
  const alle = sichtbar(radius);
  return alle.includes(zustand.ziel) ? zustand.ziel : alle[0];
}

// Abstand des Helden zum Körper eines Gegners: große Gegner erreicht man schon an ihrem Rand
const koerperabstand = (m) => abstand(m, zustand.held) - ((GEGNER[m.art].nah || 1) - 1);

// Steht das angetippte Ziel so, dass der Grundangriff trifft?
export const kannAngreifen = (f) =>
  !!zustand.ziel && (f.reichweite ? sichtbar(f.reichweite).includes(zustand.ziel) : koerperabstand(zustand.ziel) < 1.2);

// Der Anschluss k, mit dem Fähigkeiten in daten/ auf das Spiel wirken
function anschluss(ziel) {
  const { held } = zustand;
  const w = werte();
  return {
    werte: w,
    wuerfle,
    ziel,
    waffe: () => wuerfle(...w.dmg),
    zauber: (anteil) => wuerfle(...w.zauber) * anteil,
    naheGegner: (r) => zustand.gegner.filter((m) => koerperabstand(m) < r),
    naechste: (anzahl, r) => sichtbar(r).slice(0, anzahl),
    umZiel: (r) => zustand.gegner.filter((m) => abstand(m, ziel) < r),
    schaden: schade,
    schiesse(m, art, menge, danach) {
      zustand.geschosse.push({ x: held.x, y: held.y, ziel: m, art, menge, danach, winkel: 0 });
      melde('schuss', art);
    },
    vergifte: (m, jeSekunde, rest) => (m.gift = { jeSekunde, rest, takt: 0.5 }),
    kuehle: (m, s) => (m.cold = Math.max(m.cold, s)),
    halte: (m, s) => (m.fest = Math.max(m.fest, s)),
    verfluche: (m, s) => (m.fluch = s),
    effekt(k, ort = held) {
      zustand.effekte.push({ k, x: ort.x, y: ort.y, t: 0 });
      melde('zauber', k);
    },
    staerke: (s) => (zustand.staerke = s),
    schuetze: (s) => (zustand.schutz = s),
    weiche(weite) {
      Object.assign(held, fluchtpunkt(held, zustand.gegner, weite));
      Object.assign(zustand, { pfad: [], ziel: null });
    },
    trank: () => benutzen(zustand.beutel.find((i) => i.use === 'heal')),
  };
}

// Zeigt den Bogen der Waffe zum Ziel, sonst zum nächsten Gegner
function schwinge() {
  const { held, ziel, gegner } = zustand;
  const zu = ziel || [...gegner].sort((a, b) => abstand(a, held) - abstand(b, held))[0];
  if (zu) zustand.effekte.push({ k: 'schwung', x: held.x, y: held.y, zu: { x: zu.x, y: zu.y }, t: 0 });
}

// Der Augenblick des Treffers. Ist das Ziel inzwischen gefallen, gilt der Schlag dem nächsten.
function triff(f, ziel) {
  const neu = ziel && ziel.hp <= 0 ? zielIn(f.reichweite) : ziel;
  if (f.reichweite && !neu) return;
  if (!f.reichweite) schwinge();
  f.wirke(anschluss(neu));
}

const abklingen = {};

// Gibt die Abklingzeit zurück, wenn die Fähigkeit gewirkt wurde, sonst 0.
export function wirke(name, jetzt = Date.now()) {
  const f = FAEHIGKEITEN[name];
  if (abklingen[name] > jetzt || zustand.pause || zustand.tot || (f.schlag && zustand.held.schlaegt)) return 0;
  const ziel = f.reichweite && zielIn(f.reichweite);
  const hindernis =
    karte.sicher && name !== 'trank'
      ? 'Hier wird nicht gekämpft'
      : zustand.mana < f.mana
        ? 'Zu wenig Mana'
        : f.reichweite && !ziel
          ? 'Kein Ziel in Sicht'
          : name === 'trank' && !zustand.beutel.some((i) => i.use === 'heal')
            ? 'Kein Heiltrank'
            : '';
  if (hindernis) {
    sage(hindernis);
    return 0;
  }
  zustand.mana -= f.mana;
  if (f.schlag) {
    const bis = holeAus(zustand.held, schlagdauer(f.abklingzeit), () => triff(f, ziel));
    melde('schlag', { nah: !f.reichweite, bis });
  } else f.wirke(anschluss(ziel));
  abklingen[name] = jetzt + f.abklingzeit;
  return f.abklingzeit;
}
