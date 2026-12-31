// Alle Gegenstände. Neuer Gegenstand = eine neue Zeile in GRUND. skala: welches Attribut den Waffenschaden erhöht (sonst str).
export const FARBE_SELTENHEIT = ['#d8d4c8', '#7f9cff', '#e8d26a']; // normal, magisch, selten
export const FARBE_GOLD = '#e0c65a';

export const PLATZNAME = {
  helm: 'Helm',
  amulet: 'Amulett',
  weapon: 'Waffe',
  armor: 'Rüstung',
  shield: 'Schild',
  gloves: 'Handschuhe',
  ring1: 'Ring',
  boots: 'Stiefel',
  ring2: 'Ring',
};
export const PLAETZE = Object.keys(PLATZNAME);

export const GRUND = {
  schwert: { icon: 'hieb', n: 'Kurzschwert', slot: 'weapon', dmg: [6, 11] },
  breit: { icon: 'hieb', n: 'Breitschwert', slot: 'weapon', dmg: [9, 15] },
  axt: { icon: 'axt', n: 'Kriegsaxt', slot: 'weapon', dmg: [7, 19] },
  hammer: { icon: 'hammer', n: 'Glockenhammer', slot: 'weapon', dmg: [7, 13] },
  armbrust: { icon: 'armbrust', n: 'Jagdarmbrust', slot: 'weapon', dmg: [6, 12], skala: 'dex' },
  klingen: { icon: 'klingen', n: 'Spiegelklingen', slot: 'weapon', dmg: [5, 9], skala: 'dex' },
  stab: { icon: 'stab', n: 'Ritualstab', slot: 'weapon', dmg: [4, 8] },
  schild: { icon: 'schild', n: 'Holzschild', slot: 'shield', def: 8 },
  eisen: { icon: 'schild', n: 'Eisenschild', slot: 'shield', def: 14 },
  helm: { icon: 'helm', n: 'Eisenhelm', slot: 'helm', def: 6 },
  harnisch: { icon: 'armor', n: 'Kettenhemd', slot: 'armor', def: 18 },
  platte: { icon: 'armor', n: 'Plattenpanzer', slot: 'armor', def: 30 },
  hand: { icon: 'gloves', n: 'Lederhandschuhe', slot: 'gloves', def: 3 },
  stiefel: { icon: 'boots', n: 'Lederstiefel', slot: 'boots', def: 4 },
  ring: { icon: 'ring', n: 'Ring', slot: 'ring', min: 1 },
  amulett: { icon: 'amulet', n: 'Amulett', slot: 'amulet', min: 1 },
  trank: { icon: 'trank', n: 'Heiltrank', use: 'heal' },
  mana: { icon: 'mana', n: 'Manatrank', use: 'mana' },
  rolle: { icon: 'rolle', n: 'Portalrolle', use: 'portal' },
  juwel: { icon: 'juwel', n: 'Saphir' },
};

// [Wert, Anzeigename, Namenszusatz, von, bis]
export const ZUSAETZE = [
  ['str', 'Stärke', 'des Bären', 2, 7],
  ['dex', 'Geschick', 'der Katze', 2, 7],
  ['vit', 'Vitalität', 'des Ochsen', 2, 8],
  ['ene', 'Energie', 'der Eule', 3, 9],
  ['life', 'Leben', 'der Kraft', 8, 25],
  ['def', 'Verteidigung', 'der Wacht', 4, 14],
];
