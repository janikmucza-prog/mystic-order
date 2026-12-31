// Fertige Figurenbilder, beim ersten Bedarf erzeugt und dann wiederverwendet.
import { SZ, fotografiere } from './buehne.js';
import { modelle } from './verzeichnis.js';
import { pose } from './pose.js';

const bilder = new Map();

export function sprite(art, richtung, schritt, schlag, kalt, getroffen) {
  const key = [art, richtung, schritt, schlag, kalt, getroffen].join();
  let bild = bilder.get(key);
  if (bild) return bild;
  const m = modelle[art];
  pose(m, schritt, schlag);
  m.rotation.y = (richtung / 8) * 6.283;
  bild = fotografiere(m);
  if (kalt || getroffen) {
    const x = bild.getContext('2d');
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = getroffen ? 'rgba(255,190,170,.65)' : 'rgba(60,130,230,.45)';
    x.fillRect(0, 0, SZ, SZ);
  }
  bilder.set(key, bild);
  return bild;
}
