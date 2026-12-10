# Progress — SM City

Centang `[x]` setelah prompt selesai dan Cek berhasil lulus. Tulis tanggal dan commit hash di belakangnya.

## Fase

- [ ] Fase 0 · Uji teknis 3D (kriteria: docs/roadmap.md [RM-01.F0])
- [ ] Fase 1 · MVP playable ([RM-01.F1])
- [ ] Fase 2 · Mic dan English ([RM-01.F2])
- [ ] Fase 3 · Gerak, AR, dan 4D ([RM-01.F3])
- [ ] Fase 4 · Multiplayer bertingkat usia ([RM-01.F4])
- [ ] Fase 5 · Ekstra ([RM-01.F5])

## Prompt

### Fase 0 · Minggu 1–2: setup

- [x] #1 [P-01] Struktur proyek dan Git — 2026-12-09 · e909562 (screenshot: docs/screenshots/p01-project-window.png)
- [x] #2 [P-02] Cek koneksi MCP dan proyek — 2026-12-09 · 029db61 (laporan MCP: Unity 6000.3.30f1, URP PC_RPAsset, Android aktif, 46 package)
- [x] #3 [P-03] Player Settings Android — 2026-12-09 · 521ca2e (screenshot: docs/screenshots/p03-*.png)
- [x] #4 [P-04] Scene Boot dan overlay FPS — 2026-12-09 · e747a77 (Editor M-series Mac: 304 fps, 1% low 17, mem 498/948 MB; screenshot: docs/screenshots/p04-boot-playmode.png)
- [x] #5 [P-05] Skrip build dan pasang ke HP — 2026-12-10 · 1b64831 (SM-N950F Note 8: 30 fps [batas bawaan], 1% low 29,8, mem 124/229 MB; screenshot: docs/screenshots/p05-hp-overlay.png; docs/perangkat.md)

### Fase 0 · Minggu 3–4: pipeline karakter

- [x] #6 [P-06] Rencana UMA 2 (plan dulu) — 2026-12-10 · bb174da (docs/rencana-uma.md, disetujui)
- [x] #7 [P-07] Scene uji UMA dan 3 baju — 2026-12-10 · 4a456fb (screenshot: docs/screenshots/p07-baju1-kaos.png, p07-baju2-olahraga.png, p07-baju3-gaun.png; Console 0 error; PlayMode test 1/1 lulus)
- [x] #8 [P-08] Slider DNA dan simpan resep — 2026-12-10 · 7d18643 (PlayMode test 2/2 lulus; screenshot: docs/screenshots/p08-sebelum-slider.png, p08-sesudah-slider.png, p08-setelah-muat.png; Console 0 error)
- [x] #9 [P-09] Ukur UMA di HP — 2026-12-10 · bf78898 (angka HP SM-N950F di docs/anggaran-performa.md: 30 fps terkunci, 30 draw call, BuildCharacter 72–107 ms, memori 2 GB; screenshot docs/screenshots/p09-hp-test-uma.png)
- [ ] #10 [P-10] Pembanding MetaHuman (opsional) — dilewati 2026-12-10 atas keputusan pengguna (FBX MetaHuman tidak tersedia, Unreal tidak terpasang)
- [ ] #11 [P-11] Animasi Mixamo
- [ ] #12 [P-12] Blender ke Unity

### Fase 0 · Minggu 5–6: ruangan dan kualitas

- [ ] #13 [P-13] Kamar dengan lighting dipanggang
- [ ] #14 [P-14] Tiga setelan kualitas
- [ ] #15 [P-15] Profiling di HP

### Fase 0 · Minggu 7–8: keputusan

- [ ] #16 [P-16] Keputusan Fase 0
- [ ] #17 [P-17] Data bab, profil usia, dan baju

### Fase 1 · Minggu 9–12: pembuat karakter

