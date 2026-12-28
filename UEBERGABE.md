# Übergabe: Kleine Leitstelle (Kinderspiel)

Stand: 28.12.2026

## Ziel

Lernspiel für Kinder ab 3 Jahren bis zur 2. Klasse nach dem Konzept in `docs/KONZEPT.txt`.
Das Kind nimmt Notrufe an, wählt das Fahrzeug, fährt hin und löst eine kleine Aufgabe.
Alles ohne Lesen, im Querformat, flacher 2D-Zeichenstil (kein 3D, keine Emojis).

## Dateien

- `index.html`: das ganze Spiel in einer Datei (HTML, CSS, JS, alle Grafiken als Inline-SVG, kein Build)
- `docs/KONZEPT.txt`: das vollständige Konzept (18 Kapitel)
- `voice/lines.json`: alle 209 Sprechzeilen (5.433 Zeichen) mit Stimme (`erz`/`hund`) und Art
- `voice/README.md`: Format der `manifest.json` (`{ "Text": "001.mp3" }`)
- `tools/cut_voice.py`: zerschneidet Sammelaufnahmen in einzelne Zeilen und pflegt das Manifest
- `tools/export_lines.py`: erzeugt die Zeilenliste neu (Playwright, ruft `KL_LINES()` auf)

Start: `python3 -m http.server 8080`, dann `http://localhost:8080` öffnen.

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

## Aufbau im Code

- `ring()` → `choose()` → `drive()` → `M.task()` → `cheer()` → `wache(true)` → `ring()`
- Aufgaben-Bausteine: `countTask`, `stepsTask`, `tPick` (für `shapeTask`, `colorTask`, `sizeTask`),
  `dragTask`, `ladderTask`, `dial`
- Sprechzeilen werden beim Definieren mit `R(art, text, stimme)` registriert; `window.KL_LINES()` gibt sie aus
- `say(teile)` spielt Aufnahmen aus `voice/manifest.json`; fehlt eine, spricht die Gerätestimme (de-DE)
- Zeichnungen stehen im Objekt `ART`, Einsätze im Array `MISSIONS`

## Geprüft

- Syntax (`node --check`)
- Screenshots aller Bildschirme im Querformat
- Automatischer Durchlauf aller 21 Einsätze ohne Fehler, keine unregistrierten Sprechzeilen

Nicht geprüft: Ziehen per Finger auf echtem Gerät (vor allem im gedrehten Hochformat), Ton auf
echtem Gerät.

## Offen: Vertonung mit ElevenLabs

- Erzählerin: Lola – Kids Adventures, `yWJ7hVkexxVG70fCINyw`
- Feuerwehrhund: Kevin – Happy & Friendly, `Tdw3mwY0G0cBmz5tx5Nn`
- Stil: Modell `eleven_v4` mit deutschen Regie-Tags, z. B. `[mitfühlend, besorgt]`,
  `[warm, ermutigend]`, `[fröhlich, stolz]`. Gut verständlich und empathisch.
  Die Stimme Kunibert wurde abgelehnt (lispelt).
- Probelauf fertig: 30 von 209 Zeilen liegen in `voice/`, der Mülltonnen-Einsatz ist komplett vertont.
  Im Browser durchgespielt (automatisch): alle Zeilen kamen als Aufnahme. Klang noch nicht vom Nutzer abgenommen.
- Der Download geht: `elevenlabsusercontent.com` ist in der Umgebung freigegeben.
- Verfahren: viele Zeilen einer Stimme in eine Generierung (`generations_count` 1), getrennt mit
  `[long pause]`, Regie-Tag vor jedem Wechsel des Tonfalls. Die Statusabfrage liefert Wortzeiten; daraus
  `[[Text, Anfang, Ende], ...]` als JSON schreiben und `python3 tools/cut_voice.py aufnahme.mp3 zeiten.json`
  aufrufen. Das schneidet, gleicht die Lautstärke an und ergänzt `voice/manifest.json`.
- Kosten im Probelauf: 571 Credits für 30 Zeilen. Die übrigen 179 kosten grob 3.400.
- Solange Zeilen fehlen, wechselt das Spiel zwischen Aufnahme und Gerätestimme.
- Eine Generierung nie zum Wiederholen erneut aufrufen, das kostet doppelt.

## Noch nicht gebaut

- Stufen 2 bis 4
- Level-Baukasten
- Android-APK mit Inhalts-Updates
- Gemalte Stadtübersicht

## Hinweise

- Arbeitstitel im Spiel ist „Kleine Leitstelle", das Repository heißt `kinder-leitstelle`.
