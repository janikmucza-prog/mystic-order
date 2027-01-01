// Wie Gegenstände am Helden aussehen: wie lang sie sind, wo er sie hält und wie dick sie sind. Das Aussehen selbst kommt
// aus dem Bild des Gegenstands. Neuer Gegenstand = eine neue Zeile, Einzigartige erben von ihrer Art.
// Alle Längen in Körperhöhen. Waffen: haltung (siehe werkzeuge/figuren/haltungen.py), lang, griff (Stelle am Stiel, 0: Ende),
// dick (höchstens so weit steht jede Seite vor, Stiele werden von selbst rund), breit (gegen das Bild),
// geformt: zu klobig dafür, hat eine eigene 3D-Form (werkzeuge/figuren/packe_formen.py),
// paar: in jeder Hand eine, einzeln gemalt als <name>-rechts
export const WAFFEN = {
  schwert: { haltung: 'eine', lang: 0.52, griff: 0.12, dick: 0.009, breit: 1.15 },
  breit: { haltung: 'eine', lang: 0.58, griff: 0.12, dick: 0.01, breit: 1.25 },
  richt: { haltung: 'zwei', lang: 0.84, griff: 0.11, dick: 0.012, breit: 1.1 },
  axt: { haltung: 'eine', lang: 0.58, griff: 0.16, dick: 0.014, breit: 1.1 },
  spalter: { haltung: 'zwei', lang: 0.76, griff: 0.16, dick: 0.018 },
  hammer: { haltung: 'zwei', lang: 0.64, griff: 0.14, geformt: true },
  kloeppel: { haltung: 'zwei', lang: 0.64, griff: 0.16, geformt: true },
  armbrust: { haltung: 'schuss', lang: 0.5, griff: 0.16, dick: 0.022 },
  harpune: { haltung: 'schuss', lang: 0.6, griff: 0.16, dick: 0.028 },
  klingen: { haltung: 'doppel', lang: 0.5, griff: 0.13, dick: 0.008, breit: 1.1, paar: true },
  scherben: { haltung: 'doppel', lang: 0.52, griff: 0.13, dick: 0.01, breit: 1.1, paar: true },
  stab: { haltung: 'stab', lang: 1.02, griff: 0.5, dick: 0.04 },
  sternstab: { haltung: 'stab', lang: 1.08, griff: 0.48, dick: 0.04 },
};
export const ZWEIERLEI = ['schwestern']; // Paare aus zwei verschiedenen Klingen, die zweite heißt <name>-links

// woelbung: so weit steht die Mitte vor
export const SCHILDE = {
  schild: { lang: 0.36, dick: 0.014, woelbung: 0.035 },
  eisen: { lang: 0.46, dick: 0.014, woelbung: 0.045 },
  turm: { lang: 0.58, dick: 0.018, woelbung: 0.03 },
};

// gross: Breite gegen den Kopf
export const HELME = { helm: { gross: 1 }, visier: { gross: 1.04 }, laterne: { gross: 1.05 } };

// kleid: in diesem Kleid ist jede Klasse gemalt und geformt, siehe werkzeuge/figuren/gestalten/helden.py
// kraft: so stark färbt das Bild einer einzigartigen Rüstung den Rumpf um (0 bis 1)
export const RUESTUNGEN = {
  harnisch: { kleid: 'harnisch', kraft: 0.7, hell: 1.2 },
  platte: { kleid: 'platte', kraft: 0.7, hell: 1.2 },
};

// Handschuhe und Stiefel färben die Haut in der Farbe ihres Bildes. ab: hier beginnen sie am Unterarm oder Bein,
// dick: so weit stehen sie vor, hell: Helligkeit gegen das Bild, grau: so viel Farbe verliert es, sonst sieht Stahl aus wie Bronze
export const HANDSCHUHE = {
  hand: { dick: 0.004, ab: 0.6, hell: 0.9, grau: 0.25 },
  faust: { dick: 0.008, ab: 0.3, hell: 1.3, grau: 0.85 },
};
export const STIEFEL = {
  stiefel: { dick: 0.004, ab: 0.35, hell: 0.9, grau: 0.25 },
  schienen: { dick: 0.008, ab: 0.05, hell: 1.3, grau: 0.85 },
};
