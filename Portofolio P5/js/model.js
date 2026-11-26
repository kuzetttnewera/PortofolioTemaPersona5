/* =====================================================================
   MODEL — the data and state of the app. Never touches the DOM.
   Edit your content here: featured projects, skills, image overrides.
   ===================================================================== */

const Model = {

  githubUser: "kuzetttnewera",   // ISI: username GitHub-mu (kosongkan kalau belum ada)

  // Where the contact form delivers (via formsubmit.co relay)
  contactEmail: "kuzetttnewera@gmail.com",   // ISI: email tujuan form kontak

  // App state (read/written by the Controller, displayed by the View)
  state: {
    screen: "home",        // which screen is showing
    menuIndex: 0,          // selected item on the home menu
    reposLoaded: false,
    skillsBuilt: false,
  },

  // ---- Featured projects (hand-written, shown above the GitHub feed) ----
  featured: [
    {
      title: "Proyek 1 (Web Blogger)",
      tag: "Web", color: "#e60012",
      url: "https://karimmuhammad-xirpla.blogspot.com/", cta: "Lihat proyek →",
      img: "assets/projects/proyek1.png",
      desc: "Data Diri Saya Dalam Web Blogger Sederhana.",
    },
    {
      title: "Proyek 2 (Joki Gacha)",
      tag: "Lainnya", color: "#f1e05a",
      url: "https://instagram.com/rmzz.ghl", cta: "Lihat proyek →",
      img: "assets/projects/proyek2.png",
      desc: "Joki Gacha adalah proyek kedua saya yang dibuat untuk membantu pemain dalam grinding material gacha waifu, bisa dm saya di ig hehe.",
    },
  ],

  // Repos already shown in "featured" get hidden from the GitHub feed
  featuredRepoNames: [],

  // Shown if the GitHub API can't be reached
  fallbackRepos: [],

  // Optional thumbnail overrides: repo name → image path.
  // Anything not listed is looked up at assets/projects/<RepoName>.png
  projectImages: {
    // "DownloadGuard": "assets/projects/downloadguard.png",
  },

  langColors: {
    JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5",
    PHP: "#4F5D95", CSS: "#663399", HTML: "#e34c26",
    "Jupyter Notebook": "#DA5B0B", MATLAB: "#e16737", Java: "#b07219", C: "#555", "C++": "#f34b7d",
  },

  // ---- Skills screen ----
  skills: [
    { group: "Keahlian Utama ", items: [
      ["Gaming", 80], ["Coding", 65], ["Software", 70],
    ]},
    { group: "Keahlian Lain ", items: [
      ["Desain Grafis", 70], ["Editing", 70],
    ]},
    { group: "Bahasa", items: [
      ["Bahasa Indonesia", 85], ["Bahasa Jawa", 50], ["English", 75],
    ]},
  ],

  // ---- Hobi (Skills -> HOBI) ----
  // Gambar game: taruh 1.jpg ... 7.jpg di assets/hobi/games/<folder>/ (3-7 gambar, yang kosong disembunyikan).
  // Gambar hobi (opsional): assets/hobi/hobi/<folder>.jpg
  // Tambah game/hobi baru dengan menduplikat satu blok di bawah. Lihat assets/hobi/README.txt
  hobi: {
    games: [
      {
        name: "Mobile Legends: Bang Bang", folder: "mlbb",
        rank: "Mythical Immortal",
        stats: [                      // bebas: tambah/hapus baris [label, isi]
          ["Nickname", "kujet kapan yh?"], ["Skin", "450+"],
          ["Hero favorit (season ini)", "Ling, Saber, Alucard"],
        ],
        // desc: "[ISI: cerita singkat tentang game ini — opsional]",
      },
      {
        name: "Wuthering Waves", folder: "wuwa",
        rankLabel: "UNION LEVEL", rank: "80",
        stats: [
          ["Nickname", "kuzett"], ["Server", "Asia"],
          ["Karakter favorit", "Zani, Hiyuki, Hsin, Lucilla, Lynae"],
        ],
      },
      {
        name: "Zenless Zone Zero", folder: "zzz",
        rankLabel: "PROXY", rank: "Legendary (58)",
        stats: [
          ["Nickname", "kuzett"], ["Server", "Asia"],
          ["Karakter favorit", "Remielle, Yixuan, Claret, Velina"],
        ],
      },
    ],
    hobbies: [
      { name: "Menonton Anime", folder: "anime", desc: "Larping Dan Memahami Penulisan Karakter" },
      { name: "Desain Grafis", folder: "desain", desc: "Membuat Desain Untuk Kesenangan Pribadi" },
      { name: "Membuat Aplikasi", folder: "aplikasi", desc: "Menambahkan Pengalaman Koding" },
    ],
  },

  // ---- Credits screen ----
  // Ganti nama dan URL contoh berikut dengan data kedua kreator.
  credits: [
    { name: "Omicron69", role: "Kreator · GitHub", url: "https://github.com/Omicron69" },
    { name: "Atlus Game", role: "Assets · Game Company", url: "https://atlus.com/games/" },
  ],

  // ---- Data fetching ----
  async fetchRepos() {
    const skip = new Set(this.featuredRepoNames);
    if (!this.githubUser) return { repos: [], live: false };
    try {
      const res = await fetch(
        `https://api.github.com/users/${this.kuzetttnewera}/repos?per_page=100&sort=updated`
      );
      if (!res.ok) throw new Error(res.status);
      const repos = (await res.json()).filter(r => !r.fork && !skip.has(r.name));
      return { repos, live: true };
    } catch {
      return { repos: this.fallbackRepos.filter(r => !skip.has(r.name)), live: false };
    }
  },
};
