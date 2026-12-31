// Regeln der Klassenwahl: Namen prüfen, Figuren erwecken, löschen, merken und ans Spiel übergeben.
import { klassen } from '../daten/klassen/verzeichnis.js';

export const PLAETZE = 8;
const SCHLUESSEL = 'mystic-order-figuren';

// Kennung, unter der der Spielstand der Figur liegt
const neueKennung = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export const pruefeName = (name) => {
  const n = name.trim().length;
  return n < 2 ? 'Der Name braucht mindestens 2 Zeichen.' : n > 15 ? 'Der Name darf höchstens 15 Zeichen haben.' : '';
};

// speicher: localStorage oder etwas mit gleichem Anschluss. Fehlt er, gilt die Liste nur bis zum Neuladen.
export function figurenliste(speicher) {
  let liste = [];
  // Vor jedem Zugriff neu lesen: Auch das laufende Spiel schreibt in diese Liste
  const lies = () => {
    try {
      const alt = JSON.parse(speicher.getItem(SCHLUESSEL));
      if (Array.isArray(alt)) liste = alt.slice(0, PLAETZE);
    } catch {}
    if (!liste.some((f) => !f.id)) return liste;
    liste.forEach((f) => (f.id ||= neueKennung())); // Figuren aus der Zeit vor den Spielständen
    sichere();
    return liste;
  };
  const sichere = () => {
    try {
      speicher.setItem(SCHLUESSEL, JSON.stringify(liste));
    } catch {}
  };
  return {
    alle: () => [...lies()],
    // Gibt eine Fehlermeldung zurück oder '' bei Erfolg
    erwecke({ name, klasse, hardcore }) {
      lies();
      const fehler =
        pruefeName(name) || (liste.length >= PLAETZE ? 'Alle 8 Plätze sind belegt. Lösche zuerst eine Figur.' : '');
      if (fehler) return fehler;
      liste.push({ id: neueKennung(), name: name.trim(), klasse, hardcore: !!hardcore, stufe: 1 });
      sichere();
      return '';
    },
    // Gibt die gelöschte Figur zurück, damit auch ihr Spielstand entfernt werden kann
    loesche(platz) {
      const [weg] = lies().splice(platz, 1);
      sichere();
      return weg;
    },
    // Stand der Figur aus dem laufenden Spiel: { stufe, gefallen }
    merke(id, stand) {
      const f = lies().find((o) => o.id === id);
      if (!f) return;
      Object.assign(f, stand);
      sichere();
    },
  };
}

// Figur in den Anhang der Spieladresse schreiben und dort wieder lesen (index.html#klasse=...&name=...)
export const alsAnhang = ({ id = '', klasse, name, hardcore }) =>
  new URLSearchParams({ klasse, name, hardcore: hardcore ? 1 : 0, id }).toString();

export function ausAnhang(text) {
  const p = new URLSearchParams(text.replace(/^#/, ''));
  const name = (p.get('name') || '').trim();
  if (!klassen.some((k) => k.id === p.get('klasse')) || pruefeName(name)) return null;
  const id = /^[a-z0-9]{6,40}$/.test(p.get('id')) ? p.get('id') : null;
  return { id, klasse: p.get('klasse'), name, hardcore: p.get('hardcore') === '1' };
}
