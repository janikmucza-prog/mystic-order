# Berechnet nahtlose Böden und Wände der ausgefallenen Orte aus Rauschen und Rissmustern.
# Aufruf im Projektordner: python3 werkzeuge/male-boden.py [name ...]   (braucht Pillow, numpy, scipy)
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree

N = 512
X, Y = np.meshgrid(np.arange(N), np.arange(N))


def rausch(samen, haerte=1.6, quer=(1, 1)):
    """Nahtloses Wolkenrauschen, 0 bis 1. Kleinere Härte ergibt feineres Korn."""
    f = np.fft.fft2(np.random.default_rng(samen).normal(size=(N, N)))
    k = np.hypot(np.fft.fftfreq(N)[:, None] * quer[1], np.fft.fftfreq(N)[None] * quer[0])
    k[0, 0] = 1
    f = f / k**haerte
    f[0, 0] = 0
    r = np.real(np.fft.ifft2(f))
    lo, hi = np.percentile(r, (1, 99))
    return np.clip((r - lo) / (hi - lo), 0, 1)


def zellen(samen, anzahl, verzug=0.0):
    """Abstand zur Zellgrenze und Zellnummer, nahtlos."""
    z = np.random.default_rng(samen)
    p = z.uniform(0, N, (anzahl, 2))
    alle = np.concatenate([p + (a, b) for a in (-N, 0, N) for b in (-N, 0, N)])
    ort = np.stack([X + (rausch(samen + 1, 1.9) - 0.5) * verzug, Y + (rausch(samen + 2, 1.9) - 0.5) * verzug], -1)
    d, i = cKDTree(alle).query(ort, k=2)
    return d[..., 1] - d[..., 0], z.uniform(0, 1, anzahl)[i[..., 0] % anzahl]


def licht(h, staerke):
    """Seitenlicht von links oben auf ein Höhenbild."""
    h = np.pad(h, 8, mode='wrap')
    return np.clip(1 + (nd.sobel(h, 1) + nd.sobel(h, 0))[8:-8, 8:-8] * staerke, 0.25, 1.9)


def farbe(wert, stufen):
    """Farbverlauf: stufen = [(Wert, (r, g, b)), ...]"""
    w = [s[0] for s in stufen]
    return np.stack([np.interp(wert, w, [s[1][c] for s in stufen]) for c in range(3)], -1)


def kruste():
    """Salzkruste in Schollen, in den Rissen steht Sole."""
    d, nr = zellen(4, 46, 60)
    d2, _ = zellen(9, 260, 30)
    fein = rausch(1, 1.1)
    h = np.minimum(d / 14, 1) * 0.8 + np.minimum(d2 / 6, 1) * 0.12 + fein * 0.35 + nr * 0.2
    b = farbe(np.clip(rausch(3) * 0.6 + nr * 0.4, 0, 1), [(0, (92, 90, 84)), (0.5, (138, 137, 130)), (1, (176, 176, 170))])
    b *= licht(h, 0.5)[..., None] * (0.62 + 0.38 * np.minimum(d2 / 5, 1))[..., None]
    riss = np.clip(1 - d / 5, 0, 1)[..., None]
    return b * (1 - riss) + np.array((16, 58, 56)) * riss


def strand():
    """Nasser schwarzer Sand mit Wellenrippen, Muschelbruch und Tang."""
    w = rausch(11, 2.2)
    rippen = np.sin((Y / N * 14 + w * 3.2) * 2 * np.pi) * 0.5 + 0.5
    h = rippen * 0.5 + rausch(12, 0.8) * 0.5
    b = farbe(rausch(13), [(0, (30, 31, 33)), (0.6, (52, 52, 52)), (1, (78, 75, 70))]) * licht(h, 0.35)[..., None]
    z = np.random.default_rng(5)
    for _ in range(170):
        x, y, r = *z.integers(0, N, 2), z.uniform(1, 3.2)
        m = ((X - x + N / 2) % N - N / 2) ** 2 + (((Y - y + N / 2) % N - N / 2) * 1.6) ** 2 < r * r
        b[m] = b[m] * 0.3 + np.array((150, 146, 132)) * z.uniform(0.4, 0.8)
    tang = np.clip((rausch(17, 1.5, (1, 3)) - 0.72) * 6, 0, 1)[..., None]
    return b * (1 - tang * 0.75) + np.array((20, 26, 14)) * tang * 0.75


