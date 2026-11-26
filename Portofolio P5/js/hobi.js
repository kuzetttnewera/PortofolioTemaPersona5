/* =====================================================================
   HOBI — tab "Hobi" di dalam layar Skills: Game (rank, detail, galeri 3-7
   gambar) dan Hobi (nama + detail). Data ada di Model.hobi (js/model.js),
   gambar di assets/hobi/ (lihat assets/hobi/README.txt).
   ===================================================================== */

const Hobi = {

  view: "skills",      // "skills" | "hobi"
  tab: "game",         // "game" | "hobi"
  game: 0,
  built: false,
  lb: { list: [], i: 0, open: false },
  els: {},

  MAX_IMAGES: 7,
  EXT: ["jpg", "png", "webp", "jpeg"],
  GAME_DIR: "assets/hobi/games/",
  HOBBY_DIR: "assets/hobi/hobi/",

  init() {
    const $ = id => document.getElementById(id);
    this.els = {
      head: $("skills-head"), skillsView: $("sk-view-skills"), hobiView: $("sk-view-hobi"),
      tabs: [...document.querySelectorAll("[data-sk]")], sub: [...document.querySelectorAll("[data-hb]")],
      gamePane: $("hb-game"), hobbyPane: $("hb-hobi"), gameNav: $("hb-game-nav"),
      gameBody: $("hb-game-body"), hobbyGrid: $("hb-hobby-grid"),
      lb: $("lightbox"), lbImg: $("lb-img"), lbCount: $("lb-count"),
      lbPrev: $("lb-prev"), lbNext: $("lb-next"), lbClose: $("lb-close"),
    };
    if (!this.els.head) return;
    document.body.dataset.view = "skills";

    this.els.tabs.forEach(b => b.addEventListener("click", () => {
      b.blur(); if (b.dataset.sk !== this.view) { this.sfx(); this.setView(b.dataset.sk); }
    }));
    this.els.sub.forEach(b => b.addEventListener("click", () => {
      b.blur(); if (b.dataset.hb !== this.tab) { this.sfx(); this.setTab(b.dataset.hb); }
    }));

    const e = this.els;
    e.lbClose.addEventListener("click", () => this.closeLb());
    e.lbPrev.addEventListener("click", () => this.stepLb(-1));
    e.lbNext.addEventListener("click", () => this.stepLb(1));
    e.lb.addEventListener("click", ev => { if (ev.target === e.lb) this.closeLb(); });
  },

  sfx() { if (typeof Controller !== "undefined") Controller.play(); },

  h(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  },

  /* ---------- Skills <-> Hobi ---------- */
  setView(v, silent) {
    const e = this.els;
    this.view = v;
    e.skillsView.hidden = v !== "skills";
    e.hobiView.hidden = v !== "hobi";
    e.tabs.forEach(b => {
      const on = b.dataset.sk === v;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on));
    });
    document.body.dataset.view = v;
    const word = v === "hobi" ? "HOBI" : "SKILLS";
    if (e.head.dataset.ransom !== word) { e.head.dataset.ransom = word; View.ransomize(e.head); }
    if (v === "hobi") { this.build(); this.pop(e.hobiView); }
    else if (!silent) { View.animateSkillBars(); this.pop(e.skillsView); }
  },

  setTab(t) {
    const e = this.els;
    this.tab = t;
    e.gamePane.hidden = t !== "game";
    e.hobbyPane.hidden = t !== "hobi";
    e.sub.forEach(b => {
      const on = b.dataset.hb === t;
      b.classList.toggle("on", on); b.setAttribute("aria-selected", String(on));
    });
    this.pop(t === "game" ? e.gamePane : e.hobbyPane);
  },

  pop(el) {
    el.classList.remove("hb-in"); void el.offsetWidth; el.classList.add("hb-in");
  },

  /* ---------- build ---------- */
  build() {
    if (this.built) return;
    this.built = true;
    const data = Model.hobi || { games: [], hobbies: [] };
    const nav = this.els.gameNav;

    data.games.forEach((g, i) => {
      const b = this.h("button", "hb-chip" + (i === 0 ? " on" : ""), g.name);
      b.type = "button";
      b.addEventListener("click", () => { b.blur(); if (i !== this.game) { this.sfx(); this.selectGame(i); } });
      nav.appendChild(b);
    });
    this.selectGame(0, true);
    this.renderHobbies(data.hobbies);
  },

  selectGame(i, silent) {
    this.game = i;
    [...this.els.gameNav.children].forEach((b, j) => b.classList.toggle("on", j === i));
    this.renderGame((Model.hobi.games || [])[i]);
    if (!silent) this.pop(this.els.gameBody);
  },

  /* Muat gambar dengan mencoba beberapa ekstensi; onFail() jika semuanya tidak ada */
  loadImg(img, base, onOk, onFail) {
    let k = 0;
    img.onload = () => onOk && onOk();
    img.onerror = () => {
      if (++k < this.EXT.length) img.src = `${base}.${this.EXT[k]}`;
      else onFail && onFail();
    };
    img.src = `${base}.${this.EXT[0]}`;
  },

  renderGame(g) {
    const body = this.els.gameBody;
    body.replaceChildren();
    if (!g) {
      body.appendChild(this.h("p", "hb-hint", "Belum ada game. Tambahkan di js/model.js bagian hobi.games."));
      return;
    }

    // --- info ---
    const info = this.h("div", "hb-info");
    info.appendChild(this.h("h3", "hb-title", g.name));
    if (g.rank) {
      const r = this.h("div", "hb-rank");
      r.append(this.h("small", "", g.rankLabel || "RANK"), this.h("b", "", g.rank));
      info.appendChild(r);
    }
    if (g.stats && g.stats.length) {
      const grid = this.h("div", "hb-stats");
      g.stats.forEach(([label, value]) => {
        const s = this.h("div", "hb-stat" + (String(value).length > 20 ? " wide" : ""));
        s.append(this.h("small", "", label), this.h("b", "", value));
        grid.appendChild(s);
      });
      info.appendChild(grid);
    }
    if (g.desc) info.appendChild(this.h("p", "hb-desc", g.desc));

    // --- galeri (1.jpg ... 7.jpg, atau daftar manual g.images) ---
    const wrap = this.h("div", "hb-galwrap");
    wrap.appendChild(this.h("div", "grid-label", "Galeri")).prepend(this.h("span", "bar"));
    const grid = this.h("div", "hb-gallery");

    const manual = Array.isArray(g.images) && g.images.length ? g.images.slice(0, this.MAX_IMAGES) : null;
    const total = manual ? manual.length : this.MAX_IMAGES;

    for (let n = 1; n <= total; n++) {
      const btn = this.h("button", "hb-thumb");
      btn.type = "button"; btn.setAttribute("aria-label", `Perbesar gambar ${n} — ${g.name}`);
      const img = new Image();
      img.alt = `${g.name} ${n}`;
      if (manual) {
        img.onerror = () => btn.remove();
        img.src = manual[n - 1];
      } else {
        this.loadImg(img, `${this.GAME_DIR}${g.folder}/${n}`,
          null, () => btn.remove());
      }
      btn.appendChild(img);
      btn.addEventListener("click", () => { btn.blur(); this.openFrom(grid, img); });
      grid.appendChild(btn);
    }
    wrap.append(grid);
    body.append(info, wrap);
  },

  renderHobbies(list) {
    const grid = this.els.hobbyGrid;
    grid.replaceChildren();
    if (!list || !list.length) {
      grid.appendChild(this.h("p", "hb-hint", "Belum ada hobi. Tambahkan di js/model.js bagian hobi.hobbies."));
      return;
    }
    list.forEach(hb => {
      const card = this.h("article", "hb-hobby");
      if (hb.folder) {
        const fig = this.h("button", "hb-hobby-img");
        fig.type = "button"; fig.setAttribute("aria-label", `Perbesar gambar ${hb.name}`);
        const img = new Image(); img.alt = hb.name;
        this.loadImg(img, `${this.HOBBY_DIR}${hb.folder}`, null, () => fig.remove());
        fig.appendChild(img);
        fig.addEventListener("click", () => { fig.blur(); this.openLb([{ src: img.src, alt: hb.name }], 0); });
        card.appendChild(fig);
      }
      card.appendChild(this.h("h3", "hb-hobby-name", hb.name));
      if (hb.desc) card.appendChild(this.h("p", "hb-desc", hb.desc));
      grid.appendChild(card);
    });
  },

  /* ---------- lightbox ---------- */
  openFrom(grid, img) {
    const imgs = [...grid.querySelectorAll("img")];
    this.openLb(imgs.map(i => ({ src: i.src, alt: i.alt })), Math.max(0, imgs.indexOf(img)));
  },

  openLb(list, i) {
    const e = this.els;
    this.lb = { list, i, open: true };
    e.lb.hidden = false;
    e.lbPrev.hidden = e.lbNext.hidden = list.length < 2;
    this.paintLb();
    this.sfx();
    e.lbClose.focus({ preventScroll: true });
  },

  paintLb() {
    const { list, i } = this.lb, e = this.els;
    e.lbImg.src = list[i].src; e.lbImg.alt = list[i].alt;
    e.lbCount.textContent = list.length > 1 ? `${i + 1} / ${list.length}` : "";
  },

  stepLb(d) {
    const n = this.lb.list.length;
    if (n < 2) return;
    this.lb.i = (this.lb.i + d + n) % n;
    this.paintLb();
  },

  closeLb() {
    this.lb.open = false;
    this.els.lb.hidden = true;
    this.els.lbImg.removeAttribute("src");
  },

  /* Dipanggil Controller sebelum navigasi menu. true = tombol sudah ditangani di sini. */
  consumeKey(ev) {
    if (!this.els.head) return false;
    if (this.lb.open) {
      if (ev.key === "Escape") this.closeLb();
      else if (ev.key === "ArrowLeft") this.stepLb(-1);
      else if (ev.key === "ArrowRight") this.stepLb(1);
      else return false;
      ev.preventDefault();
      return true;
    }
    const typing = ev.target && ev.target.closest && ev.target.closest("input, textarea, select");
    if (ev.key === "Escape" && !typing &&
        Model.state.screen === "skills" && this.view === "hobi") {
      this.sfx(); this.setView("skills");
      return true;
    }
    return false;
  },
};
