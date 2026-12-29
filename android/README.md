# Android-App „Kleine Leitstelle“

Die App ist eine kleine Hülle: Sie zeigt das Spiel aus dem Hauptordner im Vollbild und holt neue Inhalte.
Das ganze Spiel ist schon eingebaut und läuft ohne Internet.

## Neue Inhalte veröffentlichen

1. Spiel ändern (`index.html`, `js/`, `level/`, `klang/`, `schrift/`, `voice/`).
2. `python3 tools/inhalt.py --schluessel ORDNER` schreibt und unterschreibt `inhalt.txt`.
3. Alles zusammen auf den Zweig `main` bringen.

Die App fragt beim Öffnen nach, höchstens alle sechs Stunden, und ab Version 1.3 auch etwa zweimal am Tag im Hintergrund
(`Hintergrund.java`). Sie lädt nur geänderte Dateien. Das Neue ist beim nächsten Start da, ab 1.3 auch nach fünf Minuten Pause. Voreingestellt ist „nur im WLAN“ (Elternbereich). Startet ein neuer Inhalt nicht, nimmt die App von selbst den
vorigen. Ältere Stände lehnt sie ab: Zum Zurückziehen den alten Stand mit neuer `inhalt.txt` veröffentlichen.

Quelle ist `raw.githubusercontent.com/…/main/`, eingestellt als `SERVER` in `app/build.gradle`. GitHub sieht dabei die
IP-Adresse des Geräts. Ein Umzug auf einen eigenen Server braucht eine neue App-Version.

## APK bauen

Nötig sind Java 17 oder neuer, Gradle 8.13 oder neuer (8er-Reihe), Python 3, OpenSSL und das Android-SDK 36 (`ANDROID_HOME`).

    LEITSTELLE_SCHLUESSEL=/pfad/zum/schluessel-ordner gradle :pruefung:test lintRelease assembleRelease

Der Bau bricht ab, wenn `inhalt.txt` nicht zum Spiel passt.

## Der Schlüssel-Ordner

- `app.p12` unterschreibt die APK, `inhalt.pem` die Inhalte, `passwort.txt` öffnet `app.p12`.
- Geht `app.p12` verloren, nimmt kein Gerät mehr eine neue App-Version an. An zwei sicheren Orten aufbewahren.
- Nie ins Repository legen, es ist öffentlich.
- `inhalt-schluessel.txt` ist der öffentliche Teil und darf hier liegen.

## Automatisch veröffentlichen

`.github/workflows/veroeffentlichen.yml` läuft bei jeder Änderung auf `main` und ruft `tools/veroeffentlichen.sh` auf:

- Passt `inhalt.txt` nicht zum Spiel, wird sie neu unterschrieben.
- Hat die Version aus `app/build.gradle` noch kein Release mit APK, wird gebaut, geprüft und das Release samt Tag angelegt.
- Danach wird „App aktualisieren“ für ältere Apps angekündigt.

Eingeschaltet wird das mit dem Geheimnis `LEITSTELLE_SCHLUESSEL` (Settings → Secrets and variables → Actions): die
ZIP-Datei mit dem Schlüssel-Ordner als Base64. Ohne das Geheimnis passiert nichts. Wer auf `main` schreiben darf, kann damit
auch Updates für die Geräte veröffentlichen.

## Neue App-Version

1. `versionCode` und `versionName` in `app/build.gradle` erhöhen, `release-text.md` anpassen.
2. Auf `main` bringen, den Rest macht GitHub.

Im Elternbereich erscheint dann „App aktualisieren“. Ab Android 12 geht es auch still im Hintergrund, wenn der App das
Installieren einmal erlaubt wurde. Eine Nachfrage von Android erscheint nur nach diesem Knopfdruck, nie mitten im Spiel.

## Alte Geräte (Fire-Tablets)

- Die App läuft ab Android 5.1 (Fire OS 5) mit einer WebView ab Version 59. Ist die WebView älter, zeigt sie einen Hinweis.
- Die Anpassung an alte Browser steckt im Skript „Alte Tablets“ in `index.html`. Zum Ansehen im neuen Browser: `?alt` an
  die Adresse hängen.
- Geprüft ist das nur mit alten Chrome-Versionen (59, 62, 74, 86), nicht mit einem Fire-Tablet.
- Offen: Sehr alte Geräte kennen vielleicht das Zertifikat von GitHub nicht. Dann kommen keine neuen Inhalte an, das
  eingebaute Spiel läuft trotzdem.

## Nie ändern

- `applicationId` und die Adresse `appassets.androidplatform.net` in `Hauptseite.java`: Daran hängt der Spielstand.
