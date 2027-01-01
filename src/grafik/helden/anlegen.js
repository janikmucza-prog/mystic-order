// Setzt zusammen, was der Held trägt. Die Rüstung bestimmt, welcher Körper gemalt wird, Handschuhe und Stiefel färben
// ihn um (faerbung.js). Waffe, Schild und Helm werden Stücke, die an ihrem Knochen hängen.
import { HELME, RUESTUNGEN, SCHILDE, WAFFEN, ZWEIERLEI } from '../../daten/tracht.js';
import { ladeBildpunkte } from './bildpunkte.js';
import { faerbeHaut } from './faerbung.js';
import { ladeForm } from './formen.js';
import { bildNr, knochenNr, lageVon } from './koerper.js';
import { kreuz, lege, minus, ohne, plus, richtung, zurueck } from './rechnen.js';
import { relief } from './relief.js';

const STUECKE = ['weapon', 'shield', 'helm'];
const PLAETZE = [...STUECKE, 'armor', 'gloves', 'boots'];
const bildVon = (it) => it.einzig || it.art;

// Woran zu erkennen ist, ob sich am Aussehen etwas geändert hat
export const aussehen = (angelegt) => PLAETZE.map((p) => (angelegt[p] ? bildVon(angelegt[p]) : '')).join('|');

// Der Körper zur Rüstung, ohne Rüstung im Kleid der Klasse
export const koerperVon = (klasse, { armor }) => `${klasse}-${RUESTUNGEN[armor?.art]?.kleid || 'grund'}`;

export function haltungVon(angelegt) {
  const h = WAFFEN[angelegt.weapon?.art]?.haltung || 'eine';
  if (!angelegt.shield) return h;
  return h === 'doppel' ? 'eine_schild' : h + '_schild'; // mit Schild bleibt nur eine der beiden Klingen in der Hand
}

// Hängt ein Stück fest an einen Knochen. Die Lage gilt in einem bestimmten Bild: ort und die Achsen x, y, z in der Welt des Körpers
function hefte(koerper, teil, name, { ort, achsen, lang }, lage) {
  const nr = knochenNr(koerper, name);
  const n = teil.orte.length / 3;
  const aus = { ...teil, orte: new Float32Array(n * 3), normalen: new Float32Array(n * 3) };
  const stelle = (p, k) => achsen.reduce((s, a, i) => plus(s, a, p[i] * k), [0, 0, 0]);
  for (let i = 0; i < n * 3; i += 3) {
    aus.orte.set(zurueck(lage, plus(ort, stelle(teil.orte.subarray(i, i + 3), lang))), i);
    aus.normalen.set(zurueck(lage, stelle(teil.normalen.subarray(i, i + 3), 1), 0), i);
  }
  aus.knochen = new Uint8Array(n * 4).fill(nr);
  aus.anteile = new Uint8Array(n * 4);
  for (let i = 0; i < n * 4; i += 4) aus.anteile[i] = aus.anteile[i + 3] = 255; // ein Knochen, volles Licht
  return aus;
}

// Waffen zeigen im Augenblick des Treffers mit der Schneide nach vorn unten, Armbrüste liegen dann flach
function hefteWaffe(koerper, haltung, teil, form, seite) {
  const nr = knochenNr(koerper, 'waffe_' + seite);
  const arm = koerper.knochen[knochenNr(koerper, 'unterarm_' + seite)];
  const k = koerper.knochen[nr] || { von: arm.bis, bis: plus(arm.bis, [0, -1, 0]) };
  const name = nr < 0 ? 'unterarm_' + seite : 'waffe_' + seite;
  const lage = lageVon(koerper, haltung, bildNr(koerper, 'schlag', koerper.trifft), knochenNr(koerper, name));
  const y = richtung(lege(lage, minus(k.bis, k.von), 0));
  const z = ohne(form.haltung === 'schuss' ? [0, 1, 0.01] : [1, 0, 0.02], y);
  const lang = form.lang * koerper.hoehe;
  const ort = plus(lege(lage, k.von), y, -form.griff * lang);
  return hefte(koerper, teil, name, { ort, achsen: [kreuz(y, z), y, z], lang }, lage);
}

// Auf dem Bild eines Paares kreuzen sich die Klingen, deshalb ist jede noch einmal einzeln gemalt
const klingeVon = (it, seite) => {
  const { paar } = WAFFEN[it.art];
  if (!paar) return bildVon(it);
  return bildVon(it) + (seite === 'l' && ZWEIERLEI.includes(bildVon(it)) ? '-links' : '-rechts');
};

