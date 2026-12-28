"""Zerschneidet eine Sammelaufnahme in einzelne Sprechzeilen und trägt sie ins Manifest ein.

Aufruf:  python3 tools/cut_voice.py aufnahme.mp3 zeiten.json
Braucht: ffmpeg, pip install numpy

zeiten.json: [[Text, Anfang, Ende], ...] in Sekunden, in der Reihenfolge der Aufnahme.
Die Zeiten kommen aus den Wortzeiten von ElevenLabs und dürfen etwas ungenau sein:
geschnitten wird an der leisesten Stelle zwischen zwei Zeilen.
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

def main(audio, zeiten):
    x, zeilen = lade(audio), json.loads(pathlib.Path(zeiten).read_text(encoding="utf-8"))
    nummer = {l["t"]: i for i, l in enumerate(json.loads((VOICE / "lines.json").read_text(encoding="utf-8")), 1)}
    fehlt = [t for t, _, _ in zeilen if t not in nummer]
    if fehlt: sys.exit(f"Nicht in lines.json: {fehlt}")
    mf = VOICE / "manifest.json"
    manifest = json.loads(mf.read_text(encoding="utf-8")) if mf.exists() else {}

    p = pegel(x)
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
        rand = 20 * np.log10(max(p[a], p[b - 1], 1e-6))
        print(f"{datei}  {len(y) / SR:4.2f}s  Schnitt {rand:4.0f} dB  {t}")
    mf.write_text(json.dumps(dict(sorted(manifest.items(), key=lambda e: e[1])), ensure_ascii=False, indent=0) + "\n", encoding="utf-8")

main(*sys.argv[1:])
