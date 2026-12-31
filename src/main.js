// Verdrahtung und Spielschleife. Hier steht keine Spielregel.
import { zustand } from './spiel/zustand.js';
import { starteSpiel } from './spiel/start.js';
import { bewegeHeld, bewegeGegner, erhole } from './spiel/bewegung.js';
import { sammleEin } from './spiel/beute.js';
import { bei } from './kern/ereignisse.js';
import { abstand } from './kern/mathe.js';
import { zeichne } from './grafik/szene.js';
import { starteEingabe } from './ui/eingabe.js';
import { starteLeiste, aktualisiereLeiste, benutzeFaehigkeit } from './ui/leiste.js';
import { starteMenue, zeigeMenue, schliesse } from './ui/menue.js';

starteSpiel();
starteLeiste();
starteMenue();
starteEingabe();
bei('geaendert', () => {
  aktualisiereLeiste();
  zeigeMenue();
});
bei('portal', schliesse);

function rechne(dt) {
  bewegeHeld(dt);
  const { ziel, held } = zustand;
  if (ziel && abstand(ziel, held) < 1.2) {
    zustand.pfad = [];
    benutzeFaehigkeit('hieb');
  }
  held.atk -= dt;
  bewegeGegner(dt);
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
  const dt = Math.min(0.05, (jetzt - vorher) / 1000);
  vorher = jetzt;
  if (!zustand.pause) rechne(dt);
  aktualisiereLeiste();
  zeichne(jetzt / 1000);
  requestAnimationFrame(bild);
}
requestAnimationFrame(bild);

window.spiel = { zustand }; // zum Nachsehen in der Konsole und für Tests