// Klobiges ist in 3D geformt, alles andere entsteht aus seinem Bild
async function formVon(it, form, seite) {
  if (form.geformt) return { teil: await ladeForm(bildVon(it)) };
  const bild = await ladeBildpunkte(klingeVon(it, seite));
  return { teil: relief(bild, { ...form, dick: form.dick / form.lang }), bild: bild.punkte };
}

async function waffe(koerper, haltung, it) {
  const form = WAFFEN[it.art];
  const seiten = haltung === 'doppel' ? ['r', 'l'] : ['r'];
  return Promise.all(
    seiten.map(async (s) => {
      const { teil, bild } = await formVon(it, form, s);
      return { ...hefteWaffe(koerper, haltung, teil, form, s), bild, glanz: 1, hell: 1.2 };
    }),
  );
}

// Der Schild steht vor der linken Hand und deckt die Seite
async function schild(koerper, haltung, it) {
  const form = SCHILDE[it.art];
  const bild = await ladeBildpunkte(bildVon(it));
  const teil = relief(bild, { dick: form.dick / form.lang, woelbung: form.woelbung / form.lang });
  const nr = knochenNr(koerper, 'unterarm_l');
  const k = koerper.knochen[nr];
  const lage = lageVon(koerper, haltung, bildNr(koerper, 'steht', 0), nr);
  const z = richtung([0.6, 0.08, 0.8]);
  const y = ohne([0, 1, 0], z);
  const lang = form.lang * koerper.hoehe;
  const hand = lege(lage, plus(k.von, minus(k.bis, k.von), 0.9));
  const ort = plus(plus(hand, z, 0.045 * koerper.hoehe), y, -0.52 * lang);
  return [
    {
      ...hefte(koerper, teil, 'unterarm_l', { ort, achsen: [kreuz(y, z), y, z], lang }, lage),
      bild: bild.punkte,
      glanz: 0.7,
      hell: 1.15,
    },
  ];
}

const RUHE = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];

async function helm(koerper, _, it) {
  const { mitte, breit, dreh, neig = 0 } = koerper.kopf;
  const teil = await ladeForm(bildVon(it));
  const [c, s] = [Math.cos(dreh), Math.sin(dreh)];
  const z = [s * Math.cos(neig), -Math.sin(neig), c * Math.cos(neig)];
  const x = [c, 0, -s];
  const lang = breit * HELME[it.art].gross;
  return [{ ...hefte(koerper, teil, 'hals', { ort: mitte, achsen: [x, kreuz(z, x), z], lang }, RUHE), scheitel: true }];
}

const MACHER = { weapon: waffe, shield: schild, helm };

// Unter dem Helm verschwinden Haare und Hüte: was über der Stirn liegt und was weiter absteht, als der Helm breit ist
function ohneHaare(koerper, haut) {
  const { mitte, breit, ab } = koerper.kopf;
  const nr = knochenNr(koerper, 'hals');
  const farben = haut.farben.slice();
  for (let i = 0; i < farben.length / 4; i++) {
    if (haut.knochen[i * 4] !== nr) continue;
    const [x, y, z] = haut.orte.subarray(i * 3, i * 3 + 3);
    const weit = Math.hypot(x - mitte[0], z - mitte[2]) > breit * 0.5;
    if (y > ab || (weit && y > mitte[1] - 0.08)) farben[i * 4 + 3] = 0;
  }
  return { ...haut, farben };
}

// Alle Stücke samt Körper, fertig zum Malen. Fehlt ein Bild, bleibt das Stück unsichtbar, der Held erscheint trotzdem
export async function legeAn(koerper, angelegt) {
  const haltung = haltungVon(angelegt);
  const plaetze = STUECKE.filter((p) => angelegt[p] && !koerper.verhuellt.includes(p));
  const stuecke = await Promise.all(
    plaetze.map((p) => MACHER[p](koerper, haltung, angelegt[p]).catch((e) => (console.warn(e.message), []))),
  );
  const alle = stuecke.flat();
  const haut = await faerbeHaut(koerper, angelegt);
  return { haltung, teile: [alle.some((t) => t.scheitel) ? ohneHaare(koerper, haut) : haut, ...alle] };
}
