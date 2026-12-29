# Übergabe: Kleine Leitstelle (Kinderspiel)

Stand: 29.12.2026

## Ziel

Lernspiel für Kinder ab 3 Jahren bis zur 2. Klasse nach dem Konzept in `docs/KONZEPT.txt`.
Das Kind nimmt Notrufe an, wählt das Fahrzeug, fährt hin und löst eine kleine Aufgabe.
Alles ohne Lesen, im Querformat, flacher 2D-Zeichenstil (kein 3D, keine Emojis).

## Dateien

- `index.html`: Seite, CSS und das Skript „Alte Tablets“. Kein Build.
- `js/`: das Spiel, Reihenfolge wie in `index.html`: `bilder`, `bilder2`, `kern`, `spiele`, `einsaetze`, `neu`, `stadt`.
  Klassische Skripte mit gemeinsamen Namen, also keinen Namen doppelt vergeben.
- `baukasten.html` und `level/level.json`: eigene Einsätze ohne Programmieren, siehe `level/README.md`
- `klang/`: 18 Geräusche, `schrift/`: Schulschrift Andika
- `docs/KONZEPT.txt`: das vollständige Konzept (18 Kapitel)
- `voice/lines.json`: alle 1742 Sprechzeilen mit Stimme (`erz`/`hund`) und Art
- `voice/README.md`: Format der `manifest.json` (`{ "Text": "001.mp3" }`)
- `tools/cut_voice.py`: zerschneidet Sammelaufnahmen in einzelne Zeilen und pflegt das Manifest
- `tools/export_lines.py`: erzeugt die Zeilenliste neu (Playwright, ruft `KL_LINES()` auf)
- `tools/inhalt.py`: unterschreibt die Dateiliste für die App. Neue Ordner dort und in `android/app/build.gradle` eintragen.

Start: `python3 -m http.server 8080`, dann `http://localhost:8080` öffnen.

## Fertig (großer Ausbau, Version 2.0)

- **110 neue Einsätze** in `js/neu.js` (zusammen 158). Jeder ist nur eine Liste von Angaben, `baue()` in `js/spiele.js` macht
  daraus die Aufgaben für alle vier Stufen und meldet Fehler auf Deutsch.
- **Stadt** (`SEITEN`, `REIHE_ORTE` in `js/stadt.js`): fünf Gegenden, 22 Orte, sieben sind am Anfang offen, danach mit jedem
  zweiten Einsatz einer mehr. Tippt das Kind einen Ort an, kommt ein Einsatz von dort. Jeder kommt einmal dran, bevor sich
  einer wiederholt.
- **Fahrzeuge** `boot`, `kran`, `plow` in `VEH`. Mit `nicht` schließt ein Einsatz Fahrzeuge aus, die auch passen würden.
- **Neue Bausteine:** `spurTask`, `zeichenTask`, `wegeTask`, `hoerTask`, `kistenTask`, `simonTask`, `puzzleTask`, `fangTask`,
  `fliegTask`, `quizTask`, `malen`, `musik`; Zuordnung in `SPIEL`
- **Fahrt:** die Strecke läuft mit, unterwegs Hindernis, Bahnübergang oder Ampel
- **Belohnungen** (`GABEN`): Bilder für die Fahrzeuge und Tierfreunde, 100 Sticker
- **Spielplatz** (`FREI`), „Richtig handeln“ (`WISSEN`), Einsätze nach Monat (`monate`)
- **Mehrere Kinder** (`kl-kinder`): Das erste Kind behält die alten Speicherplätze, der Spielstand aus 1.x bleibt also erhalten.
- **Eltern:** `koennen()` zeigt je Übung die letzten zwölf Versuche in Worten, ohne Noten.
- **Baukasten:** Vorschau über `index.html?probe` und `postMessage` (`klProbe`, zurück `klOk` oder `klFehler`)

## Fertig (Stufe 1)

