# Die vier Ansichten eines Helden: vorn, rechts, hinten, links. Sie liegen nebeneinander auf einem Blatt, davon malt das Spiel
# die Farben ab. Hier steht, wo ein Punkt des Körpers auf seiner Ansicht liegt und wie gut er dort zu sehen ist.
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.optimize import minimize

from raster import blick, mische, normalen, raster

AZIMUT = [0, np.pi / 2, np.pi, -np.pi / 2]  # so weit dreht sich der Körper nach rechts
STEIL = [0, 0.15, 0, 0.15]  # die Seiten zeigen sich leicht von oben, sonst fehlen die Schultern
BREIT, HOCH = 512, 768  # eine Ansicht in Bildpunkten
LUFT = 0.94  # Anteil der Höhe, den der Körper füllt
ABSTAND = [5, 17, 9, 17]  # so viele Bildpunkte neben einer Hand oder Kante gilt das Gemalte dahinter nicht


def lage(v, nr):
    """Orte auf der Ansicht: x, y nach unten, Tiefe (groß ist nah)"""
    p = blick(v, AZIMUT[nr], STEIL[nr])
    b0, b1 = p.min(0), p.max(0)
    m = min(HOCH * LUFT / (b1[1] - b0[1]), BREIT * LUFT / (b1[0] - b0[0]))
    x = (p[:, 0] - (b0[0] + b1[0]) / 2) * m + BREIT / 2
    return np.stack([x, ((b0[1] + b1[1]) / 2 - p[:, 1]) * m + HOCH / 2, p[:, 2] * m], 1)


def zeige(v, f, c, nr):
    """Malt den Körper in einer Ansicht mit ruhigem Licht, als Vorlage zum Übermalen"""
    _, d, anteil = raster(lage(v, nr) * 2, f, BREIT * 2, HOCH * 2)
    w, da = mische(np.c_[c, blick(normalen(v, f), AZIMUT[nr], STEIL[nr])], f, d, anteil)
    licht = 0.45 + 0.65 * np.clip(w[..., 3:] @ [0.0, 0.45, 0.89], 0, 1)
    o = np.where(da[..., None], w[..., :3] * licht[..., None], 0.55)
    return Image.fromarray((o.reshape(HOCH, 2, BREIT, 2, 3).mean((1, 3)).clip(0, 1) * 255).astype('u1'))


def passe_ein(v, f, bild, nr):
    """Schiebt und streckt die Lage ein wenig, bis der Umriss auf dem Gemalten liegt. Gibt Orte im Bild und den Fehler"""
    k, rand = 4, 20  # gesucht wird klein
    ziel = (
        np.asarray(Image.fromarray((bild[..., 3] * 255).astype('u1')).resize((bild.shape[1] // k, bild.shape[0] // k))) > 110
    )
    ziel = np.pad(ziel, rand)
    p = lage(v, nr)
    ys, xs = np.nonzero(bild[..., 3] > 0.5)
    b0, b1 = p[:, :2].min(0), p[:, :2].max(0)
    m = np.array([np.ptp(xs), np.ptp(ys)]) / (b1 - b0)
    start = [m[0], m[1], (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, 0.0]

    def lege(w):
        q = p - [*(b0 + b1) / 2, 0]
        return np.stack([q[:, 0] * w[0] + w[2] + w[4] * q[:, 1], q[:, 1] * w[1] + w[3], q[:, 2] * (w[0] + w[1]) / 2], 1)

    def fehler(w):
        u = raster(lege(w) / k + [rand, rand, 0], f, ziel.shape[1], ziel.shape[0])[1] >= 0
        return 1 - (u & ziel).sum() / max(1, (u | ziel).sum())

    ecken = np.array([start] * 6) + np.vstack([np.zeros(5), np.diag([0.04, 0.03, 8, 8, 0.03])])
    r = minimize(fehler, start, method='Nelder-Mead', options=dict(initial_simplex=ecken, maxiter=120))
    return lege(r.x), r.fun


def sicht(v, f, nr, p):
    """Vertrauen je Punkt: 1, wo die Ansicht gerade darauf schaut, 0, wo etwas davor liegt"""
    rand = 30
    q = (p + [rand, rand, 0]) * 2
    breit, hoch = int(q[:, 0].max()) + 2 * rand, int(q[:, 1].max()) + 2 * rand
    tiefe = raster(q, f, breit, hoch)[0]
    x, y = (q[:, a].round().astype(int).clip(0, g - 1) for a, g in ((0, breit), (1, hoch)))
    frei = q[:, 2] > ndimage.maximum_filter(tiefe, 3)[y, x] - 9
    davor = ndimage.maximum_filter(tiefe, 4 * ABSTAND[nr] + 1)[y, x] - q[:, 2]  # sonst färbt die Hand auf den Mantel ab
    frei &= davor < 0.045 * np.ptp(q[:, 1])
    n = blick(normalen(v, f), AZIMUT[nr], STEIL[nr])
    return np.clip((n[:, 2] - 0.1) / 0.6, 0, 1) * frei


def schatten(v, f, strahlen=72):
    """Wie viel Himmel jeder Punkt sieht, 0 bis 1: dunkel werden Falten, Achseln und was unter Platten liegt"""
    n = normalen(v, f)
    k = np.arange(strahlen) + 0.5
    hoch, dreh = 1 - 1.55 * k / strahlen, np.pi * (1 + 5**0.5) * k  # vor allem von oben, wenig von unten
    mitte, mass = (v.min(0) + v.max(0)) / 2, 340 / np.ptp(v, 0).max()
    summe, voll = np.zeros(len(v)), np.zeros(len(v))
    for h, d in zip(hoch, dreh):
        p = blick(v - mitte, d, np.arcsin(h)) * mass
        q = np.stack([p[:, 0] + 256, 256 - p[:, 1], p[:, 2]], 1)
        t = raster(q, f, 512, 512)[0]
        x, y = q[:, 0].round().astype(int).clip(0, 511), q[:, 1].round().astype(int).clip(0, 511)
        w = np.clip(blick(n, d, np.arcsin(h))[:, 2], 0, 1)
        voll += w
        summe += w * (q[:, 2] > t[y, x] - 3.5)
    return summe / np.maximum(voll, 1e-6)
