// Zugang zum Speicher des Browsers. Ist er gesperrt, gibt es undefined und alles läuft ohne Speichern weiter.
export function browserspeicher() {
  try {
    const s = globalThis.localStorage;
    s.setItem('mystic-order-probe', '1');
    s.removeItem('mystic-order-probe');
    return s;
  } catch {
    return undefined;
  }
}