- 21 Einsätze: 9 Feuerwehr, 5 Rettung, 6 Polizei, dazu die 112-Übung mit Tastenfeld
- Aufgabentypen: Zählen, Formen, Farben, Größen, Ziehen, Leiter-Schritte, Reihenfolgen
- Ablauf: Telefon klingelt, Fahrzeug wählen, Fahren (ziehen, Sirene), Aufgabe, Sticker, Stickerheft
- 32 Sticker, Stand in `localStorage` (`kl-probe`, Einstellungen in `kl-set`)
- Hilfe nach 8 Sekunden Stillstand (Wackeln plus Ansage vom Feuerwehrhund)
- Elternbereich: Zahnrad 2 Sekunden halten, Rechenaufgabe, dann Spielzeit (10/15/20/30/aus),
  Lautstärke, Untertitel, Sticker löschen
- Spielzeit-Grenze mit Nacht-Bildschirm
- Hochformat wird automatisch ins Querformat gedreht

## Fertig (viel Abwechslung, 29.12.2026)

- 26 neue Einsätze in `NEU` (zusammen 47), jeder mit eigenen Aufgaben für alle vier Stufen. Neue Bilder in `ART`.
- Neue Bausteine: `sprayTask` (mit dem Finger löschen), `searchTask` (Verstecke). Die Minispiele `pairs`, `shadow` und
  `odd` mischt `runTask()` zufällig ein.
- `kulisse(ort)` zeichnet den Ort (`ORTE`), die Fahrt hat Hindernisse zum Wegtippen (`sperre`), der Hund lobt wechselnd
  (`FREU`), es gibt 50 Sticker.
- Alte Browser (vor Chrome 105, zum Beispiel Fire-Tablets): Das Skript „Alte Tablets“ vor dem Hauptskript schreibt CSS um
  und rüstet Fehlendes nach. Neue Aufgaben deshalb ohne `?.` und `??` schreiben und mit `?alt` ansehen.

## Fertig (Stufe 2, etwa 5 bis 6 Jahre)

- Im Elternbereich getrennt wählbar: „Mathe“ und „Sprache“ mit ★ bis ★★★★. Grundeinstellung ist überall ★.
- Alle 20 Einsätze haben je eine Mathe- und eine Sprachaufgabe der Stufe 2 (`STUFE2`), die 112-Übung hat `dial2`.
- Mathe: zählen und Zahl wählen bis 10, mehr oder weniger, Muster fortsetzen, der Größe nach ordnen,
  genau so viele holen, Ziffern erkennen
- Sprache: Reime und Anlaute mit Bildern, die sich beim Antippen selbst vorlesen
- 112-Übung: Nummer ohne Vorsagen wählen, dann „Wo ist es?“ und „Was ist passiert?“
- Bei ★★ in beiden Bereichen wechseln sich Mathe und Sprache ab. Steht nur einer auf ★★, wechselt er sich
  mit der Aufgabe aus Stufe 1 ab.
- Unbemerkte Anpassung je Bereich in drei Schritten (`skill`, gespeichert in `kl-koennen`): dreimal ohne Fehler
  wird es etwas schwerer, ab drei Fehlern in einer Aufgabe etwas leichter.
- „Der eigene Name“ aus dem Konzept fehlt mit Absicht: Das Datenschutz-Kapitel verbietet Namen, und fertige
  Aufnahmen könnten ihn nicht sprechen.
- Offen: Reime, Anlaute und Schwierigkeit hat noch keine Fachkraft (Kita, Vorschule) geprüft.

## Fertig (Stufe 3, 1. Klasse)

- Alle 20 Einsätze haben je eine Rechen- und eine Leseaufgabe (`STUFE3`). Die 112-Übung ist dieselbe wie in Stufe 2.
- Mathe: Plus, Minus und „Wie viele fehlen noch?“ als kleine Geschichte mit Rechnung, Zahlenreihen mit Lücke,
  vier Zahlen der Größe nach antippen
- Schwierigkeit Rechnen: bis 10 mit Punktefeld, dann bis 20 ohne, dann mit Zehnerübergang. Nach einem Fehler
  erscheint das Punktefeld immer als Hilfe.
- Lesen: Anfangsbuchstabe, Silben zählen, Wort aus Silben bauen, Wort lesen und Bild finden, Bild sehen und Wort finden
- Silben sind abwechselnd rot und blau. Geschriebene Wörter liest das Spiel erst nach dem Antippen vor.
- Gleiche Anpassung wie in Stufe 2. Wer im Elternbereich die Stufe wechselt, fängt dort wieder leicht an.
- Offen: Auch diese Aufgaben hat noch keine Lehrkraft geprüft (Silbentrennung, Merkwörter, Schrift: Das kleine a
  sieht je nach Gerät anders aus als in der Schule).

