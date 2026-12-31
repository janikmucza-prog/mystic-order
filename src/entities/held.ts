// Einzige Stelle, an der Charakterwerte entstehen. Anzeige und Kampf lesen nur hier.
import klassen from '../../data/klassen.json';
import fertigkeiten from '../../data/fertigkeiten.json';
import type { Spielstand } from './typen';

export function werte(s: Spielstand) {
  const k = klassen[s.klasse];
  const a = { ...s.attribute };
  let verteidigung = 0;
  let leben = 0;
  for (const it of Object.values(s.angelegt)) {
    if (!it) continue;
    verteidigung += it.verteidigung ?? 0;
    for (const [name, wert = 0] of Object.entries(it.bonus)) {
      if (name === 'leben') leben += wert;
      else if (name === 'verteidigung') verteidigung += wert;
      else a[name as keyof typeof a] += wert;
    }
  }
  const stufen = s.stufe - 1;
  return {
    ...a,
    maxLeben: k.leben + (a.vit - k.attribute.vit) * k.lebenProVit + stufen * k.lebenProStufe + leben,
    maxMana: k.mana + (a.ene - k.attribute.ene) * k.manaProEne + stufen * k.manaProStufe,
    angriffswert: a.ges * 5,
    verteidigung: Math.floor(a.ges * 0.25) + verteidigung,
    schaden: s.angelegt.haupthand?.schaden ?? ([1, 2] as [number, number]),
    prozent: a.str / 100 + (s.grundton ? fertigkeiten.liste.grundton.schadensbonus : 0),
    block: s.angelegt.nebenhand ? k.blockGrund + a.ges / 400 : 0,
  };
}

export function begrenze(s: Spielstand): void {
  const w = werte(s);
  s.leben = Math.min(s.leben, w.maxLeben);
  s.mana = Math.min(s.mana, w.maxMana);
}
