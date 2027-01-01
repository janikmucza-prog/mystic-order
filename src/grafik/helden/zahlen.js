// Packt die Zahlen aus den Dateien in bilder/helden/ aus.
export const bytes = (text) => Uint8Array.from(atob(text), (z) => z.charCodeAt(0));

// Aus drei Zahlen je Punkt werden vier, so will es die Grafikkarte
export function zuViert(quelle, letzte) {
  const aus = new Uint8Array((quelle.length / 3) * 4).fill(letzte);
  for (let i = 0, k = 0; i < quelle.length; i += 3, k += 4) aus.set(quelle.subarray(i, i + 3), k);
  return aus;
}
