# Skelett einer Figur: Gelenke im Körper und wie stark jeder Knochen die Haut mitnimmt.
# Der Weg vom Knochen zur Haut wird durch das Innere des Körpers gemessen, so klebt kein Arm am Rumpf.
import numpy as np
from scipy import ndimage, sparse
from scipy.spatial import cKDTree

VOX = 0.022


def tiefe(v, x, y, r=0.035):
    """Mitte des Körpers an der Stelle (x, y), von vorn gesehen"""
    nah = v[np.hypot(v[:, 0] - x, v[:, 1] - y) < r]
    return float((nah[:, 2].min() + nah[:, 2].max()) / 2) if len(nah) else 0.0


class Knochen:
    def __init__(self, name, eltern, von, bis, dick=1.0, starr=False, raum=None):
        self.name, self.eltern, self.von, self.bis = name, eltern, np.array(von, float), np.array(bis, float)
        self.dick, self.starr = dick, starr
        self.raum = raum  # ((x von, bis), (y von, bis), (z von, bis)): alles darin gehört fest zu diesem Knochen


def haut(v, f, knochen):
    """Gewichte je Punkt und Knochen"""
    lo = v.min(0) - 3 * VOX
    form = np.ceil((v.max(0) - lo) / VOX).astype(int) + 4
    voll = np.zeros(form, bool)
    m = np.concatenate([v, v[f].mean(1)])
    voll[tuple(((m - lo) / VOX).round().astype(int).T)] = True
    voll = ndimage.binary_fill_holes(ndimage.binary_closing(voll, iterations=1) | voll)
    orte = np.argwhere(voll)
    nr = np.full(form, -1)
    nr[tuple(orte.T)] = np.arange(len(orte))
    zeilen, spalten, weiten = [], [], []
    for d in [(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1) if (a, b, c) > (0, 0, 0)]:
        ziel = nr[tuple((orte + d).T)]
        da = ziel >= 0
        zeilen.append(np.flatnonzero(da)), spalten.append(ziel[da]), weiten.append(
            np.full(da.sum(), np.linalg.norm(d) * VOX)
        )
    n = len(orte)
    netz = sparse.coo_matrix((np.concatenate(weiten), (np.concatenate(zeilen), np.concatenate(spalten))), (n, n)).tocsr()
    raum = orte * VOX + lo
    baum = cKDTree(raum)
    ort = baum.query(v)[1]
    weg = []
    for k in knochen:
        t = np.linspace(0, 1, max(2, int(np.linalg.norm(k.bis - k.von) / VOX) + 1))[:, None]
        start = np.unique(baum.query(k.von + (k.bis - k.von) * t)[1])
        d = sparse.csgraph.dijkstra(netz, directed=False, indices=start, min_only=True)
        # Quer zum Knochen zählt die gerade Strecke, sonst wird die Haut stufig
        l = k.bis - k.von
        u = np.clip((v - k.von) @ l / max(1e-9, l @ l), 0, 1)
        gerade = np.linalg.norm(v - k.von - u[:, None] * l, axis=1)
        d = d[ort]
        weg.append(np.where(np.isfinite(d), np.maximum(gerade, d - 2 * VOX), 9.0) / k.dick)
    d = np.stack(weg, 1)
    w = 1 / (d + 0.012) ** 4
    erster = d.argmin(1)
    for i, k in enumerate(knochen):
        if k.starr:
            w[erster == i] = np.eye(len(knochen))[i]
            w[erster != i, i] = 0
    w /= w.sum(1, keepdims=True)
    e = np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]
    a = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v), len(v))).tocsr()
    a = a + a.T
    a = sparse.diags(1 / np.maximum(1, np.asarray(a.sum(1)).ravel())) @ a
    for _ in range(12):
        w = 0.5 * w + 0.5 * (a @ w)
    for i, k in enumerate(knochen):
        if k.raum is not None:
            for r in k.raum if isinstance(k.raum, list) else [k.raum]:
                if len(r) == 3 and np.ndim(r[2]) == 0:  # (von, bis, Abstand): alles nah an dieser Linie
                    a, b = np.array(r[0]), np.array(r[1]) - r[0]
                    u = np.clip((v - a) @ b / (b @ b), 0, 1)[:, None]
                    w[np.linalg.norm(v - a - u * b, axis=1) < r[2]] = np.eye(len(knochen))[i]
                    continue
                drin = np.all([(v[:, a] >= r[a][0]) & (v[:, a] <= r[a][1]) for a in range(3)], 0)
                w[drin] = np.eye(len(knochen))[i]
    return (w / w.sum(1, keepdims=True)).astype('f4')


def reisse(v, u, f, weit=2.6):
    """Ohne die Dreiecke, die eine Haltung zu langen Häuten zwischen zwei Gliedern zieht"""
    lang = lambda p: np.max([np.linalg.norm(p[f[:, a]] - p[f[:, b]], axis=1) for a, b in ((0, 1), (1, 2), (2, 0))], 0)
    return f[lang(u) < weit * np.maximum(lang(v), 0.004)]
