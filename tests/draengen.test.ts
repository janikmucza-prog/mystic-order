// Gegner weichen einander aus.
import { expect, test } from 'vitest';
import { draenge } from '../src/ai/draengen';
import { abstand } from '../src/core/mathe';
import { neuesSpiel } from '../src/spiel/neu';

test('Zwei Gegner auf demselben Fleck trennen sich', () => {
  const s = neuesSpiel(3);
  s.monster = s.monster.slice(0, 2);
  const [a, b] = s.monster;
  for (const m of s.monster) Object.assign(m, { x: s.held.x, y: s.held.y, wach: true });
  for (let i = 0; i < 40; i++) draenge(s);
  expect(abstand(a, b)).toBeGreaterThan(0.4);
});
