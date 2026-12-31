// Regeln der Klassenwahl: Namen prüfen, Figuren erwecken, löschen und merken.
export const PLAETZE = 8;
const SCHLUESSEL = 'mystic-order-figuren';

export const pruefeName = (name) => {
  const n = name.trim().length;
  return n < 2 ? 'Der Name braucht mindestens 2 Zeichen.' : n > 15 ? 'Der Name darf höchstens 15 Zeichen haben.' : '';
};

// speicher: localStorage oder etwas mit gleichem Anschluss. Fehlt er, gilt die Liste nur bis zum Neuladen.
export function figurenliste(speicher) {
  let liste = [];
  try {
    const alt = JSON.parse(speicher.getItem(SCHLUESSEL));
    if (Array.isArray(alt)) liste = alt.slice(0, PLAETZE);
  } catch {}
  const sichere = () => {
    try {
      speicher.setItem(SCHLUESSEL, JSON.stringify(liste));
    } catch {}
  };
  return {
    alle: () => [...liste],
    // Gibt eine Fehlermeldung zurück oder '' bei Erfolg
    erwecke({ name, klasse, haut, tuch, hardcore }) {
      const fehler =
        pruefeName(name) || (liste.length >= PLAETZE ? 'Alle 8 Plätze sind belegt. Lösche zuerst eine Figur.' : '');
      if (fehler) return fehler;
      liste.push({ name: name.trim(), klasse, haut, tuch, hardcore: !!hardcore, stufe: 1 });
      sichere();
      return '';
    },
    loesche(platz) {
      liste.splice(platz, 1);
      sichere();
    },
  };
}