- [ ] #18 [P-18] Rencana pembuat karakter (plan dulu)
- [ ] #19 [P-19] ProfileStore
- [ ] #20 [P-20] UI pembuat karakter
- [ ] #21 [P-21] Kontrol sentuh kamera
- [ ] #22 [P-22] Layar usia dan parent gate

### Fase 1 · Minggu 13–16: ganti baju 3D

- [ ] #23 [P-23] Rencana lemari (plan dulu)
- [ ] #24 [P-24] WardrobeController
- [ ] #25 [P-25] 30 baju dan screenshot otomatis
- [ ] #26 [P-26] Perbaiki baju tembus
- [ ] #27 [P-27] Penilai baju dan reaksi

### Fase 1 · Minggu 17–20: rumah, kota, rutinitas

- [ ] #28 [P-28] Rencana area kota (plan dulu)
- [ ] #29 [P-29] Empat area dan AreaLoader
- [ ] #30 [P-30] Jam asli dan rutinitas harian
- [ ] #31 [P-31] Kebutuhan karakter
- [ ] #32 [P-32] Jalan dan interaksi objek

### Fase 1 · Minggu 21–24: bab cerita

- [ ] #33 [P-33] Rencana ChapterRunner (plan dulu)
- [ ] #34 [P-34] Implementasi ChapterRunner
- [ ] #35 [P-35] Tiga bab dan NPC
- [ ] #36 [P-36] Varian hari kerja dewasa

### Fase 1 · Minggu 25–28: matematika semua umur

- [ ] #37 [P-37] Rencana kerangka mini game (plan dulu)
- [ ] #38 [P-38] Hitung benda dan pola (3–6)
- [ ] #39 [P-39] Bayar koin pas dan pasangan sepatu (3–6)
- [ ] #40 [P-40] Kasir kembalian dan luas-keliling (7–12)
- [ ] #41 [P-41] Diskon bertingkat dan cicilan (13+)
- [ ] #42 [P-42] Combo, karier, dan promosi

### Fase 1 · Minggu 29–31: ekonomi

- [ ] #43 [P-43] Dompet, dana keluarga, celengan
- [ ] #44 [P-44] Toko dengan aturan usia
- [ ] #45 [P-45] Grid dekorasi rumah
- [ ] #46 [P-46] Simulasi keseimbangan ekonomi

### Fase 1 · Minggu 32–33: keamanan dan offline

- [ ] #47 [P-47] Batas waktu dan karakter tidur
- [ ] #48 [P-48] Ganti profil keluarga
- [ ] #49 [P-49] Audit offline dan privasi

### Fase 1 · Minggu 34–36: polish dan rilis

- [ ] #50 [P-50] Pipeline suara
- [ ] #51 [P-51] Optimasi di HP murah
- [ ] #52 [P-52] Log playtest lokal
- [ ] #53 [P-53] Build rilis dan cek kriteria

## Kriteria Fase 1 (dari docs/roadmap.md)

- [ ] Anak 4 tahun bisa memainkan satu hari penuh tanpa membaca; orang dewasa bisa memainkan hari kerja dengan soal setingkatnya.
- [ ] Pembuat karakter dengan slider dan minimal 30 baju, tersimpan per profil.
- [ ] Rumah plus 3 lokasi kota (toko, sekolah atau kantor, taman), minimal 3 bab cerita.
- [ ] Minimal 8 mini game matematika yang menyesuaikan dari hitung 1–5 sampai cicilan.
- [ ] Profil keluarga, layar usia, parent gate, dan batas waktu main berfungsi.
- [ ] Berjalan penuh dalam mode pesawat, target 60 fps (minimum 30) di setelan Sedang pada HP target, tanpa crash selama 3 sesi playtest.

## Keputusan

Format: `- <tanggal> · prompt #N · <keputusan> · alasan: <alasan>`

