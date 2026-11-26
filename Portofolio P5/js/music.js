/* =====================================================================
   MUSIC — pemutar musik: tombol ♫ di kanan bawah, widget muncul di kiri.
   Daftar lagu ada di js/playlist.js (lihat assets/music/README.txt).
   Fitur: pilih lagu, cari, prev/next, play/pause, seek, volume, audio on/off.
   ===================================================================== */

const Music = {

  dir: "assets/music/",
  KEY: "p5-portfolio-music",

  tracks: [],
  idx: 0,
  query: "",
  open: false,
  seeking: false,
  audio: new Audio(),
  els: {},

  /* ---------- setup ---------- */
  init() {
    const $ = id => document.getElementById(id);
    this.els = {
      fab: $("music-fab"), panel: $("music-panel"), close: $("mp-close"),
      audioBtn: $("mp-audio"), audioTxt: $("mp-audio-txt"), q: $("mp-q"),
      list: $("mp-list"), title: $("mp-title"), artist: $("mp-artist"),
      seek: $("mp-seek"), cur: $("mp-cur"), dur: $("mp-dur"), play: $("mp-play"),
      prev: $("mp-prev"), next: $("mp-next"), vol: $("mp-vol"), msg: $("mp-msg"),
    };
    if (!this.els.fab || !this.els.panel) return;

    const raw = (typeof PLAYLIST !== "undefined" && Array.isArray(PLAYLIST)) ? PLAYLIST : [];
    this.tracks = raw.filter(t => t && t.file).map(t => ({
      title: t.title || t.file.replace(/\.[^.]+$/, ""),
      artist: t.artist || "",
      src: this.dir + t.file.split("/").map(encodeURIComponent).join("/"),
    }));

    const saved = this.load();
    const a = this.audio;
    a.preload = "metadata";
    a.volume = Math.min(1, Math.max(0, typeof saved.vol === "number" ? saved.vol : 0.7));
    a.muted = !!saved.muted;
    this.els.vol.value = Math.round(a.volume * 100);
    this.paintRange(this.els.vol, a.volume * 100);
    this.idx = (Number.isInteger(saved.idx) && saved.idx >= 0 && saved.idx < this.tracks.length) ? saved.idx : 0;

    this.bind();
    this.renderList();
    this.paintAudioChip();
    if (this.tracks.length) this.setTrack(this.idx, false);
    else this.paintNow();
    this.setOpen(false, true);
  },

  /* ---------- storage (boleh gagal, tidak masalah) ---------- */
  load() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch { return {}; } },
  save() {
    try {
      localStorage.setItem(this.KEY, JSON.stringify({
        idx: this.idx, vol: this.audio.volume, muted: this.audio.muted,
      }));
    } catch {}
  },

  /* ---------- events ---------- */
  bind() {
    const e = this.els, a = this.audio;

    e.fab.addEventListener("click", () => { this.sfx(); this.setOpen(!this.open); });
    e.close.addEventListener("click", () => { this.sfx(); this.setOpen(false); });

    e.audioBtn.addEventListener("click", () => {
      a.muted = !a.muted; this.paintAudioChip(); this.save();
    });

    e.play.addEventListener("click", () => this.toggle());
    e.prev.addEventListener("click", () => this.step(-1));
    e.next.addEventListener("click", () => this.step(1));

    e.q.addEventListener("input", () => { this.query = e.q.value; this.renderList(); });
    e.q.addEventListener("keydown", ev => {
      if (ev.key === "Enter") {
        const first = e.list.querySelector(".mp-item");
        if (first) { ev.preventDefault(); this.pick(+first.dataset.i); }
      }
    });

    e.list.addEventListener("click", ev => {
      const b = ev.target.closest(".mp-item");
      if (b) this.pick(+b.dataset.i);
    });
    e.list.addEventListener("keydown", ev => {            // ↑ ↓ pindah fokus antar lagu
      if (ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
      const items = [...e.list.querySelectorAll(".mp-item")];
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      ev.preventDefault();
      items[(i + (ev.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
    });

    e.seek.addEventListener("pointerdown", () => { this.seeking = true; });
    addEventListener("pointerup", () => { this.seeking = false; });
    e.seek.addEventListener("input", () => {
      if (isFinite(a.duration)) a.currentTime = (e.seek.value / 1000) * a.duration;
      this.paintRange(e.seek, e.seek.value / 10);
      e.cur.textContent = this.fmt(a.currentTime);
    });

    e.vol.addEventListener("input", () => {
      a.volume = e.vol.value / 100;
      if (a.muted && a.volume > 0) a.muted = false;
      this.paintRange(e.vol, e.vol.value); this.paintAudioChip(); this.save();
    });

    a.addEventListener("play", () => this.paintPlaying());
    a.addEventListener("pause", () => this.paintPlaying());
    a.addEventListener("ended", () => {
      if (this.tracks.length === 1) { a.currentTime = 0; a.play().catch(() => {}); }
      else this.step(1);
    });
    a.addEventListener("loadedmetadata", () => {
      e.dur.textContent = this.fmt(a.duration); e.msg.textContent = "";
    });
    a.addEventListener("durationchange", () => { e.dur.textContent = this.fmt(a.duration); });
    a.addEventListener("timeupdate", () => {
      if (this.seeking || !isFinite(a.duration) || !a.duration) return;
      const p = (a.currentTime / a.duration) * 1000;
      e.seek.value = p; this.paintRange(e.seek, p / 10);
      e.cur.textContent = this.fmt(a.currentTime);
    });
    a.addEventListener("error", () => {
      const t = this.tracks[this.idx];
      e.msg.textContent = t ? `Tidak bisa memutar “${t.title}”. Cek file di assets/music/.` : "";
      this.paintPlaying();
    });

    // tombol media di keyboard / layar kunci HP
    if ("mediaSession" in navigator) {
      const set = (n, f) => { try { navigator.mediaSession.setActionHandler(n, f); } catch {} };
      set("play", () => a.play().catch(() => {}));
      set("pause", () => a.pause());
      set("previoustrack", () => this.step(-1));
      set("nexttrack", () => this.step(1));
    }
  },

  /* Dipanggil Controller sebelum menangani tombol navigasi menu.
     true = tombol ini urusan pemutar musik, Controller jangan ikut bereaksi. */
  consumeKey(ev) {
    if (!this.els.panel) return false;
    if (ev.key === "Escape" && this.open) {
      ev.preventDefault();
      if (this.query && document.activeElement === this.els.q) {
        this.els.q.value = ""; this.query = ""; this.renderList();
      } else {
        this.setOpen(false);
      }
      return true;
    }
    const t = ev.target;
    return !!(t && t.closest && t.closest("#music-panel, #music-fab"));
  },

  sfx() { if (typeof Controller !== "undefined") Controller.play(); },

  /* ---------- open / close ---------- */
  setOpen(v, silent) {
    const { fab, panel } = this.els;
    this.open = v;
    panel.classList.toggle("open", v);
    panel.inert = !v;
    panel.setAttribute("aria-hidden", String(!v));
    fab.setAttribute("aria-expanded", String(v));
    fab.setAttribute("aria-label", v ? "Tutup pemutar musik" : "Buka pemutar musik");
    fab.classList.toggle("active", v);
    if (silent) return;
    if (v) {
      requestAnimationFrame(() => {
        panel.focus({ preventScroll: true });
        const on = this.els.list.querySelector(".mp-item.on");
        if (on) on.scrollIntoView({ block: "nearest" });
      });
    } else if (panel.contains(document.activeElement)) {
      fab.focus({ preventScroll: true });
    }
  },

  /* ---------- playback ---------- */
  setTrack(i, play) {
    const t = this.tracks[i];
    if (!t) return;
    this.idx = i;
    this.audio.src = t.src;
    this.els.msg.textContent = "";
    this.els.seek.value = 0; this.paintRange(this.els.seek, 0);
    this.els.cur.textContent = "0:00"; this.els.dur.textContent = "--:--";
    this.paintNow(); this.markActive(); this.save();
    if (play) this.audio.play().catch(() => {});
    this.paintPlaying();
  },

  pick(i) {
    this.sfx();
    if (i === this.idx) { this.toggle(); return; }
    this.setTrack(i, true);
  },

  toggle() {
    if (!this.tracks.length) return;
    if (this.audio.paused) this.audio.play().catch(() => {});
    else this.audio.pause();
  },

  step(d) {
    const n = this.tracks.length;
    if (!n) return;
    this.sfx();
    this.setTrack((this.idx + d + n) % n, true);
  },

  /* ---------- painting ---------- */
  fmt(s) {
    if (!isFinite(s) || s < 0) return "--:--";
    const m = Math.floor(s / 60), r = Math.floor(s % 60);
    return m + ":" + String(r).padStart(2, "0");
  },

  paintRange(el, pct) { el.style.setProperty("--p", pct + "%"); },

  paintAudioChip() {
    const off = this.audio.muted || this.audio.volume === 0;
    this.els.audioTxt.textContent = off ? "AUDIO OFF" : "AUDIO ON";
    this.els.audioBtn.setAttribute("aria-pressed", String(!off));
    this.els.audioBtn.classList.toggle("off", off);
  },

  paintNow() {
    const t = this.tracks[this.idx];
    this.els.title.textContent = t ? t.title : "Belum ada lagu";
    this.els.artist.textContent = t ? (t.artist || "—") : "Isi folder assets/music/";
    if (t && "mediaSession" in navigator && window.MediaMetadata) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t.title, artist: t.artist, album: "Portfolio",
        });
      } catch {}
    }
  },

  paintPlaying() {
    const playing = !this.audio.paused && !this.audio.error;
    this.els.panel.classList.toggle("is-playing", playing);
    this.els.fab.classList.toggle("playing", playing);
    this.els.play.setAttribute("aria-label", playing ? "Jeda" : "Putar");
  },

  markActive() {
    this.els.list.querySelectorAll(".mp-item").forEach(b => {
      const on = +b.dataset.i === this.idx;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", String(on));
    });
    const on = this.els.list.querySelector(".mp-item.on");
    if (on && this.open) on.scrollIntoView({ block: "nearest" });
  },

  renderList() {
    const list = this.els.list;
    list.textContent = "";
    const note = txt => {
      const d = document.createElement("div");
      d.className = "mp-empty"; d.textContent = txt; list.appendChild(d);
    };

    if (!this.tracks.length) {
      note("Belum ada lagu. Taruh file audio di assets/music/ lalu jalankan: python3 tools/scan_music.py");
      return;
    }

    const q = this.query.trim().toLowerCase();
    let shown = 0;
    this.tracks.forEach((t, i) => {
      if (q && !(t.title + " " + t.artist).toLowerCase().includes(q)) return;
      shown++;
      const b = document.createElement("button");
      b.type = "button"; b.className = "mp-item"; b.dataset.i = i;
      b.setAttribute("role", "option");

      const n = document.createElement("span");
      n.className = "mp-n"; n.textContent = String(i + 1).padStart(2, "0");

      const txt = document.createElement("span");
      txt.className = "mp-t";
      const ti = document.createElement("b"); ti.textContent = t.title;
      const ar = document.createElement("i"); ar.textContent = t.artist || "—";
      txt.append(ti, ar);

      const eq = document.createElement("span");
      eq.className = "mp-eq"; eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<i></i><i></i><i></i>";

      b.append(n, txt, eq);
      list.appendChild(b);
    });
    if (!shown) note(`Tidak ada hasil untuk “${this.query.trim()}”`);
    this.markActive();
  },
};
