// Regeln der Klassenwahl: Namen prüfen, Figuren erwecken, löschen, merken und ans Spiel übergeben.
import { klassen } from '../daten/klassen/verzeichnis.js';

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
    erwecke({ name, klasse, hardcore }) {
      const fehler =
        pruefeName(name) || (liste.length >= PLAETZE ? 'Alle 8 Plätze sind belegt. Lösche zuerst eine Figur.' : '');
      if (fehler) return fehler;
      liste.push({ name: name.trim(), klasse, hardcore: !!hardcore, stufe: 1 });
      sichere();
      return '';
    },
    loesche(platz) {
      liste.splice(platz, 1);
      sichere();
    },
  };
}

// Figur in den Anhang der Spieladresse schreiben und dort wieder lesen (index.html#klasse=...&name=...)
export const alsAnhang = ({ klasse, name, hardcore }) =>
  new URLSearchParams({ klasse, name, hardcore: hardcore ? 1 : 0 }).toString();

export function ausAnhang(text) {
  const p = new URLSearchParams(text.replace(/^#/, ''));
  const name = (p.get('name') || '').trim();
  if (!klassen.some((k) => k.id === p.get('klasse')) || pruefeName(name)) return null;
  return { klasse: p.get('klasse'), name, hardcore: p.get('hardcore') === '1' };
}
