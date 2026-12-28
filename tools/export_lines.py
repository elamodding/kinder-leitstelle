"""Schreibt alle Sprechzeilen des Spiels nach voice/lines.json.

Aufruf:  python3 tools/export_lines.py
Braucht: pip install playwright  (und einen Chrome/Chromium)

Jede Zeile hat: t = Text, v = Stimme (erz/hund), k = Art der Zeile (Tonfall).
"""
import asyncio, json, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto((ROOT / "index.html").as_uri())
        lines = await pg.evaluate("KL_LINES()")
        await b.close()
    (ROOT / "voice" / "lines.json").write_text(json.dumps(lines, ensure_ascii=False, indent=0), encoding="utf-8")
    print(len(lines), "Zeilen,", sum(len(l["t"]) for l in lines), "Zeichen")

asyncio.run(main())
