// Startpunkt der Spielseite: erst Bilder und Maße, dann das Spiel.
import { ladeBilder } from './grafik/bilder.js';
import { bilderliste } from './grafik/bilderliste.js';
import { ladeMasse } from './grafik/figuren/gemalt.js';
import { ausAnhang } from './spiel/klassenwahl.js';
import { klasseVon } from './spiel/held.js';

const held = klasseVon(ausAnhang(location.hash)?.klasse)?.id ?? 'ritter';
Promise.all([ladeMasse(), ladeBilder(bilderliste(held))]).then(() => import('./main.js'));