def wald():
    """Fauler Waldboden: Wurzeln, Laub und Moos."""
    laub, nr = zellen(21, 1500, 26)
    wurzel = np.abs(rausch(22, 1.9) - 0.5)
    wurzel = np.clip(1 - wurzel / 0.022, 0, 1) * (rausch(23) > 0.45)
    wurzel = nd.gaussian_filter(wurzel, 1.6, mode='wrap')
    h = np.minimum(laub / 5, 1) * 0.3 * nr + rausch(24, 1.0) * 0.4 + wurzel * 1.6
    b = farbe(nr, [(0, (27, 23, 18)), (0.5, (46, 37, 26)), (0.85, (62, 50, 33)), (1, (84, 62, 36))])
    moos = np.clip((rausch(25) - 0.55) * 5, 0, 1)[..., None]
    b = b * (1 - moos * 0.8) + farbe(rausch(26, 0.9), [(0, (22, 30, 15)), (1, (58, 68, 34))]) * moos * 0.8
    b = b * (1 - wurzel[..., None]) + np.array((66, 54, 42)) * wurzel[..., None]
    return b * licht(h, 0.4)[..., None]


def leib():
    """Feuchte Haut mit Adern und Poren."""
    w = rausch(31, 1.9)
    ader = np.clip(1 - np.abs(rausch(32, 1.8) - 0.5) / 0.03, 0, 1) + 0.6 * np.clip(1 - np.abs(rausch(33, 1.6) - 0.5) / 0.018, 0, 1)
    ader = nd.gaussian_filter(np.clip(ader, 0, 1), 2, mode='wrap')
    pore, nr = zellen(34, 420, 24)
    h = w * 2.2 + ader * 0.9 + np.minimum(pore / 7, 1) * 0.35 + rausch(35, 1) * 0.15
    b = farbe(np.clip(w * 0.7 + nr * 0.3, 0, 1), [(0, (38, 13, 16)), (0.5, (72, 26, 26)), (1, (112, 52, 44))])
    b = b * (1 - ader[..., None] * 0.7) + np.array((40, 12, 34)) * ader[..., None] * 0.7
    li = licht(h, 0.42)
    return b * li[..., None] + (np.clip(li - 1.35, 0, 1) * 90)[..., None]


def sole():
    """Dunkle Lauge mit trägen Schlieren, für alles, was unter den Wegen liegt."""
    w = np.abs(rausch(51, 1.8) - 0.5) * 2
    s = np.clip(1 - w / 0.16, 0, 1) ** 2 * rausch(52)
    return farbe(rausch(53), [(0, (4, 12, 14)), (1, (10, 32, 34))]) + s[..., None] * np.array((40, 120, 108))


