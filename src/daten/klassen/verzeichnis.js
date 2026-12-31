// Anmeldung der spielbaren Klassen, in der Reihenfolge der Klassenwahl. Neue Klasse: eigene Datei schreiben, hier eintragen.
import { glockenschmied } from './glockenschmied.js';
import { gezeitenruferin } from './gezeitenruferin.js';
import { dornenjaeger } from './dornenjaeger.js';
import { schwarmhirte } from './schwarmhirte.js';
import { spiegeltaenzer } from './spiegeltaenzer.js';
import { sternenleser } from './sternenleser.js';

export const WERTNAMEN = ['Stärke', 'Geschick', 'Vitalität', 'Energie', 'Leben', 'Mana'];
// Ab welcher Stufe sich die sechs Reihen eines Fähigkeitenbaums öffnen
export const BAUMSTUFEN = [1, 3, 6, 9, 12, 15];
export const HAUT = [
  ['sehr hell', '#a98068'],
  ['hell', '#8f6248'],
  ['mittel', '#744a32'],
  ['dunkel', '#4d2f20'],
  ['sehr dunkel', '#33201a'],
];
export const TUCH = [
  ['Petrol', '#24484c'],
  ['Weinrot', '#4a1f26'],
  ['Moos', '#3a4228'],
  ['Ocker', '#5a4a2e'],
  ['Nachtblau', '#252c46'],
  ['Asche', '#56554e'],
];

export const klassen = [glockenschmied, gezeitenruferin, dornenjaeger, schwarmhirte, spiegeltaenzer, sternenleser];
