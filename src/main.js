// Verdrahtung und Spielschleife. Hier steht keine Spielregel.
import { zustand } from './spiel/zustand.js';
import { starteSpiel } from './spiel/start.js';
import { ausAnhang, figurenliste } from './spiel/klassenwahl.js';
import { ablage, packe } from './spiel/spielstand.js';
import { pruefeLeichen, istEndgueltig } from './spiel/tod.js';
import { halteInne, dehneZeit } from './spiel/wucht.js';
import { pruefeSchaetze } from './spiel/schatz.js';
import { pruefeBesuch } from './spiel/leute.js';
import { browserspeicher } from './kern/speicher.js';
import { klassenname } from './spiel/held.js';
import { grundangriff } from './spiel/leiste.js';
import { kannAngreifen } from './spiel/ziele.js';
import { bewegeDiener } from './spiel/diener.js';
import { rechneBann } from './spiel/bannen.js';
import { rechneGefaess } from './spiel/gefaess.js';
import { bewegeGeschosse } from './spiel/geschosse.js';
import { lasseWirken } from './spiel/wirkung.js';
import { bewegeHeld, verfolge, erhole } from './spiel/bewegung.js';
import { rechneSchlag } from './spiel/schlag.js';
import { bewegeGegner } from './spiel/gegner.js';
import { pruefeAusgang } from './spiel/level.js';
import { rechneUebergang, beginneUebergang } from './spiel/uebergang.js';
import { pruefeWegstein } from './spiel/wegstein.js';
import { erkunde } from './spiel/erkundung.js';
import { rechneUmwelt } from './spiel/umwelt.js';
import { karte } from './spiel/karte.js';
import { flutHier } from './spiel/flut.js';
import { sammleEin } from './spiel/beute.js';
import { bei } from './kern/ereignisse.js';
import { zeichne } from './grafik/szene.js';
import { LIEGT } from './grafik/leichnam.js';
import { passeFeinheitAn } from './grafik/feinheit.js';
import { halteBoegen } from './grafik/figuren/bogen.js';
import { kleideHeld } from './grafik/helden/heldenbogen.js';
import { starteEingabe, folgeFinger } from './ui/eingabe.js';
import { starteLeiste, aktualisiereLeiste, belegeLeiste, benutzeFaehigkeit } from './ui/leiste.js';
import { starteBeutenamen, aktualisiereBeutenamen } from './ui/beutenamen.js';
import { starteUebersicht, aktualisiereUebersicht } from './ui/uebersicht.js';
import { starteZielen, folgeZiel } from './ui/zielen.js';
import { starteEinstellungen } from './ui/einstellungen.js';
import { starteSteuerkreuz, folgeDaumen } from './ui/steuerkreuz.js';
import { starteMesser, missBild } from './ui/leistung.js';
import { startePause } from './ui/pause.js';
import { starteGefaess, aktualisiereGefaess } from './ui/gefaess.js';
import { starteEinstieg, aktualisiereEinstieg } from './ui/einstieg.js';
import { zeigeTitel, zeigeMoment } from './ui/titel.js';
import { starteMenue, aktualisiereMenueknopf } from './ui/menue.js';
import { starteKoennen, aktualisiereKoennen } from './ui/koennen.js';
import { zeige, schliesse } from './ui/tafel.js';
import { zeigeWeltkarte } from './ui/weltkarte.js';
import { besuche } from './ui/besuch.js';
import { starteKlang, hoereSchritte, hoereOrt } from './klang/anschluss.js';
import { ladeTon } from './ui/ton.js';
import { zeigeTod } from './ui/tod.js';

const figur = ausAnhang(location.hash);
const speicher = browserspeicher();
const platz = ablage(speicher, figur?.id);
let gesichert = platz.geht;
starteSpiel(figur, platz.lies());