def planken():
    """Verwitterte Bohlen der Pfahlsiedlung: versetzte Stöße, Nägel, Salzränder und dunkle Fugen."""
    z = np.random.default_rng(61)
    breit, lang = 32, 256
    reihe = X // breit
    stoss = z.integers(0, 8, N // breit) * 32
    laengs = (Y + stoss[reihe]) % N
    nr = z.uniform(0, 1, (N // breit, N // lang))[reihe, laengs // lang]
    u, v = X % breit, laengs % lang
    rand = np.minimum(np.minimum(u, breit - 1 - u), np.minimum(v, lang - 1 - v) * 1.4)
    maser = rausch(62, 1.3, (0.12, 1.6))
    adern = np.sin((maser * 9 + u / breit * 5 + nr * 20) * 2 * np.pi) * 0.5 + 0.5
    h = np.minimum(rand / 3.5, 1) * 1.3 + adern * 0.22 + maser * 0.5 + nr * 0.35
    b = farbe(np.clip(nr * 0.55 + maser * 0.45, 0, 1), [(0, (40, 36, 31)), (0.45, (68, 60, 50)), (0.8, (92, 83, 70)), (1, (112, 104, 90))])
    b *= (0.72 + 0.28 * adern)[..., None] * licht(h, 0.42)[..., None]
    moos = np.clip((rausch(63) - 0.62) * 4, 0, 1)[..., None] * 0.55
    b = b * (1 - moos) + np.array((38, 46, 28)) * moos
    salz = np.clip((rausch(64, 1.4) - 0.8) * 5, 0, 1)[..., None] * 0.5
    b = b * (1 - salz) + np.array((150, 150, 142)) * salz
    for q in (6, breit - 7):
        nagel = np.hypot(u - q, np.minimum(v, lang - v) - 9)
        b *= np.clip(nagel / 3, 0.25, 1)[..., None]
    return b * np.clip(rand / 2, 0.12, 1)[..., None]


def hoehle():
    """Festgetretene Erde der Höhlen: Fels schaut durch, dazwischen Steinchen."""
    stein, nr = zellen(71, 170, 46)
    w = rausch(72, 1.8)
    fels = np.clip((rausch(73) - 0.5) * 5, 0, 1)
    h = w * 1.1 + rausch(74, 1.0) * 0.45 + fels * np.minimum(stein / 7, 1) * (0.5 + nr * 0.6)
    b = farbe(np.clip(w * 0.7 + rausch(75, 0.9) * 0.3, 0, 1), [(0, (38, 31, 26)), (0.5, (62, 51, 42)), (1, (88, 74, 61))])
    grau = farbe(nr, [(0, (52, 49, 47)), (1, (92, 87, 82))]) * (0.45 + 0.55 * np.minimum(stein / 4, 1))[..., None]
    b = b * (1 - fels[..., None] * 0.8) + grau * fels[..., None] * 0.8
    z = np.random.default_rng(76)
    for _ in range(240):
        x, y, r = *z.integers(0, N, 2), z.uniform(1.2, 4)
        dx, dy = (X - x + N / 2) % N - N / 2, (Y - y + N / 2) % N - N / 2
        b[(dx - 1.5) ** 2 + (dy - 1.5) ** 2 < r * r] *= 0.45
        b[dx**2 + dy**2 < r * r] = np.array((104, 96, 88)) * z.uniform(0.6, 1.05)
    return b * licht(h, 0.4)[..., None]


def asche():
    """Fast weiße Asche in weichen Wehen, darin verkohlte Krümel."""
    w = rausch(81, 2.1)
    wehe = np.sin((X / N * 5 + Y / N * 3 + w * 2.6) * 2 * np.pi) * 0.5 + 0.5
    h = wehe * 0.5 + w * 0.9 + rausch(82, 0.7) * 0.22
    b = farbe(np.clip(wehe * 0.35 + w * 0.65, 0, 1), [(0, (104, 101, 99)), (0.5, (142, 138, 134)), (1, (182, 177, 171))])
    kohle = np.clip((rausch(83, 0.8) - 0.8) * 6, 0, 1)[..., None]
    b = b * (1 - kohle * 0.75) + np.array((34, 31, 30)) * kohle * 0.75
    return b * licht(h, 0.3)[..., None]


def felswand():
    """Gewachsener Fels: schräge Bänke, Kanten und tiefe Spalten."""
    grob, nr = zellen(91, 34, 90)
    fein, nr2 = zellen(92, 190, 44)
    bank = np.sin((Y / N * 6 + rausch(93, 2.0) * 2.2 + nr * 0.6) * 2 * np.pi) * 0.5 + 0.5
    h = np.minimum(grob / 16, 1) * 1.1 + nr * 1.2 + np.minimum(fein / 8, 1) * 0.4 + nr2 * 0.4 + bank * 0.6 + rausch(94, 1.0) * 0.4
    b = farbe(np.clip(nr2 * 0.4 + rausch(95) * 0.6, 0, 1), [(0, (52, 46, 42)), (0.6, (84, 76, 69)), (1, (112, 103, 94))])
    return b * licht(h, 0.34)[..., None] * (0.4 + 0.6 * np.minimum(grob / 9, 1))[..., None]


TEXTUREN = {
    'boden-hoehle': hoehle,
    'boden-asche': asche,
    'mauer-fels': felswand,
    'boden-kruste': kruste,
    'boden-strand': strand,
    'boden-wald': wald,
    'boden-leib': leib,
    'sole': sole,
    'boden-planken': planken,
}

if __name__ == '__main__':
    for name, male in TEXTUREN.items():
        if len(sys.argv) < 2 or name in sys.argv:
            Image.fromarray(np.clip(male(), 0, 255).astype('uint8')).save(f'bilder/texturen/{name}.webp', quality=84)
