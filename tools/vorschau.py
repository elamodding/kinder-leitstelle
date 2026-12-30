#!/usr/bin/env python3
"""Baut aus dem Spiel eine Vorschau für eine Webseite, die nur wenige Dateien aufnimmt.

    python3 tools/vorschau.py ZIELORDNER

Die vielen kleinen Aufnahmen kommen in Pakete zu je 40 Stück. Das Spiel selbst bleibt unverändert,
nur `fetch` holt die Aufnahmen aus den Paketen. Am PC dreht sich ein hohes, schmales Fenster nicht."""
import json, pathlib, re, shutil, sys

SUCHE = ("Lernspiel für kleine Kinder von etwa drei Jahren bis zur zweiten Klasse, im Querformat. In einer gemalten Stadt klingelt das Telefon, "
         "das Kind wählt Feuerwehr, Rettungswagen, Polizei, Hubschrauber, Boot, Kranwagen oder Schneepflug, fährt mit dem Finger zum Einsatz und löst "
         "kleine Aufgaben: zählen, rechnen, Formen, Buchstaben, Puzzle. 158 Einsätze, Spielplatz, Stickerheft und Elternbereich, flach gezeichnete "
         "Bilder mit dicken Umrissen, deutsche Stimme. Kinderspiel, Rettungsspiel, Einsatzspiel.")
QUELLE, PAKET = pathlib.Path(__file__).resolve().parent.parent, 40

PAKETE = """<script>
/* Vorschau: Aufnahmen liegen in Paketen, voice/teile.json sagt wo */
(function(){
  var echt=window.fetch.bind(window), teile=echt('voice/teile.json').then(function(r){ return r.json(); }), pakete={};
  function paket(n){ return pakete[n]||(pakete[n]=echt('voice/paket-'+n+'.mp3').then(function(r){ if(!r.ok) throw new Error('Paket '+n); return r.arrayBuffer(); }).catch(function(e){ delete pakete[n]; throw e; })); }
  window.fetch=function(u,o){
    var m=/^voice\\/(\\d+\\.mp3)$/.exec(String(u)); if(!m) return echt(u,o);
    return teile.then(function(t){ var x=t[m[1]]; return paket(x[0]).then(function(b){ return new Response(b.slice(x[1],x[1]+x[2])); }); });
  };
})();
</script>
"""

def ersetze(t, alt, neu):
    if t.count(alt) != 1: sys.exit(f"Stelle nicht eindeutig gefunden: {alt[:60]}")
    return t.replace(alt, neu)

def main(ziel):
    ziel = pathlib.Path(ziel)
    for o in ("js", "klang", "schrift", "level"): shutil.copytree(QUELLE / o, ziel / o, dirs_exist_ok=True, ignore=shutil.ignore_patterns("*.md", "*.txt"))
    (ziel / "voice").mkdir(exist_ok=True)
    manifest = json.loads((QUELLE / "voice/manifest.json").read_text(encoding="utf-8"))
    dateien, teile = sorted(set(manifest.values()), key=lambda d: int(d[:-4])), {}
    for n in range(0, len(dateien), PAKET):
        daten = b""
        for d in dateien[n:n + PAKET]:
            b = (QUELLE / "voice" / d).read_bytes(); teile[d] = [n // PAKET, len(daten), len(b)]; daten += b
        (ziel / f"voice/paket-{n // PAKET}.mp3").write_bytes(daten)
    (ziel / "voice/teile.json").write_text(json.dumps(teile, separators=(",", ":")), encoding="utf-8")
    shutil.copy(QUELLE / "voice/manifest.json", ziel / "voice")
    t = (QUELLE / "index.html").read_text(encoding="utf-8")
    t = ersetze(t, "@media (orientation:portrait){#app{", "@media (orientation:portrait) and (pointer:fine){body{background:#2b2b3b}#app{height:62.5vw;top:calc(50vh - 31.25vw)}}\n@media (orientation:portrait) and (pointer:coarse){#app{")
    t = ersetze(t, '<script src="js/bilder.js"></script>', PAKETE + '<script src="js/bilder.js"></script>')
    t = re.sub(r'(<meta name="claude:search" content=")[^"]*', lambda m: m[1] + SUCHE, t, count=1)
    (ziel / "index.html").write_text(t, encoding="utf-8")
    k = ziel / "js/kern.js"
    k.write_text(ersetze(k.read_text(encoding="utf-8"), "matchMedia('(orientation:portrait)')", "matchMedia('(orientation:portrait) and (pointer:coarse)')"), encoding="utf-8")
    alle = [p for p in ziel.rglob("*") if p.is_file()]
    print(f"{len(alle)} Dateien, {sum(p.stat().st_size for p in alle) / 1e6:.1f} MB in {ziel}")

main(*sys.argv[1:])
