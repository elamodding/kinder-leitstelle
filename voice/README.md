# Stimmen

Das Spiel sucht beim Start `voice/manifest.json`. Die Datei ordnet jeder Sprechzeile
eine Audiodatei in diesem Ordner zu:

```json
{ "Oh je, die Mülltonne brennt!": "001.mp3", "Wer kann löschen?": "002.mp3" }
```

Der Schlüssel ist der Text der Zeile, genau wie in `lines.json`. Fehlt das Manifest
oder eine Zeile darin, spricht die Computerstimme des Geräts.

`lines.json` listet alle Zeilen (zurzeit 209, rund 5.400 Zeichen):

- `t` Text
- `v` Stimme: `erz` (Erzählerin) oder `hund` (Feuerwehrhund: Tipps, Lob, Stickerheft)
- `k` Art der Zeile, bestimmt den Tonfall (call, ask, need, task, num, end, wrong, hint, praise, veh, sleep)

Neu erzeugen nach Textänderungen: `python3 tools/export_lines.py`

Aufnahmen schneiden und eintragen: `python3 tools/cut_voice.py aufnahme.mp3 zeiten.json`

Stand: 30 von 209 Zeilen sind aufgenommen (Probelauf, Mülltonnen-Einsatz).