- 2026-12-09 · setup · Auto-run lewat scripts/run-prompts.sh, satu sesi baru per prompt, model dipilih per kata kunci · alasan: hemat token dan konteks bersih per prompt.
- 2026-12-09 · setup · Kata kunci Opus ditambah "privasi" dan "parent"; prompt butuh HP dideteksi dari adb/logcat/"di/ke HP" · alasan: parent gate dan audit privasi termasuk keamanan anak; prompt HP tidak bisa lulus tanpa perangkat.
- 2026-12-09 · setup · Commit per prompt memakai format "prompt #N: <judul>" (menggantikan "fase1: ...") · alasan: instruksi setup hemat token.
- 2026-12-09 · prompt #5 · Build dev menghasilkan APK (buildAppBundle=false) ke Builds/ yang di-.gitignore; docs/build.md memuat perintah adb Debian sesuai prompt plus catatan path adb macOS · alasan: adb install butuh APK, dan laptop sekarang macOS dengan adb belum di PATH.
- 2026-12-10 · prompt #5 · Perubahan otomatis Unity saat build pertama (prefilter shader Mobile_RPAsset, preloadedAssets, batching Android di ProjectSettings) ikut di-commit · alasan: dibuat Unity sendiri saat build, bukan ditulis manual; supaya git status bersih.
- 2026-12-10 · prompt #5 · FPS HP terkunci 30 karena targetFrameRate bawaan Android; belum diubah · alasan: satu fitur per tugas, diatur bersama setelan kualitas Rendah/Sedang/Tinggi.

- 2026-12-10 · prompt #6 · Ras uji UMA HumanFemaleDCS · alasan: disetujui pengguna.
- 2026-12-10 · prompt #6 · UI uji UMA pakai UI Toolkit · alasan: sesuai CLAUDE.md, disetujui pengguna.
- 2026-12-10 · prompt #6 · Fase 0 tanpa Addressables untuk UMA (Global Library biasa), diputuskan ulang setelah #16 · alasan: sederhana dulu, disetujui pengguna.
- 2026-12-10 · prompt #6 · Format simpan resep: compressed AvatarDefinition string, lokal saja · alasan: kecil dan siap multiplayer, disetujui pengguna.

- 2026-12-10 · prompt #7 · Pakai UMA 3.1.7 (penerus UMA 2 di Asset Store), ras uji "Human Female 3.0" pengganti HumanFemaleDCS · alasan: UMA 2 tidak lagi ada di Asset Store, disetujui pengguna; API DCA sama.
- 2026-12-10 · prompt #7 · Tiga baju uji: Kaos (tshirt/shorts turquoise), Olahraga (sweater + celana granit), Gaun (dress tenis) dari recipe bawaan UMA 3; atasan sport bra tidak dipakai · alasan: pantas untuk anak.
- 2026-12-10 · prompt #7 · Namespace skrip baru SMCity.Test dengan asmdef sendiri (SMCity.Test, SMCity.Tests.PlayMode) · alasan: ikut FpsOverlay (SMCity.DebugTools) dan supaya bisa dites PlayMode.
- 2026-12-10 · prompt #7 · Scene uji dibangun lewat Unity MCP (execute_code), tidak lewat ProjectSettings; Test_UMA belum dimasukkan ke Build Settings · alasan: ProjectSettings hanya diubah bila prompt meminta; masuk build di prompt #9.

- 2026-12-10 · prompt #7 · Assets/UMA (939 MB) tidak di git; impor ulang UMA 3.1.7 per docs/build.md · alasan: repo tetap kecil, disetujui pengguna.
- 2026-12-10 · prompt #7 · Perubahan ProjectSettings dari impor UMA: tag UMAKeepChain/UMAIgnore disimpan, preload InputSystem_Actions dikembalikan; Enter Play Mode Options sudah kembali ke nilai lama sendiri (tidak ada perubahan) · alasan: tag dibutuhkan UMA, disetujui pengguna.

## Catatan

- (kosong)
