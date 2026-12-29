#!/usr/bin/env python3
"""Listet alle Spieldateien mit Prüfsumme auf und unterschreibt die Liste (inhalt.txt).

Neue Inhalte veröffentlichen:
    python3 tools/inhalt.py --schluessel /pfad/zum/schluessel-ordner
    danach inhalt.txt mit den Spieldateien auf den Zweig main bringen

Eine neue App-Version ankündigen (die APK muss unter der Adresse schon herunterladbar sein):
    python3 tools/inhalt.py --schluessel ORDNER --apk app.apk --apk-version 2 --apk-url https://…/app.apk

Nur prüfen, ob inhalt.txt zu den Dateien passt:  python3 tools/inhalt.py --pruefe

Im Schlüssel-Ordner liegt inhalt.pem. Er ist geheim und gehört nie ins Repository.
"""
import argparse, base64, hashlib, json, re, subprocess, sys, tempfile
from datetime import datetime, timezone
from pathlib import Path

WURZEL = Path(__file__).resolve().parent.parent
LISTE = WURZEL / 'inhalt.txt'
SCHLUESSEL_APP = WURZEL / 'android' / 'inhalt-schluessel.txt'

def eintrag(p):
    b = p.read_bytes()
    return {'sha256': hashlib.sha256(b).hexdigest(), 'groesse': len(b)}

def dateien():
    manifest = json.loads((WURZEL / 'voice/manifest.json').read_text('utf-8'))
    namen = ['index.html', 'voice/manifest.json'] + sorted({'voice/' + f for f in manifest.values()})
    # Programm, Schrift, Geräusche und eigene Einsätze
    for ordner, endungen in {'js': ['.js'], 'schrift': ['.woff2'], 'klang': ['.json', '.mp3'], 'level': ['.json']}.items():
        namen += sorted(f'{ordner}/{f.name}' for f in (WURZEL / ordner).glob('*') if f.suffix in endungen)
    fehlt = [n for n in namen if not (WURZEL / n).is_file()]
    if fehlt: sys.exit(f'Dateien fehlen: {fehlt[:5]}')
    return {n: eintrag(WURZEL / n) for n in namen}

def openssl(*a, eingabe=None):
    return subprocess.run(['openssl', *a], input=eingabe, check=True, capture_output=True).stdout

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('--schluessel', type=Path); a.add_argument('--pruefe', action='store_true')
    a.add_argument('--min-huelle', type=int); a.add_argument('--apk', type=Path); a.add_argument('--apk-version', type=int); a.add_argument('--apk-url')
    o = a.parse_args()
    alt = json.loads(LISTE.read_text('utf-8').split('\n', 1)[1]) if LISTE.exists() else {}
    d = dateien()
    oeffentlich = re.sub(r'\s', '', SCHLUESSEL_APP.read_text())
    if o.pruefe:
        sig, text = LISTE.read_text('utf-8').split('\n', 1)
        with tempfile.TemporaryDirectory() as t:
            t = Path(t); (t / 'k').write_bytes(base64.b64decode(oeffentlich)); (t / 's').write_bytes(base64.b64decode(sig)); (t / 'd').write_bytes(text.encode())
            r = subprocess.run(['openssl', 'dgst', '-sha256', '-verify', t / 'k', '-keyform', 'DER', '-signature', t / 's', t / 'd'], capture_output=True)
        if r.returncode: sys.exit('Unterschrift von inhalt.txt ist falsch')
        if alt['dateien'] != d: sys.exit('inhalt.txt ist veraltet, bitte tools/inhalt.py --schluessel … ausführen')
        return print(f"inhalt.txt passt: Version {alt['version']}, {len(d)} Dateien")
    if not o.schluessel: a.error('--schluessel fehlt')
    pem = o.schluessel / 'inhalt.pem' if o.schluessel.is_dir() else o.schluessel
    if base64.b64encode(openssl('pkey', '-in', str(pem), '-pubout', '-outform', 'DER')).decode() != oeffentlich: sys.exit('Das ist nicht der Schlüssel, den die App kennt')
    version = max(int(datetime.now(timezone.utc).strftime('%Y%m%d%H%M')), alt.get('version', 0) + 1)
    neu = {'version': version, 'minHuelle': o.min_huelle or alt.get('minHuelle', 1), 'dateien': d}
    if o.apk:
        if not (o.apk_version and (o.apk_url or '').startswith('https://')): a.error('--apk braucht --apk-version und --apk-url https://…')
        neu['huelle'] = {'version': o.apk_version, 'url': o.apk_url, **eintrag(o.apk)}
    elif 'huelle' in alt: neu['huelle'] = alt['huelle']
    text = json.dumps(neu, ensure_ascii=False, indent=0) + '\n'
    sig = base64.b64encode(openssl('dgst', '-sha256', '-sign', str(pem), eingabe=text.encode())).decode()
    LISTE.write_text(sig + '\n' + text, 'utf-8')
    print(f'inhalt.txt geschrieben: Version {version}, {len(d)} Dateien, {sum(x["groesse"] for x in d.values()) / 1e6:.1f} MB')

if __name__ == '__main__': main()
