// Lädt geformte Helme und klobige Waffen aus bilder/helden/formen/. Helme: Breite 1, Mitte im Ursprung, vorn ist z.
// Waffen: 1 lang, das untere Ende im Ursprung.
import { normalen } from './rechnen.js';
import { bytes, zuViert } from './zahlen.js';

const geladen = new Map();

async function hole(name) {
  const antwort = await fetch(`bilder/helden/formen/${name}.json`);
  if (!antwort.ok) throw new Error(`Form fehlt: ${name}`);
  const d = await antwort.json();
  const orte = Float32Array.from(new Int16Array(bytes(d.orte).buffer), (w) => (w / 32000) * d.mass);
  const flaechen = new Uint16Array(bytes(d.flaechen).buffer);
  return { orte, flaechen, normalen: normalen(orte, flaechen), farben: zuViert(bytes(d.farben), 255) };
}

export function ladeForm(name) {
  if (!geladen.has(name)) geladen.set(name, hole(name));
  return geladen.get(name);
}