// Gesichert wird bei jeder Änderung, damit auch ein plötzliches Schließen nichts kostet
function sichere() {
  gesichert = platz.schreibe(packe());
  if (gesichert) figurenliste(speicher).merke(figur.id, { stufe: zustand.stufe, gefallen: istEndgueltig() });
}
const zumStartmenue = () => {
  if (parent !== window) parent.postMessage('mystic-order-ende', '*');
  else location.href = 'klassenwahl.html';
};
ladeTon(speicher);
starteKlang();
starteLeiste();
starteZielen();
starteEinstellungen(speicher);
starteSteuerkreuz();
starteMesser();
startePause(zumStartmenue);
starteMenue(() => gesichert);
starteKoennen();
starteEingabe();
starteBeutenamen();
starteGefaess();
starteEinstieg();
starteUebersicht();
bei('geaendert', () => {
  aktualisiereLeiste();
  belegeLeiste();
  aktualisiereKoennen();
  aktualisiereMenueknopf();
  zeige();
  sichere();
});
bei('stufe', () =>
  zeigeMoment(`Stufe ${zustand.stufe}`, '5 Attributpunkte und 1 Fähigkeitspunkt für dich', 'aufstieg'),
);
bei('sieg', ({ name }) => zeigeMoment(name, 'bezwungen', 'sieg'));
bei('aufgehoben', ({ n, item }) => item?.einzig && zeigeMoment(n, 'Einzigartiger Fund', 'fund'));
bei('gebunden', (w) => zeigeMoment(w.name, 'dient dir. Es hat dich nicht darum gebeten', 'fund'));
bei('losgerissen', (w) => zeigeMoment(w.name, 'hat sich losgerissen!', 'sieg'));
bei('befreit', ({ w, neu }) =>
  zeigeMoment(`${w.name} ist frei`, neu ? 'Sein Dank bleibt bei dir' : 'Es dreht sich noch einmal um', 'aufstieg'),
);
bei('steinwach', () => zeigeMoment('Wegstein erwacht', 'Von jedem anderen aus kommst du hierher', 'aufstieg'));
bei('wegstein', () => zeigeWeltkarte(true));
bei('flut', (f) => zeigeMoment(`Die ${f.name} kommt`, 'Sprich in Pfahlheim mit Ohm Teek', 'fund'));
bei('befreit', schliesse);
bei('portal', schliesse);
bei('besuch', besuche);
bei('tod', () => {
  sichere();
  zeigeTod(zumStartmenue);
});
bei('level', () => {
  halteBoegen();
  zeigeOrt();
  zeigeTitel(karte.name);
  sichere();
});
kleideHeld();
halteBoegen();
zeigeOrt();
zeigeTitel(karte.name);
if (zustand.einstieg)
  zeigeMoment('Etwas singt im Wasser', 'Niemand hier spricht darüber. Du bist gekommen, um zu fragen', '');
sichere();
if (zustand.tot) zeigeTod(zumStartmenue);

function zeigeOrt() {
  const wer = zustand.klasse ? `${zustand.name}, ${klassenname()}` : klassenname();
  document.querySelector('#top small').textContent =
    `${wer} · ${karte.name}${zustand.flut ? ` · ${flutHier().name}` : ''}`;
}

// Der laufende Schlag zuerst, dann was vorgemerkt ist, sonst der Grundangriff auf das Ziel oder der Weg dorthin
function greifeAn(dt) {
  if (rechneSchlag(zustand.held, dt)) return;
  const { vorgemerkt } = zustand;
  const angriff = grundangriff();
  zustand.vorgemerkt = null;
  if (vorgemerkt) benutzeFaehigkeit(vorgemerkt);
  else if (kannAngreifen(angriff)) {
    zustand.pfad = [];
    benutzeFaehigkeit(angriff.id);
  } else verfolge(dt);
}

const gehHindurch = (a) => beginneUebergang({ ...a, art: a.portal ? 'portal' : 'gang' });

function rechne(dt) {
  if (rechneUebergang(dt)) return;
  bewegeHeld(dt);
  hoereSchritte();
  erkunde();
  pruefeAusgang(gehHindurch);
  pruefeWegstein();
  pruefeBesuch();
  pruefeLeichen();
  pruefeSchaetze();
  greifeAn(dt);
  lasseWirken(dt);
  bewegeGeschosse(dt);
  bewegeDiener(dt);
  rechneBann(dt);
  rechneGefaess(dt);
  bewegeGegner(dt);
  rechneUmwelt(dt);
  erhole(dt);
  sammleEin();
}

// Läuft auch weiter, wenn der Held gefallen ist
function lasseVergehen(dt) {
  if (zustand.marke) zustand.marke.t -= dt * 1.4;
  for (const f of zustand.effekte) f.t += (dt * 1.5) / (f.lang || 1);
  for (const l of zustand.gefallene) l.t += dt;
  if (zustand.tot) zustand.tot.t += dt;
  if (zustand.portal) zustand.portal.t += dt;
  for (const n of zustand.texte) n.t -= dt;
  zustand.gefallene = zustand.gefallene.filter((l) => l.t < LIEGT);
  zustand.effekte = zustand.effekte.filter((f) => f.t < 1);
  zustand.texte = zustand.texte.filter((n) => n.t > 0);
}

let vorher = performance.now();
function bild(jetzt) {
  const vergangen = Math.max(0, Math.min(0.05, (jetzt - vorher) / 1000)); // der erste Schritt kann negativ sein
  const dt = zustand.pause ? 0 : dehneZeit(vergangen);
  vorher = jetzt;
  passeFeinheitAn(jetzt);
  missBild(jetzt);
  folgeFinger(jetzt);
  folgeDaumen();
  folgeZiel(jetzt);
  if (!zustand.pause && !halteInne(dt)) {
    if (!zustand.tot) rechne(dt);
    lasseVergehen(dt);
  }
  aktualisiereLeiste();
  aktualisiereBeutenamen();
  aktualisiereGefaess();
  aktualisiereEinstieg(jetzt);
  kleideHeld();
  zeichne(jetzt / 1000);
  hoereOrt(jetzt / 1000);
  aktualisiereUebersicht();
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);

window.spiel = { zustand }; // zum Nachsehen in der Konsole und für Tests
