// Was über Zeit läuft: Gift, Stillstand und Fluch auf Gegnern, Stärkung und Schutz auf dem Helden.
import { zustand } from './zustand.js';
import { schade } from './kampf.js';

const GIFT_TAKT = 0.5;

export function lasseWirken(dt) {
  zustand.staerke = Math.max(0, zustand.staerke - dt);
  zustand.schutz = Math.max(0, zustand.schutz - dt);
  for (const m of [...zustand.gegner]) {
    m.fest -= dt;
    m.fluch -= dt;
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
