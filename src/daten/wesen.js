// Welche Gegner sich bannen lassen und was sie als gebundene Wesen geben. Neues Wesen: hier eine Zeile, der Rest kommt aus GEGNER.
// gabe: Bonus (daten/boni.js), solange es im Gefäß ist. tat: was es auf Befehl tut, siehe spiel/taten.js.
// Endgegner und alles, was sich nicht bewegt, lässt sich nicht bannen.
export const WESEN = {
  krustling: { gabe: { eile: 5 }, tat: 'sprung' },
  kobold: { gabe: { krit: 3 }, tat: 'glut' },
  skelett: { gabe: { schutz: 3 }, tat: 'panzer' },
  brocken: { gabe: { def: 12 }, tat: 'stampfen' },
  fleischbrocken: { gabe: { leben: 6 }, tat: 'labsal' },
  matrose: { gabe: { leben: 5 }, tat: 'klage' },
  laternengeist: { gabe: { zauber: 8 }, tat: 'glut' },
  nebelqualle: { gabe: { mana: 10 }, tat: 'netz' },
  netzfischer: { gabe: { ausweichen: 4 }, tat: 'netz' },
  rippenspinne: { gabe: { tempo: 7 }, tat: 'sprung' },
  salzbrecher: { gabe: { waffe: 8 }, tat: 'stampfen' },
  schlickkriecher: { gabe: { raub: 2 }, tat: 'sprung' },
  siegelbinder: { gabe: { diener: 14 }, tat: 'panzer' },
};

// Taten: Name auf dem Knopf und was dabei geschieht
export const TATEN = {
  sprung: { name: 'Anspringen', text: 'Springt den nächsten Gegner an und reißt ihn um.' },
  stampfen: { name: 'Stampfen', text: 'Trifft alle ringsum und lässt sie erstarren.' },
  glut: { name: 'Auflodern', text: 'Schleudert Glut auf drei Gegner.' },
  netz: { name: 'Umgarnen', text: 'Hält alle in seiner Nähe fest.' },
  klage: { name: 'Klagen', text: 'Sein Klagen lähmt den Willen: Gegner schlagen schwächer.' },
  panzer: { name: 'Schützen', text: 'Stellt sich vor dich: Du erleidest kurz viel weniger Schaden.' },
  labsal: { name: 'Nähren', text: 'Gibt dir von seinem Leben.' },
};

// Worin jede Klasse ihre Wesen hält.
export const GEFAESSE = {
  glockenschmied: { name: 'Glocke', dein: 'Deine Glocke', farbe: '235,180,80' },
  gezeitenruferin: { name: 'Perle', dein: 'Deine Perle', farbe: '120,210,225' },
  dornenjaeger: { name: 'Dornenherz', dein: 'Dein Dornenherz', farbe: '150,200,80' },
  schwarmhirte: { name: 'Wabe', dein: 'Deine Wabe', farbe: '225,170,60' },
  spiegeltaenzer: { name: 'Spiegel', dein: 'Dein Spiegel', farbe: '190,210,245' },
  sternenleser: { name: 'Sternglas', dein: 'Dein Sternglas', farbe: '165,150,255' },
};
export const KETTE = { name: 'Kette', dein: 'Deine Kette', farbe: '220,205,170' }; // ohne Klasse

// Jedes Wesen hat einen Namen. Es ist mehr als ein Werkzeug
export const RUFNAMEN =
  'Ossa Grum Lirr Tem Vosk Nebb Ruul Eska Harr Mio Quell Drus Silt Yan Krah Umme Zarn Loth Pim Wrack Fenn Osk Ilm Bruu'.split(
    ' ',
  );
