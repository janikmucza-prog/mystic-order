// Das Herz: rührt sich nicht, schickt Druckwellen, vor denen nur Deckung schützt, und ruft bei Verletzung Brut.
export const REICHWEITE = 10;
const PAUSE = 6;
const ANSAGE = 1.7;
const TEMPO = 5; // Felder je Sekunde
const RUFT_BEI = [0.75, 0.5, 0.25];

export function herz(m, art, k) {
  m.gerufenBei ??= 0;
  if (m.hp < m.max * (RUFT_BEI[m.gerufenBei] ?? 0)) {
    m.gerufenBei++;
    for (let n = 0; n < 3; n++) k.rufe(art.ruft);
  }
  if (m.welle != null) {
    const vorher = m.welle;
    m.welle += TEMPO * k.dt;
    if (k.abstand > vorher && k.abstand <= m.welle && k.sieht()) k.verletze(art.schaden * 2.5);
    if (m.welle > REICHWEITE) m.welle = null;
    return;
  }
  if (m.ansage > 0) {
    m.ansage -= k.dt;
    m.atk = 0.2;
    if (m.ansage <= 0) Object.assign(m, { welle: 0, takt: PAUSE });
    return;
  }
  m.takt -= k.dt;
  if (m.takt <= 0) return void Object.assign(m, { ansage: ANSAGE, weite: 1.6 });
  m.schuss = (m.schuss ?? 1.5) - k.dt;
  if (m.schuss > 0 || !k.sieht()) return;
  m.schuss = 1.8;
  k.wirf(art.wurf, art.schaden * 0.6);
}
