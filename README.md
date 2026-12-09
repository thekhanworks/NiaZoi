# Kota Kecilku

Game *life-sim* 3D semi-realistis untuk keluarga, perpaduan gaya **The Sims** (kebutuhan, antrean aksi, rumah potong) dan **inZOI** (karakter dan cahaya yang lebih realistis). Pemain mencari koin lewat **matematika**, **gerak tubuh**, dan nanti **English**. Desain mengikuti dokumen *"Desain Game: Kota Kecilku (life-sim anak 4 tahun)"*.

Target pertama adalah **Mac** (app Electron). Game juga jalan di browser apa pun yang mendukung WebGL2.

## Menjalankan di Mac

Kebutuhan: macOS 12 atau lebih baru dan [Node.js 20+](https://nodejs.org).

```bash
npm install
```

Mode pengembangan di browser (http://localhost:5173):

```bash
npm run dev
```

Jalankan sebagai app desktop:

```bash
npm run app
```

Bangun file `.dmg` dan `.zip` (Universal: Apple Silicon dan Intel) ke folder `release/`:

```bash
npm run mac
```

**Tanpa perlu build sendiri:** setiap push ke GitHub otomatis membangun `.dmg` di runner macOS (`.github/workflows/mac.yml`). Buka tab **Actions** di GitHub → run "Build Mac app" terbaru → unduh **Kota-Kecilku-mac** di bagian *Artifacts*.

App belum ditandatangani (unsigned). Pada pembukaan pertama, **klik kanan → Open** pada *Kota Kecilku.app*, atau buka *System Settings → Privacy & Security → Open Anyway*.

Uji:

```bash
npm test
```

```bash
npm run smoke
```

`npm run smoke` butuh `npm run dev` berjalan dan Playwright terpasang.

Parameter URL untuk debug: `?q=rendah|sedang|tinggi` (kualitas grafis), `?speed=4` (waktu game dipercepat).

## Kontrol

| Aksi | Mouse / keyboard | Gamepad |
|---|---|---|
| Pilih objek / orang | klik kiri → menu pie | — |
| Jalan | klik tanah | — |
| Putar kamera | klik kanan + seret, `Q` / `E` | — |
| Geser kamera | `W A S D` / panah | — |
| Zoom | scroll | — |
| Ikuti karakter | `Spasi` / tombol 🎯 | — |
| Putar furnitur saat menaruh | `R` | — |
| Getar (haptic) | — | rumble saat koin / misi |

Tombol 🧱 mengganti mode dinding (potong, rendah, penuh), 📷 mengambil foto, dan ⚙️ membuka pengaturan (dilindungi gerbang orang tua).

## Yang sudah ada (fase F1 / MVP)

| Pedoman PDF | Implementasi |
|---|---|
| Profil keluarga, layar umur netral, gerbang orang tua | `src/ui/screens.js`: pilih tahun lahir tanpa "kamu terlalu kecil", gerbang = tahan 2 detik + soal perkalian |
| 4 kelompok umur (3–6, 7–12, 13–17, 18+) | `src/game/age.js`: aturan per umur (tanpa kata "salah" untuk anak kecil, batas waktu, diskon/cicilan 13+) |
| 8 mini game matematika adaptif | `src/minigames/math.js` + `src/game/adaptive.js`: hitung, pola, koin pas, kasir, bangunan, koki, diskon, bank; level naik/turun otomatis 1–10 |
| ≥ 30 baju + misi baju sesuai cuaca | `src/game/catalog.js` (37 item), `src/game/missions.js` (cerah, hujan, dingin, pesta) |
| Kebutuhan, aksi, otonomi | `src/sim/*`: lapar, energi, bersih, senang, sosial; antrean aksi; AI utility; jalan A* |
| Rumah + 3 lokasi kota | rumah (kamar, kamar mandi, dapur, ruang tamu), Toko, Sekolah & Kantor, Bank & Kafe, rumah Nenek & Kakek, taman (kolam, ayunan, perosotan) |
| Minimal 3 bab cerita, misi baju bertema per bab | `src/game/chapters.js`: 1 Hari Pertama, 2 Pesta Ulang Tahun Dimas, 3 Siap ke Pantai, 4 Dokter Cilik Menjenguk Nenek, 5 Wawancara Kerja (13+). Tiap bab punya pembuka bergambar yang dibacakan, hadiah baju bertema, dan hadiah koin/bintang |
| Tes level awal + kesulitan adaptif | sesi sekolah/kerja pertama menjadi tes singkat; semua mini game mulai dari level hasil tes |
| Misi harian: hitungan + gerak | misi 🤸 senam setiap hari untuk semua umur |
| Ekonomi: harga, celengan, diskon, cicilan | `src/game/economy.js`, toko dan bank di `src/ui/panels.js` |
| Gerak tubuh = koin | aksi Senam / Dansa (kamera tubuh di fase F3) |
| Batas waktu bermain | diatur orang tua; layar "waktunya istirahat" yang lembut |
| Offline & privasi | semua data di `localStorage` perangkat (dengan cadangan `.bak`), tanpa server, tanpa iklan, tanpa analitik |
| Bisa dimainkan tanpa membaca | narator suara (TTS id-ID); untuk anak kecil, label menu dibacakan saat disentuh |

**"4D" yang sudah ada:** audio spasial HRTF (burung, jangkrik, air, mobil, langkah kaki), getaran gamepad, siang/malam dan cuaca hidup, serta jam yang bisa mengikuti jam Mac (mode "asli").

## Teknologi

- **three.js** r187 (WebGL2): PBR + tekstur prosedural, langit fisik dan awan, IBL (PMREM), bayangan PCF lembut, GTAO, SMAA, bloom malam, tone mapping ACES. Preset kualitas rendah, sedang, tinggi.
- **Karakter**: Quaternius *Universal Animation Library* (46 animasi, rig Mannequin). Baju memakai *region shader* pada pose dasar sehingga tidak tembus. Wajah, rambut, dan topi menempel di tulang kepala. Proporsi tubuh mengikuti umur.
- **Vite** untuk build, **Electron** + **electron-builder** untuk app Mac.
- **Agent skills gamedev** di `.claude/skills/` (diambil dari [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills), Apache-2.0): three.js scene, glTF, material dan cahaya, UI/UX game, AI game, save system, kamera, audio, game feel, performa, input, dialog.

## Struktur

```
src/
  core/        rng berbenih
  engine/      grafis, tekstur, audio, penggabung mesh statis
  char/        karakter (rig, baju, wajah, rambut)
  sim/         kebutuhan, jam, navigasi, aksi, Sim & hewan
  world/       props & kota
  game/        umur, ekonomi, katalog, misi, simpanan, orkestrator (game.js)
  minigames/   generator soal matematika
  ui/          layar, HUD, panel, mini game
desktop/       proses utama Electron (protokol app://, CSP, foto ke ~/Pictures)
tests/         unit (node --test) + smoke Playwright
dev/           alat bantu (preview karakter, screenshot)
```

## Peta jalan

- **F2**: lebih banyak lokasi (pasar, rumah sakit), pekerjaan orang dewasa, hubungan dan keluarga multi-generasi.
- **F3**: kamera tubuh (MediaPipe Pose, lokal di perangkat) untuk senam/dansa, dengan izin dari gerbang orang tua.
- **F4**: English lewat mikrofon (pengenalan suara di perangkat), dialog bilingual.
- **F5**: AR (WebXR / Vision Pro), main bersama keluarga di jaringan lokal.

## Lisensi aset & kredit

- Animasi karakter: Quaternius, *Universal Animation Library*, **CC0** (`public/assets/models/LICENSE-Quaternius-CC0.txt`).
- Skills: gamedev-skills, **Apache-2.0** (`.claude/skills/LICENSE-*`, `NOTICE-*`).
- three.js: MIT.
