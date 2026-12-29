#!/usr/bin/env bash
# Veröffentlicht die App: Release mit APK anlegen, falls es fehlt, und inhalt.txt neu unterschreiben, falls nötig.
# Läuft in GitHub Actions (.github/workflows/veroeffentlichen.yml).
# Braucht GH_TOKEN, GITHUB_REPOSITORY, GITHUB_SHA, ANDROID_HOME und SCHLUESSEL_ZIP (die Schlüssel-ZIP als Base64).
set -euo pipefail
cd "$(dirname "$0")/.."
if [ -z "${SCHLUESSEL_ZIP:-}" ]; then echo "::warning::Geheimnis LEITSTELLE_SCHLUESSEL fehlt, es wird nichts veröffentlicht."; exit 0; fi

T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
( umask 077; printf %s "$SCHLUESSEL_ZIP" | base64 -d > "$T/s.zip"; unzip -q "$T/s.zip" -d "$T/s" )
unset SCHLUESSEL_ZIP
K=$(dirname "$(find "$T/s" -name app.p12 | head -1)")
[ -f "$K/inhalt.pem" ] && [ -f "$K/passwort.txt" ] || { echo "::error::In der Schlüssel-ZIP fehlt eine Datei."; exit 1; }

NAME=$(sed -n "s/^ *versionName '\(.*\)'.*/\1/p" android/app/build.gradle)
CODE=$(sed -n 's/^ *versionCode \([0-9]*\).*/\1/p' android/app/build.gradle)
TAG="v$NAME"; APK="Kleine-Leitstelle-$NAME.apk"; ZERT=e3c95745e5f98a553b97a3792d6354668dbc10cf7b221308a8c5b8b12947176d
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)

# Eine APK zählt nur mit unserer Unterschrift und der richtigen Versionsnummer
pruefe() {
  local z b; z=$("$BT/apksigner" verify --print-certs "$1"); b=$("$BT/aapt2" dump badging "$1")
  grep -q "$ZERT" <<<"$z" || { echo "::error::Die APK hat die falsche Unterschrift."; return 1; }
  grep -q "versionCode='$CODE' versionName='$NAME'" <<<"$b" || { echo "::error::Die APK hat die falsche Version."; return 1; }
}

python3 tools/inhalt.py --pruefe || python3 tools/inhalt.py --schluessel "$K"

if gh release view "$TAG" --json assets --jq '.assets[].name' > "$T/assets" 2>/dev/null; then DA=1; else DA=; : > "$T/assets"; fi
if ! grep -qxF "$APK" "$T/assets"; then
  if [ -z "${GRADLE:-}" ]; then
    curl -fsSL -o "$T/g.zip" https://services.gradle.org/distributions/gradle-8.14.3-bin.zip
    unzip -q "$T/g.zip" -d "$T"; GRADLE="$T/gradle-8.14.3/bin/gradle"
  fi
  ( cd android; LEITSTELLE_SCHLUESSEL="$K" "$GRADLE" --no-daemon -q :pruefung:test lintRelease assembleRelease )
  cp android/app/build/outputs/apk/release/app-release.apk "$T/$APK"; pruefe "$T/$APK"
  if [ -n "$DA" ]; then
    gh release upload "$TAG" "$T/$APK"
    [ -n "$(gh release view "$TAG" --json body --jq .body)" ] || gh release edit "$TAG" --title "Kleine Leitstelle $NAME" --notes-file android/release-text.md
  else
    gh release create "$TAG" "$T/$APK" --target "$GITHUB_SHA" --title "Kleine Leitstelle $NAME" --notes-file android/release-text.md
  fi
fi

# „App aktualisieren“ ankündigen, mit genau der Datei, die im Release liegt
STAND=$(python3 -c "import json;print(json.loads(open('inhalt.txt',encoding='utf-8').read().split('\n',1)[1]).get('huelle',{}).get('version',0))")
if [ "$STAND" != "$CODE" ]; then
  rm -f "$T/$APK"; gh release download "$TAG" -p "$APK" -D "$T"; pruefe "$T/$APK"
  python3 tools/inhalt.py --schluessel "$K" --apk "$T/$APK" --apk-version "$CODE" \
    --apk-url "https://github.com/$GITHUB_REPOSITORY/releases/download/$TAG/$APK"
fi

if ! git diff --quiet -- inhalt.txt; then
  git config user.name 'github-actions[bot]'; git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
  git commit -qm "inhalt.txt für Version $NAME neu unterschrieben" -- inhalt.txt
  git push -q origin HEAD:main
fi
echo "Fertig: $TAG"
