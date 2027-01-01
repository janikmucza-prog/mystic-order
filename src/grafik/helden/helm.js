// Lädt die geformten Helme aus bilder/helden/helme/. Breite 1, die Mitte liegt im Ursprung, vorn ist z.
import { normalen } from './rechnen.js';
import { bytes, zuViert } from './zahlen.js';

const geladen = new Map();

async function hole(name) {
  const antwort = await fetch(`bilder/helden/helme/${name}.json`);
  if (!antwort.ok) throw new Error(`Helm fehlt: ${name}`);
  const d = await antwort.json();
  const orte = Float32Array.from(new Int16Array(bytes(d.orte).buffer), (w) => (w / 32000) * d.mass);
  const flaechen = new Uint16Array(bytes(d.flaechen).buffer);
  return { orte, flaechen, normalen: normalen(orte, flaechen), farben: zuViert(bytes(d.farben), 255) };
}

export function ladeHelm(name) {
  if (!geladen.has(name)) geladen.set(name, hole(name));
  return geladen.get(name);
}
