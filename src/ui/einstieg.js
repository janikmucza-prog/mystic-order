// Eine Hand zeigt neuen Spielern, wohin sie tippen: auf den Boden, einen Gegner oder einen Knopf. Kein Fenster, nichts zum Wegklicken.
import { naechsterSchritt, etappe, lerne, starteEinstieg as starteRegeln } from '../spiel/einstieg.js';
import { iso } from '../kern/leinwand.js';
import { sicht } from '../grafik/sicht.js';

const RAND = 70; // Bildpunkte: liegt das Ziel weiter außen, zeigt die Hand auf den Weg dorthin
const RUHE = 900; // Millisekunden Pause, bevor sie auf das Nächste zeigt
const KNOEPFE = { trank: '[data-s="trank"]', platz: '[data-platz="1"]', bannen: '#bannen', beutel: '#inv' };
const hand = document.getElementById('hand');
const wort = hand.lastElementChild;
let gezeigt = null;
let frei = 0;

// Mitte des Ziels auf dem Bildschirm
function stelle(s) {
  if (s.knopf) {
    const r = document.querySelector(KNOEPFE[s.knopf]).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }
  const imBild = ({ x, y }) => {
    const [a, b] = iso(x, y);
    return [sicht.cx + a * sicht.Z, sicht.cy + b * sicht.Z];
  };
  const [x, y] = imBild(s);
  const zuSehen = x > RAND && x < sicht.W - RAND && y > RAND + 50 && y < sicht.H - 150;
  return zuSehen ? [x, y] : imBild(etappe(s));
}

// Je Bild aufgerufen
export function aktualisiereEinstieg(jetzt) {
  const s = naechsterSchritt();
  if (s?.id !== gezeigt) {
    if (gezeigt) frei = jetzt + RUHE;
    gezeigt = s?.id ?? null;
    if (s) wort.textContent = s.wort;
  }
  hand.hidden = !s || jetzt < frei;
  if (hand.hidden) return;
  const [x, y] = stelle(s);
  hand.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
  hand.classList.toggle('oben', y > innerHeight - 150); // über den Knöpfen unten steht das Wort darüber
  hand.classList.toggle('rechts', x > innerWidth - 130);
  hand.classList.toggle('links', x < 130);
}

export function starteEinstieg() {
  starteRegeln();
  document
    .querySelectorAll('.sk[data-platz]')
    .forEach((b, nr) => nr && b.addEventListener('pointerdown', () => lerne('zauber')));
}
