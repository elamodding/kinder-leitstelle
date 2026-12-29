# Kleine Leitstelle (Arbeitstitel)

Lernspiel für Kinder ab 3 Jahren: Jemand braucht Hilfe, das Kind schickt das richtige
Fahrzeug und löst vor Ort eine kleine Aufgabe. Ohne Schrift, ohne Verlieren, im Querformat.

Eigenes Spiel, unabhängig von Leitstelle-Live. Das Konzept steht in `docs/KONZEPT.txt`.

## Stand

158 Einsätze in einer gemalten Stadt mit 22 Orten, für vier Stufen von etwa 3 Jahren bis zur 2. Klasse:

- **Stadt:** fünf Gegenden zum Blättern. Nach jedem zweiten Einsatz geht ein neuer Ort auf, er steht als Geschenk da.
- **Fahrzeuge:** Feuerwehr, Rettungswagen, Polizei, Hubschrauber, Rettungsboot, Kranwagen, Schneepflug
- **Unterwegs:** Hindernisse, Bahnübergang und Ampel
- **Stufe 1:** zählen bis 5, Formen, Farben, groß und klein, löschen, suchen, Wege nachfahren, Geräusche erraten, Puzzle, sortieren, fangen
- **Stufe 2:** zählen bis 10, mehr und weniger, Muster, ordnen, Ziffern, Reime, Anlaute
- **Stufe 3:** Plus und Minus bis 20, Zahlen ordnen, Buchstaben, Silben, kurze Wörter lesen
- **Stufe 4:** rechnen bis 100, Einmaleins, Uhr, Geld, kurze Sätze lesen
- **Notruf 112** üben und zwölf Fragen zu „Richtig handeln“
- **Eigene Wache:** Fahrzeuge schmücken, Tierfreund aussuchen, 100 Sticker
- **Spielplatz:** zwölf Spiele ohne Einsatz, auch malen und Musik machen
- **Jahreszeiten:** eigene Einsätze zu Weihnachten, Ostern, Laternenumzug und Sommer
- **Elternbereich** (Zahnrad zwei Sekunden halten, dann Rechenaufgabe): Stufen für Mathe und Sprache, Spielzeit, Lautstärke, Untertitel, mehrere Kinder, Übersicht „Das kann das Kind schon“
- **Stimme:** Aufnahmen aus `voice/`, sonst die Computerstimme des Geräts

Die Android-App liegt in `android/` und läuft ab Android 5.1 (auch auf älteren Fire-Tablets mit Fire OS 5).
Auf einem echten Gerät ist sie noch nicht getestet.

## Eigene Einsätze ohne Programmieren

`baukasten.html` im Browser öffnen, Einsatz bauen, ausprobieren und `level.json` speichern. Die Datei auf GitHub in den
Ordner `level/` hochladen, und die Tablets holen sich den Einsatz von selbst. Mehr dazu in `level/README.md`.

## Starten

Ein Build-Schritt ist nicht nötig. Für die Aufnahmen muss das Spiel über einen Webserver laufen:

```
python3 -m http.server 8080
```

Dann `http://localhost:8080` öffnen. Hochkant gehaltene Geräte drehen das Spiel selbst.

## Aufbau

- `index.html` Seite, Aussehen und Anpassung an alte Browser
- `js/bilder.js`, `js/bilder2.js` alle Zeichnungen (SVG)
- `js/kern.js` Ton, Stimme, Spielstand, Orte und die Aufgaben-Bausteine
- `js/spiele.js` weitere Spiele und `baue()`, das aus einfachen Angaben einen Einsatz macht
- `js/einsaetze.js` die ersten 47 Einsätze, `js/neu.js` die 110 neuen
- `js/stadt.js` Stadt, Fahrt, Belohnungen, Spielplatz, Elternbereich
- `level/level.json` eigene Einsätze aus dem Baukasten
- `voice/` Sprechzeilen und Aufnahmen, `klang/` Geräusche, `schrift/` Schulschrift Andika (freie Lizenz, siehe `schrift/LIZENZ.txt`)
- `tools/export_lines.py` schreibt alle Sprechzeilen nach `voice/lines.json`
- `docs/KONZEPT.txt` Konzept vom 28.12.2026
