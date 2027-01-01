// Startpunkt der Spielseite: erst Bilder und Maße, dann das Spiel.
import { ladeBilder } from './grafik/bilder.js';
import { bilderliste } from './grafik/bilderliste.js';
import { ladeMasse } from './grafik/masse.js';
import { ausAnhang } from './spiel/klassenwahl.js';
import { klasseVon } from './spiel/held.js';

// Den Helden einer Klasse malt das Spiel selbst (grafik/helden/), nur der Ritter kommt fertig
const fertig = klasseVon(ausAnhang(location.hash)?.klasse) ? [] : ['ritter'];
ladeMasse()
  .then(() => ladeBilder(bilderliste(fertig)))
  .then(() => import('./main.js'));
