# Persona-Style Portfolio — Karim Muhammad Syafi'i

A Persona 5 menu-inspired portfolio, structured as Model–View–Controller.

## Structure

```
├── index.html            View skeleton — markup only, no logic or styles
├── css/
│   └── style.css         All styling (theme colors in :root at the top)
├── js/
│   ├── model.js          DATA — projects, skills, GitHub fetch, app state
│   ├── view.js           DOM — rendering, ransom lettering, wipe, cursor, sound
│   └── controller.js     EVENTS — keyboard/mouse input, navigation logic
├── js/music.js       Pemutar musik (tombol ♫ kanan bawah)
├── js/playlist.js    Daftar lagu (otomatis dari tools/scan_music.py)
├── tools/scan_music.py
└── assets/
    ├── sfx/select.mp3    Menu sound (plays on select/confirm)
    ├── cursors/          Animated cursor sprite strips (30 frames each)
    ├── menus/            per-screen backgrounds: home.jpg, skills.jpg, about.jpg,
    │                     contact.jpg, credit.jpg (included) — add projects.jpg to complete the set
    ├── (cv/ opsional: taruh CV PDF-mu, lalu tambahkan tombol link-nya di index.html)
    ├── hero.png          ← optional: extra art layered on the home screen
    ├── me.jpg            ← add: your photo for the vintage instant-photo frame in About
    └── projects/         ← add: card thumbnails
        ├── bsl.png, medcnn.png, gesture.png, rapidcheck.png   (featured)
        └── <RepoName>.png  (auto-matched to GitHub repos by exact name)
```

Missing images hide themselves — no broken icons.

## Editing content

Everything you'd normally want to change lives in **js/model.js**:
featured projects, skill bars, creator credits, thumbnail overrides, your GitHub username.
Bio and contact links are plain HTML in **index.html**.
Colors are CSS variables at the top of **css/style.css**.

The location shown in the top-right is static and does not require a weather
service or server-side PHP.

Replace the two example entries in the `credits` list in `js/model.js` with the
creators' names and links. The first entry is a GitHub profile link; the second
is a general link:

```js
{ name: "Creator name", role: "Artwork", url: "https://example.com" }
```

The `url` field is optional.

## Run locally
cd "C:\Users\ASUS\Downloads\Portofolio P5"
cd /d "D:\Portofolio P5"
py -m http.server 8000
```
py -m http.server 8000
```
http://localhost:8000
---
then open http://8000localhost: — opening index.html directly (file://)
blocks the audio fetch and GitHub API in most browsers.

## Deploy

Push the whole folder to a GitHub repo, enable Pages
(Settings → Pages → Deploy from branch → main → / root). Done.

## Controls

↑ / ↓ select · Enter confirm · Esc back · click the name to go home

## Musik

Taruh lagu di `assets/music/` (nama file: `Artis - Judul.mp3`), lalu jalankan `python3 tools/scan_music.py` dan refresh. Klik tombol ♫ di kanan bawah untuk membuka pemutar (cari, prev/next, seek, volume).

## Tampilan HP

Semua aturan tampilan HP ada di bagian paling bawah `css/style.css` (blok "MOBILE / HP").
- Lebar ≤ 820px: susunan satu kolom, menu besar, tombol **Back** melayang di kiri bawah.
- Layar sentuh: petunjuk keyboard disembunyikan, area tap ≥ 44px, parallax mouse dimatikan.
- Pemutar musik di HP muncul sebagai panel dari bawah, di atas tombol ♫.