## Fertig (Stufe 4, 2. Klasse)

- Alle 20 Einsätze haben je eine Rechen- und eine Leseaufgabe (`STUFE4`). Die 112-Übung ist dieselbe wie in Stufe 2.
- Mathe: Plus, Minus, „Wie viele fehlen noch?“ und Zahlenreihen bis 100 (Geschichten aus Stufe 3), Einmaleins, Uhr,
  Geld passend legen, Zahlen ordnen (auch 47 und 74)
- Schwierigkeit Rechnen: ohne Zehnerübergang, dann mit, dann zwei zweistellige Zahlen. Hilfe: Zehnerstangen und Punkte
- Einmaleins: 2er, 5er und 10er, dann bis zum 5er, dann alles. Uhr: volle und halbe Stunden, dann Viertelstunden, dann
  Digitaluhr bis 24 Uhr (Sonne heißt 7 bis 18 Uhr, Mond 19 bis 6 Uhr)
- Lesen: 20 Sätze mit je drei Varianten: passendes Bild finden, Wort im Satz ergänzen, „Stimmt das?“. Vorgelesen wird
  der Satz erst nach dem zweiten Fehler oder nach der Lösung.
- Offen: Keine Lehrkraft hat die Aufgaben geprüft. „Viertel nach/vor“ ist fest eingestellt, in manchen Gegenden sagt
  man „viertel zwei“ und „drei viertel zwei“.

## Aufbau im Code

- `ring()` → `choose()` → `drive()` → `runTask()` → `cheer()` → `wache(true)` → `ring()`
- Aufgaben-Bausteine: `countTask`, `stepsTask`, `tPick` (für `shapeTask`, `colorTask`, `sizeTask`),
  `dragTask`, `ladderTask`, `dial`
- Stufe 2: `howMany`, `moreTask`, `patternTask`, `orderTask`, `fetchTask`, `digitTask`, `wordTask`, `dial2`;
  Wörter mit Bild, Anlaut und Reimgruppe stehen in `WORT`
- Stufe 3: `calcTask`, `rowTask`, `sortTask`, `readTask` (mit `LES`); Silben in `SILB`, Buchstaben-Merkwörter in `ABC`,
  Bilder, die sich verwechseln lassen, in `CLASH`
- Stufe 4: `calcTask`, `rowTask`, `sortTask` rechnen ab Stufe 4 bis 100 (`numbers100`); neu sind `mulTask`, `clockTask`,
  `payTask`, `sentTask`; Sätze mit Bildern in `TEXT`, Übungsarten in `SENT`
- `#play` hält das Spielfeld bei höchstens 16:9, damit auf 4:3-Tablets nichts abgeschnitten wird
- Sprechzeilen werden beim Definieren mit `R(art, text, stimme)` registriert; `window.KL_LINES()` gibt sie aus
- `say(teile)` spielt Aufnahmen aus `voice/manifest.json`; fehlt eine, spricht die Gerätestimme (de-DE)
- Zeichnungen stehen im Objekt `ART`, Einsätze im Array `MISSIONS`

## Geprüft

- Syntax (`node --check`)
- Screenshots aller Bildschirme im Querformat
- Automatischer Durchlauf aller 21 Einsätze ohne Fehler, keine unregistrierten Sprechzeilen
- Stufe 2: alle Aufgaben in allen drei Schwierigkeiten automatisch gelöst, mit und ohne falsche Antworten
- Stufen 3 und 4: ebenso, mit zufälligen Wörtern und Zahlen mehrfach wiederholt
- Screenshots der Aufgaben der Stufen 2 bis 4 in 844×390 und 1024×768

Nicht geprüft: Ziehen per Finger auf echtem Gerät (vor allem im gedrehten Hochformat), Ton auf
echtem Gerät.

## Vertonung mit ElevenLabs (fertig)

- Erzählerin: Lola – Kids Adventures, `yWJ7hVkexxVG70fCINyw`
- Feuerwehrhund: Kevin – Happy & Friendly, `Tdw3mwY0G0cBmz5tx5Nn`
- Stil: Modell `eleven_v4` mit deutschen Regie-Tags, z. B. `[mitfühlend, besorgt]`,
  `[warm, ermutigend]`, `[fröhlich, stolz]`. Gut verständlich und empathisch.
  Die Stimme Kunibert wurde abgelehnt (lispelt).
