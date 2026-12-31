// Verdrahtung und Spielschleife. Hier steht keine Spielregel.
import { zustand } from './spiel/zustand.js';
import { starteSpiel } from './spiel/start.js';
import { ausAnhang } from './spiel/klassenwahl.js';
import { leiste, klassenname } from './spiel/held.js';
import { kannAngreifen } from './spiel/kampf.js';
import { bewegeGeschosse } from './spiel/geschosse.js';
import { lasseWirken } from './spiel/wirkung.js';
import { bewegeHeld, erhole } from './spiel/bewegung.js';
import { bewegeGegner } from './spiel/gegner.js';
import { pruefeAusgang } from './spiel/level.js';
import { rechneUmwelt } from './spiel/umwelt.js';
import { karte } from './spiel/karte.js';
import { sammleEin } from './spiel/beute.js';
import { bei } from './kern/ereignisse.js';
import { zeichne } from './grafik/szene.js';
import { passeFeinheitAn } from './grafik/feinheit.js';
import { halteGangbilder } from './grafik/figuren/gangbilder.js';
import { starteEingabe, folgeFinger } from './ui/eingabe.js';
import { starteLeiste, aktualisiereLeiste, benutzeFaehigkeit } from './ui/leiste.js';
import { zeigeTitel } from './ui/titel.js';
import { starteMenue, zeigeMenue, schliesse } from './ui/menue.js';

starteSpiel(ausAnhang(location.hash));
const angriff = leiste()[0];
starteLeiste();
starteMenue();
starteEingabe();
bei('geaendert', () => {
  aktualisiereLeiste();
  zeigeMenue();
});
bei('portal', schliesse);
bei('level', () => {
  halteGangbilder();
  zeigeOrt();
  zeigeTitel(karte.name);
});
halteGangbilder();
zeigeOrt();
zeigeTitel(karte.name);

function zeigeOrt() {
  const wer = zustand.klasse ? `${zustand.name}, ${klassenname()}` : klassenname();
  document.querySelector('#top small').textContent = `${wer} · ${karte.name}`;
}

function rechne(dt) {
  bewegeHeld(dt);
  pruefeAusgang();
  const { held } = zustand;
  if (kannAngreifen(angriff)) {
    zustand.pfad = [];
    benutzeFaehigkeit(angriff.id);
  }
  held.atk -= dt;
  lasseWirken(dt);
  bewegeGeschosse(dt);
  bewegeGegner(dt);
  rechneUmwelt(dt);
  erhole(dt);
  sammleEin();
  if (zustand.marke) zustand.marke.t -= dt * 1.4;
  for (const f of zustand.effekte) f.t += dt * 1.5;
  for (const n of zustand.texte) n.t -= dt;
  zustand.effekte = zustand.effekte.filter((f) => f.t < 1);
  zustand.texte = zustand.texte.filter((n) => n.t > 0);
}

let vorher = performance.now();
function bild(jetzt) {
  const dt = Math.max(0, Math.min(0.05, (jetzt - vorher) / 1000)); // der erste Schritt kann negativ sein
  vorher = jetzt;
  passeFeinheitAn(jetzt);
  folgeFinger(jetzt);
  if (!zustand.pause) rechne(dt);
  aktualisiereLeiste();
  zeichne(jetzt / 1000);
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);

window.spiel = { zustand }; // zum Nachsehen in der Konsole und für Tests
