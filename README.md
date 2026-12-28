# Kleine Leitstelle (Arbeitstitel)

Lernspiel für Kinder ab 3 Jahren: Jemand braucht Hilfe, das Kind schickt das richtige
Fahrzeug und löst vor Ort eine kleine Aufgabe. Ohne Schrift, ohne Verlieren, im Querformat.

Eigenes Spiel, unabhängig von Leitstelle-Live. Das Konzept steht in `docs/KONZEPT.txt`.

## Stand

Spielbar sind Stufe 1 (etwa 3 bis 4 Jahre), Stufe 2 (etwa 5 bis 6 Jahre), Stufe 3 (1. Klasse) und Stufe 4 (2. Klasse):

- 21 Einsätze: 9 Feuerwehr, 5 Rettung (einer mit Hubschrauber), 6 Polizei, dazu die Notruf-Übung 112
- Aufgabenarten: zählen, mitzählen, Formen, Farben, groß und klein, ziehen
- Stufe 2: zählen bis 10, mehr und weniger, Muster, ordnen, Ziffern, Reime, Anlaute
- Stufe 3: Plus und Minus bis 20, Zahlen ordnen, Buchstaben, Silben, kurze Wörter lesen
- Stufe 4: rechnen bis 100, Einmaleins, Uhr, Geld, kurze Sätze lesen
- Stickerheft mit 32 Stickern
- Elternbereich (Zahnrad zwei Sekunden halten, dann Rechenaufgabe): Stufe für Mathe und Sprache, Spielzeit, Lautstärke, Untertitel
- Spielzeit-Grenze: danach geht die Sonne unter und die Fahrzeuge schlafen
- Stimme: Aufnahmen aus `voice/`, sonst die Computerstimme des Geräts

Noch nicht gebaut: Level-Baukasten, gemalte Stadt als Übersicht. Die Android-App liegt in `android/`, ist aber noch nicht auf einem Gerät getestet.

## Starten

Das Spiel ist eine einzige Datei, `index.html`, ohne Build-Schritt. Für die Aufnahmen
in `voice/` muss sie über einen Webserver laufen:

```
python3 -m http.server 8080
```

Dann `http://localhost:8080` öffnen. Hochkant gehaltene Geräte drehen das Spiel selbst.

## Aufbau

- `index.html` Spiel: Bilder (SVG), Einsätze, Aufgaben-Bausteine, Ton
- `voice/` Sprechzeilen und Aufnahmen, siehe `voice/README.md`
- `tools/export_lines.py` schreibt alle Sprechzeilen nach `voice/lines.json`
- `docs/KONZEPT.txt` Konzept vom 28.12.2026

Ein neuer Einsatz ist ein Eintrag in `MISSIONS` in `index.html` und nutzt einen der
Bausteine `countTask`, `stepsTask`, `shapeTask`, `colorTask`, `sizeTask` oder `dragTask`.
