"""Zerschneidet eine Sammelaufnahme in einzelne Sprechzeilen und trägt sie ins Manifest ein.

Aufruf:  python3 tools/cut_voice.py aufnahme.mp3 zeiten.json
Braucht: ffmpeg, pip install numpy

zeiten.json: [[Text, Anfang, Ende], ...] in Sekunden, in der Reihenfolge der Aufnahme.
Die Zeiten kommen aus den Wortzeiten von ElevenLabs und dürfen etwas ungenau sein:
geschnitten wird an der leisesten Stelle zwischen zwei Zeilen.

Es geht auch nur mit den Texten: [Text, Text, ...]. Dann sucht das Werkzeug die Grenzen selbst
(lange Pausen, dazu passende Sprechdauer) und druckt die gefundenen Anfänge zum Vergleichen.
"""
import json, pathlib, subprocess, sys
import numpy as np

VOICE = pathlib.Path(__file__).resolve().parent.parent / "voice"
SR, HOP = 44100, 441            # 10-ms-Raster
STILL = 10 ** (-42 / 20)        # darunter gilt es als Stille
LAUT, SPITZE = 10 ** (-17 / 20), 10 ** (-1.5 / 20)   # Ziel-Lautheit, höchste Spitze

def lade(f):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)

def pegel(x):
    n = len(x) // HOP
    return np.sqrt((x[:n * HOP].reshape(n, HOP) ** 2).mean(1))

def grenzen(p, texte):
    """Wählt aus allen Pausen die len(texte)-1 aus, die am besten zu Pausenlänge und Textlänge passen."""
    laut = np.flatnonzero(p > STILL)
    luecken = [(a + 1, b) for a, b in zip(laut, laut[1:]) if b - a > 12]
    starts, enden = [laut[0]] + [b for _, b in luecken], [a for a, _ in luecken] + [laut[-1] + 1]
    n, m = len(texte), len(starts)
    if m < n: sys.exit(f"Nur {m} Abschnitte für {n} Zeilen gefunden")
    laenge = np.array([len(t) + 4 * sum(t[:-1].count(c) for c in ".!?,") + 4 for t in texte], float)
    tempo = sum(e - s for s, e in zip(starts, enden)) / laenge.sum()
    def kosten(i, a, b):    # Zeile i = Abschnitte a..b
        k = 6 * np.log((enden[b] - starts[a]) / (laenge[i] * tempo)) ** 2
        return k - (min(starts[b + 1] - enden[b], 80) / 25 if b + 1 < m else 0)
    best = {(-1, -1): (0, None)}
    for i in range(n):
        for b in range(i, m - (n - 1 - i)):
            opt = [(best[i - 1, a - 1][0] + kosten(i, a, b), a) for a in range(i, b + 1) if (i - 1, a - 1) in best]
            if opt: best[i, b] = min(opt)
    out, b = [], m - 1
    for i in range(n - 1, -1, -1):
        a = best[i, b][1]; out.append([texte[i], starts[a] / 100, enden[b] / 100]); b = a - 1
    return out[::-1]

def main(audio, zeiten):
    x, zeilen = lade(audio), json.loads(pathlib.Path(zeiten).read_text(encoding="utf-8"))
    nummer = {l["t"]: i for i, l in enumerate(json.loads((VOICE / "lines.json").read_text(encoding="utf-8")), 1)}
    p = pegel(x)
    if isinstance(zeilen[0], str): zeilen = grenzen(p, zeilen)
    fehlt = [t for t, _, _ in zeilen if t not in nummer]
    if fehlt: sys.exit(f"Nicht in lines.json: {fehlt}")
    mf = VOICE / "manifest.json"
    manifest = json.loads(mf.read_text(encoding="utf-8")) if mf.exists() else {}

    glatt = np.convolve(p, np.ones(9) / 9, "same")
    cuts = [0]
    for (_, _, ende), (_, anfang, _) in zip(zeilen, zeilen[1:]):
        a, b = int(ende * 100) - 10, int(anfang * 100) + 5
        cuts.append(a + int(glatt[a:b].argmin()))
    cuts.append(len(p))

    for (t, _, _), a, b in zip(zeilen, cuts, cuts[1:]):
        laut = np.flatnonzero(p[a:b] > STILL)
        if not len(laut): sys.exit(f"Nur Stille: {t}")
        von, bis = max(a, a + laut[0] - 5), min(b, a + laut[-1] + 13)
        y = x[von * HOP:bis * HOP].copy()
        q = pegel(y); q = q[q > STILL]
        y *= min(LAUT / np.sqrt((q ** 2).mean()), SPITZE / np.abs(y).max())
        r = HOP * 2
        y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
        datei = manifest.get(t) or f"{nummer[t]:03d}.mp3"
        # Nummern verschieben sich, wenn lines.json sich ändert: nie die Datei einer anderen Zeile überschreiben
        k = 1
        while any(d == datei and s != t for s, d in manifest.items()):
            k += 1; datei = f"{nummer[t]:03d}-{k}.mp3"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-b:a", "96k", str(VOICE / datei)], input=y.tobytes(), check=True)
        manifest[t] = datei
        print(f"{datei}  ab {(a + laut[0]) / 100:6.2f}  {len(y) / SR:4.2f}s  {t}")
    mf.write_text(json.dumps(dict(sorted(manifest.items(), key=lambda e: e[1])), ensure_ascii=False, indent=0) + "\n", encoding="utf-8")

main(*sys.argv[1:])
