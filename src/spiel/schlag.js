// Ablauf eines Schlags, gleich für Held und Gegner: ausholen, in der Mitte treffen, nachschwingen. So lange steht die Figur.
const TREFFPUNKT = 0.5; // Anteil der Dauer, nach dem der Schlag trifft

// Der Schlag füllt den größten Teil der Abklingzeit (Millisekunden), damit zwischen zwei Schlägen keine Lücke klafft
export const schlagdauer = (abklingzeit) => Math.min(0.5, (abklingzeit / 1000) * 0.8);

// tu wird im Augenblick des Treffers gerufen. Gibt die Sekunden bis dahin zurück
export function holeAus(o, dauer, tu) {
  Object.assign(o, { atk: dauer, schlaegt: dauer, hieb: { rest: dauer * TREFFPUNKT, tu } });
  return dauer * TREFFPUNKT;
}

export const brichAb = (o) => Object.assign(o, { atk: 0, schlaegt: 0, hieb: null });

// Gibt zurück, ob die Figur noch im Schlag steht
export function rechneSchlag(o, dt) {
  o.atk -= dt;
  if (o.atk <= 0) o.schlaegt = 0;
  if (o.hieb && (o.hieb.rest -= dt) <= 0) {
    const { tu } = o.hieb;
    o.hieb = null;
    tu();
  }
  return !!o.schlaegt;
}
