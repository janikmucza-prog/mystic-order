# Stellt ein Skelett in eine Haltung und zieht die Haut mit. Haltung: Drehungen und Richtungen in der Welt des Körpers:
# x zur linken Hand der Figur (im Bild von vorn rechts), y nach oben, z nach vorn.
import numpy as np


def dreh(achse, w):
    a = np.array(achse, float)
    a /= np.linalg.norm(a) + 1e-12
    k = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(w) * k + (1 - np.cos(w)) * k @ k


def dreher(neigen=0, drehen=0, kippen=0):
    """neigen: nach vorn, drehen: linke Schulter nach vorn negativ, kippen: zur linken Seite"""
    return dreh((0, 1, 0), drehen) @ dreh((1, 0, 0), neigen) @ dreh((0, 0, 1), -kippen)


def von_nach(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    c = np.cross(a, b)
    s, k = np.linalg.norm(c), a @ b
    if s < 1e-8:
        return np.eye(3) if k > 0 else dreh((1, 0, 0) if abs(a[0]) < 0.9 else (0, 1, 0), np.pi)
    return dreh(c, np.arctan2(s, k))


def stelle(knochen, h):
    """h: { 'wurzel': (3x3, Verschiebung), Knochen: 3x3 gegen den Elternknochen | ('richtung', Vektor im Elternrahmen)
    | ('punkte', von, bis in der Welt des Körpers) }. Gibt je Knochen (3x3, Verschiebung) von der Ruhe zur Haltung."""
    wr, wt = h.get('wurzel', (np.eye(3), np.zeros(3)))
    fertig = {}
    for k in knochen:
        pr, pt = fertig[k.eltern] if k.eltern else (wr, wt)
        d = h.get(k.name)
        if isinstance(d, tuple) and d[0] == 'punkte':
            r = wr @ von_nach(k.bis - k.von, np.asarray(d[2]) - d[1])
            fertig[k.name] = (r, wr @ np.asarray(d[1]) + wt - r @ k.von)
            continue
        if isinstance(d, tuple) and d[0] == 'lage':
            fertig[k.name] = (wr @ d[1], wr @ d[2] + wt)
            continue
        if isinstance(d, tuple):
            d = von_nach(k.bis - k.von, np.asarray(d[1], float))
        r = pr if d is None else pr @ d
        fertig[k.name] = (r, pr @ k.von + pt - r @ k.von)
    return fertig


def ziehe(v, w, knochen, fertig, boden=None):
    """boden: tiefer gerät nichts, es fließt dort breit"""
    aus = np.zeros_like(v)
    for i, k in enumerate(knochen):
        da = w[:, i] > 1e-3
        r, t = fertig[k.name]
        aus[da] += (v[da] @ r.T + t) * w[da, i : i + 1]
    aus /= np.maximum(1e-6, np.where(w > 1e-3, w, 0).sum(1))[:, None]
    if boden is not None:
        aus[:, 1] = np.where(aus[:, 1] < boden, np.minimum(v[:, 1], boden), aus[:, 1])
    return aus


def beuge(h, l1, l2, z, vor=(0, 0, 1)):
    """Knie zwischen Hüfte h und Knöchel z, nach vorn gebeugt. Zu weite Ziele werden herangeholt."""
    d = np.asarray(z, float) - h
    l = np.linalg.norm(d)
    r = min(l, (l1 + l2) * 0.998)
    d = d / l
    a = (l1 * l1 - l2 * l2 + r * r) / (2 * r)
    q = np.asarray(vor, float) - d * (d @ np.asarray(vor, float))
    q /= np.linalg.norm(q)
    return h + d * a + q * np.sqrt(max(0, l1 * l1 - a * a)), h + d * r