- Klang der Stufen 1 bis 3 ist nach Hörproben abgenommen. Die 219 Zeilen der Stufe 4 (gleiche Stimmen) sind noch nicht
  abgehört.
- Alle 1742 Zeilen liegen in `voice/`, `voice/manifest.json` ist vollständig.
  Geprüft: alle Dateien lassen sich im Browser laden, der Mülltonnen-Einsatz
  läuft ganz mit Aufnahmen. Aussprache und Klang hat noch niemand komplett abgehört.
  Die 355 Zeilen vom 29.12. hat eine lokale Spracherkennung (Whisper) mit dem Text verglichen.
- Der Download geht: `elevenlabsusercontent.com` ist in der Umgebung freigegeben.
- Neue oder geänderte Zeilen: `tools/export_lines.py`, dann mehrere Zeilen einer Stimme in eine Generierung
  (`generations_count` 1), getrennt mit `[long pause]`, Regie-Tag vor jedem Wechsel des Tonfalls. Texte als
  JSON-Liste `[Text, Text, ...]` speichern und `python3 tools/cut_voice.py aufnahme.mp3 texte.json` aufrufen.
  Das findet die Grenzen, schneidet, gleicht die Lautstärke an und ergänzt das Manifest.
- Eine Zeile neu aufnehmen geht genauso: Sie behält ihre Datei und wird überschrieben.
- Vorsicht: Die Stimme sagt manchmal ein Wort doppelt, dann verrutschen die Schnitte. Auffällig lange oder kurze
  Dauern in der Ausgabe prüfen und die Zeiten notfalls von Hand angeben.
- Kosten insgesamt: rund 20.800 Credits.
- Eine Generierung nie zum Wiederholen erneut aufrufen, das kostet doppelt.

- Achtung bei der Kontrolle: Gibt man ElevenLabs eine eigene Aufnahme zum Abschreiben, kommt nur der eingegebene Text
  zurück. Das prüft die Schnitte, nicht die Aussprache. Eine echte Abschrift geht zum Beispiel mit Whisper.

## Android-App

- Quelltext in `android/`, Anleitung in `android/README.md`. Java ohne fremde Bibliotheken, ab Android 5.1.
- `Inhalt.java`: Laden, Prüfen und Zurückfallen (16 Tests, alle bestanden). `Hauptseite.java`: Anzeige und Brücke `KLApp`.
  `AppUpdate.java`: erneuert die App selbst.
- Releases, Tags und Updates macht GitHub Actions, siehe „Automatisch veröffentlichen“ in `android/README.md`.
- Nach jeder Änderung am Spiel `tools/inhalt.py` ausführen, sonst passt `inhalt.txt` nicht mehr.
- Version 2.0 (ab Android 5.1, für alte Fire-Tablets) ist gebaut und unterschrieben, läuft aber noch auf keinem Gerät.
  1.0 lief im Emulator (Pixel Tablet): Spiel, Ton und Bedienung gehen.
  Fahrzeug-Auswahl und Jubel waren auf Tablets angeschnitten und sind behoben. Nachgemessen im Browser: alle Bildschirme
  in sieben Größen von 4:3 bis 2,4:1, dazu 1.707 Durchläufe auf Tablet-Größe. Nur der Berg im Hintergrund ragt absichtlich hinaus.
- Noch nicht geprüft: ein echtes Gerät und ob ein Update in der App ankommt. In der Cloud-Umgebung geht das nicht:
  Ohne Hardware-Beschleunigung stürzt dort Googles WebView ab, auch bei einer fast leeren Seite.
- Updates kommen erst an, wenn Spiel und `inhalt.txt` auf `main` liegen.

## Offen

- Test auf einem echten Tablet
- Aufgaben und Schwierigkeit hat noch keine Fachkraft geprüft (Kita, Lehrkraft)
- Die Aufnahmen und Geräusche vom Ausbau hat noch niemand abgehört

## Hinweise

- Arbeitstitel im Spiel ist „Kleine Leitstelle", das Repository heißt `kinder-leitstelle`.
