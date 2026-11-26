#!/usr/bin/env python3
"""Pindai folder assets/music/ lalu tulis ulang js/playlist.js.

Pakai:  python3 tools/scan_music.py
Nama file "Artis - Judul.mp3" -> artis & judul. Kalau modul `mutagen` terpasang,
tag ID3 (title/artist) dipakai lebih dulu.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MUSIC = ROOT / "assets" / "music"
OUT = ROOT / "js" / "playlist.js"
EXT = {".mp3", ".ogg", ".oga", ".wav", ".m4a", ".aac", ".flac", ".opus", ".webm"}

HEADER = """/* =====================================================================
   PLAYLIST — dibuat otomatis oleh tools/scan_music.py (boleh diedit manual).
   Taruh lagu di assets/music/ lalu jalankan: python3 tools/scan_music.py
   ===================================================================== */
"""


def tags(path):
    try:
        from mutagen import File  # opsional
        f = File(path, easy=True)
        if f and f.tags:
            title = (f.tags.get("title") or [""])[0].strip()
            artist = (f.tags.get("artist") or [""])[0].strip()
            return title, artist
    except Exception:
        pass
    return "", ""


def from_name(path):
    stem = re.sub(r"_+", " ", path.stem).strip()
    if " - " in stem:
        artist, title = stem.split(" - ", 1)
        return title.strip(), artist.strip()
    return stem, ""


def natural(s):
    return [int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)", s)]


def main():
    MUSIC.mkdir(parents=True, exist_ok=True)
    files = sorted(
        (p for p in MUSIC.rglob("*") if p.is_file() and p.suffix.lower() in EXT),
        key=lambda p: natural(p.relative_to(MUSIC).as_posix()),
    )
    items = []
    for p in files:
        t, a = tags(p)
        nt, na = from_name(p)
        items.append({"file": p.relative_to(MUSIC).as_posix(), "title": t or nt, "artist": a or na})

    body = json.dumps(items, ensure_ascii=False, indent=2)
    OUT.write_text(HEADER + "const PLAYLIST = " + body + ";\n", encoding="utf-8")
    print(f"{len(items)} lagu ditulis ke {OUT.relative_to(ROOT)}")
    for i in items:
        print(" -", i["artist"] + " - " if i["artist"] else "", i["title"], sep="")
    if not items:
        print(f"(folder {MUSIC.relative_to(ROOT)} masih kosong — taruh file audio di sana dulu)")


if __name__ == "__main__":
    main()
