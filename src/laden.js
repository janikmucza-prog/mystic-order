// Startpunkt der Spielseite: erst die Bilder, dann das Spiel, denn Welt und Figuren entstehen beim Laden der Module.
import { ladeBilder } from './grafik/bilder.js';

ladeBilder().then(() => import('./main.js'));
