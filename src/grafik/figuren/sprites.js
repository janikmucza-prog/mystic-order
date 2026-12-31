// Fertige Figurenbilder, beim ersten Bedarf erzeugt und dann wiederverwendet.
import { SZ, fotografiere } from './buehne.js';
import { modell } from './verzeichnis.js';
import { pose } from './pose.js';

const bilder = new Map();
const TOENUNG = {
  treffer: 'rgba(255,190,170,.65)',
  kalt: 'rgba(60,130,230,.45)',
  gift: 'rgba(110,170,40,.42)',
  fluch: 'rgba(130,60,190,.42)',
};

export function sprite(art, richtung, schritt, schlag, toenung = '') {
  const key = [art, richtung, schritt, schlag, toenung].join();
  let bild = bilder.get(key);
  if (bild) return bild;
  const m = modell(art);
  pose(m, schritt, schlag);
  m.rotation.y = (richtung / 8) * 6.283;
  bild = fotografiere(m);
  if (toenung) {
    const x = bild.getContext('2d');
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = TOENUNG[toenung];
    x.fillRect(0, 0, SZ, SZ);
  }
  bilder.set(key, bild);
  return bild;
}
