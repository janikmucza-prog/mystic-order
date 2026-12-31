// Was über Zeit läuft: Gift, Stillstand und Fluch auf Gegnern, Segen, Aura und Zonen des Helden.
import { zustand } from './zustand.js';
import { schade } from './kampf.js';
import { lasseSegenVergehen } from './boni.js';
import { pulsiere } from './faehigkeit.js';
import { rechneZonen } from './zonen.js';

const GIFT_TAKT = 0.5;

export function lasseWirken(dt) {
  lasseSegenVergehen(dt);
  pulsiere(dt);
  rechneZonen(dt);
  for (const m of [...zustand.gegner]) {
    m.fest -= dt;
    m.fluch -= dt;
    m.schwach -= dt;
    if (!m.gift) continue;
    m.gift.rest -= dt;
    m.gift.takt -= dt;
    if (m.gift.takt <= 0) {
      m.gift.takt += GIFT_TAKT;
      schade(m, m.gift.jeSekunde * GIFT_TAKT, true);
    }
    if (m.gift.rest <= 0) m.gift = null;
  }
}
