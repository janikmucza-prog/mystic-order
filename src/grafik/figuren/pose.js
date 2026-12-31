// Körperhaltung für Stehen, Laufen (8 Bilder) und Schlagen (6 Bilder).

export function pose(m, walk, atk) {
  const { legs, arms, chest, body } = m.userData,
    a = walk < 0 ? 0 : (walk / 8) * 6.283,
    moving = walk >= 0;
  legs.forEach((l, n) => {
    const q = a + n * Math.PI;
    l[0].rotation.x = moving ? Math.sin(q) * 0.6 : n ? -0.08 : 0.1;
    l[1].rotation.x = moving ? 0.1 + Math.max(0, -Math.cos(q)) * 1.05 : 0.08;
    l[2].rotation.x = -(l[0].rotation.x + l[1].rotation.x) * 0.7;
  });
  arms.forEach((r, n) => {
    r[0].rotation.x = moving ? Math.sin(a + n * Math.PI) * -0.4 : -0.08;
    r[1].rotation.x = -0.45;
  });
  body.rotation.y = moving ? Math.sin(a) * 0.09 : 0;
  body.position.y = m.userData.base + (moving ? Math.abs(Math.cos(a)) * 0.05 : 0);
  chest.rotation.y = 0;
  if (atk) {
    const p = 1 - atk / 6;
    arms[0][0].rotation.x = -2.7 + p * 2.6;
    arms[0][1].rotation.x = -0.9 + p * 0.7;
    chest.rotation.y = -0.6 + p * 1.1;
  }
}
