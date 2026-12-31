// Sprenger: schwebt heran, glüht sichtbar auf und zerspringt. Rechtzeitig weggehen oder vorher besiegen.
const WEITE = 1.9;
const ANSAGE = 1.1;

export function sprenger(m, art, k) {
  if (m.ansage > 0) {
    m.ansage -= k.dt;
    m.atk = 0.2;
    if (m.ansage > 0) return;
    k.effekt('kaltlicht');
    if (k.abstand < WEITE) k.verletze(art.schaden);
    k.vergehe();
  } else if (k.abstand < 1.3) Object.assign(m, { ansage: ANSAGE, weite: WEITE });
  else k.gehe(1);
}
