# Roadmap — SM City

Sumber: Page "Desain Game: Kota Kecilku" (https://cursor.com/canvas/store-6ed701ff-01e2-4ba9-a6d2-bd2262ad9a07/ca561ae4-dabc-4bc1-93ed-ab0b45e232ea), diekspor 9 Des 2026.

Kriteria playable tiap fase ada di bagian [RM-01.Fx]. Prompt untuk tiap minggu ada di `docs/prompts.md`.

## [RM-01] Roadmap dan kriteria playable

| Fase | Fokus | Durasi (estimasi) |
| --- | --- | --- |
| F0 Uji teknis | Pipeline karakter 3D, uji performa di HP target | 6–8 minggu |
| F1 MVP | Kota kecil 3D, pembuat karakter, ganti baju, matematika semua umur, offline | 28–36 minggu |
| F2 | Mic, English bicara-baca-tulis, pet, adik bayi | 10–12 minggu |
| F3 | Kamera, gerak, AR, haptics, audio spasial | 12–16 minggu |
| F4 | Multiplayer bertingkat usia | 14–20 minggu |
| F5 | Ekstra: TV, kartu, event, usaha, investasi | Berkelanjutan |

Durasi mengasumsikan developer solo sekitar 10–15 jam per minggu dan sebagian besar aset 3D dibeli, bukan dibuat dari nol. Dibanding rencana 2D sebelumnya (Fase 1 sekitar 12 minggu), arah 3D semi-realistis kira-kira melipatgandakan Fase 1. Sampai Fase 4 butuh sekitar 1,5–2,5 tahun. Semuanya estimasi kasar.

### [RM-01.F0] Fase 0 · Uji teknis 3D

1. Satu karakter semi-realistis dengan 3 baju yang bisa diganti berjalan di HP anak dan satu HP kelas menengah.
2. Satu ruangan rumah dengan pencahayaan dipanggang mencapai 30 fps di setelan Sedang.
3. Ukuran build dan pemakaian RAM tercatat sebagai batas anggaran proyek.
4. Keputusan akhir: semi-realistis sanggup, atau turun ke gaya yang lebih sederhana.

### [RM-01.F1] Fase 1 · MVP playable

1. Anak 4 tahun bisa memainkan satu hari penuh tanpa membaca; orang dewasa bisa memainkan hari kerja dengan soal setingkatnya.
2. Pembuat karakter dengan slider dan minimal 30 baju, tersimpan per profil.
3. Rumah plus 3 lokasi kota (toko, sekolah atau kantor, taman), minimal 3 bab cerita.
4. Minimal 8 mini game matematika yang menyesuaikan dari hitung 1–5 sampai cicilan.
5. Profil keluarga, layar usia, parent gate, dan batas waktu main berfungsi.
6. Berjalan penuh dalam mode pesawat, target 60 fps (minimum 30) di setelan Sedang pada HP target, tanpa crash selama 3 sesi playtest.

### [RM-01.F2] Fase 2 · Mic dan English

1. Minimal 50 kata English dikenali offline, termasuk dari suara anak, dengan setiap percobaan dihargai di profil anak.
2. Membaca cerita dan menulis paragraf untuk profil 7+ dan 13+ berjalan dengan penilaian di HP.
3. Pet, adik bayi, tiup mic, dan tepuk tangan berfungsi; tidak ada audio keluar HP.

### [RM-01.F3] Fase 3 · Gerak, AR, dan 4D

1. Minimal 10 pose dan freeze dance terdeteksi pada anak dan dewasa, dengan tingkat peregangan sampai aerobik.
2. Mode AR menaruh karakter di lantai ruangan pada HP yang didukung ARCore; HP lain tetap bisa main tanpa AR.
3. Haptics dan audio spasial aktif dan bisa dimatikan.
4. Frame kamera tidak pernah disimpan atau dikirim; game tetap lancar selama sesi gerak 2 menit tanpa HP terlalu panas.

### [RM-01.F4] Fase 4 · Multiplayer bertingkat usia

1. Dua HP di rumah berbeda bisa saling berkunjung dan bermain di taman bersama.
2. Profil di bawah 13 hanya bisa berteman lewat kode yang disetujui orang tua dan hanya berkomunikasi dengan stiker, emoji, dan gestur.
3. Laporan dan blokir tersedia; orang tua bisa melihat dan menghapus teman serta data akun.
4. Sinkron hanya data karakter dan pose, bukan video atau audio.

### [RM-01.F5] Fase 5 · Ekstra

1. Tiap fitur dirilis sebagai update kecil yang berdiri sendiri.
2. Fitur online (cuaca, AI cloud) aktif hanya dengan izin dan tingkat usia yang sesuai.

## [RM-02] Rencana mingguan ke Fase 1

| Minggu | Fokus | Hasil |
| --- | --- | --- |
| 1–2 | Pasang Unity 6 + URP + Android Build Support, Git; build kosong ke HP anak; ukur spesifikasi HP | APK 3D kosong jalan |
| 3–4 | Uji UMA: satu karakter, 3 baju, slider; uji satu MetaHuman di Unity sebagai pembanding | Pilihan pipeline karakter |
| 5–6 | Satu ruangan dengan pencahayaan dipanggang, tiga setelan kualitas, profiling fps, RAM, panas | Anggaran performa |
| 7–8 | Prototipe kertas dan playtest dengan anak; pilih paket aset, tulis 3 bab dan profil usia | Keputusan Fase 0 selesai |
| 9–12 | Pembuat karakter: slider, warna, simpan per profil; kamera dan kontrol sentuh | Bisa membuat seluruh keluarga |
| 13–16 | Lemari dan ganti baju 3D, 30 baju pertama, perbaikan baju tembus badan | Ganti baju jalan |
| 17–20 | Rumah dan 3 lokasi kota, berpindah area, rutinitas harian, jam asli, kebutuhan | Satu hari bisa dilalui |
| 21–24 | Sistem bab berbasis data, 3 bab, reaksi lucu, NPC bos dan tetangga | 3 bab lengkap |
| 25–28 | 8 mini game matematika adaptif dari hitung 1–5 sampai cicilan; karier dan promosi | Matematika semua umur |
| 29–31 | Ekonomi: dompet, dana keluarga, toko, diskon, cicilan, celengan, grid dekorasi | Ekonomi jalan |
| 32–33 | Layar usia, parent gate, batas waktu, profil keluarga, uji offline | Keamanan jalan |
| 34–36 | Suara, musik, optimasi di HP murah, 3 playtest keluarga, build rilis atau Play internal testing | Lolos kriteria Fase 1 |

Latar IT membantu di setup build, Git, profiling, dan debugging. Bagian paling lama biasanya aset 3D, perbaikan baju, dan optimasi di HP, jadi keputusan di minggu 8 menentukan jadwal sisanya.

## [RM-03] Risiko

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Grafik semi-realistis berat di HP kelas menengah | Lag, panas, baterai cepat habis | Fase 0 dulu, setelan kualitas, kota dipecah per area |
| Biaya dan waktu aset 3D | Jadwal molor | Beli paket, satu kerangka bersama, mulai dari sedikit baju |
| Baju tembus badan saat ganti | Terlihat rusak | Alat penyembunyi bagian tubuh di UMA, uji tiap baju |
| Lisensi aset dan karakter | Tidak boleh dirilis | Cek lisensi; hindari konten Reallusion untuk pembuat karakter tanpa Enterprise |
| Wajah realistis terasa menyeramkan bagi anak | Anak tidak suka | Playtest dengan anak di Fase 0 |
| Kamera, 3D, dan model AI berjalan bersamaan | HP panas, fps turun | Turunkan setelan otomatis saat sesi gerak |
| AR dan pose memakai kamera berbeda | Fitur tidak bisa digabung | Sesi AR dan senam terpisah |
| Ukuran game besar | Sulit diunduh | Play Asset Delivery, unduh bertahap |
| Pengenalan suara anak kurang akurat | Anak frustrasi | Kosakata terbatas, tanpa mode gagal |
| App campuran usia dan chat dewasa | Risiko keamanan dan hukum | Aturan per profil, ruang campur pakai aturan anak, moderasi |
| Plugin komunitas berhenti dirawat | Build rusak | Kunci versi Unity dan plugin |
| Lingkup terlalu besar untuk satu orang | Tidak pernah selesai | Kunci tiap fase, ide baru masuk backlog |

## [RM-04] Pertanyaan terbuka

- HP apa yang dipakai anak dan keluarga (merek, tipe, RAM), dan apakah ada di daftar ARCore?
- Seberapa realistis yang masih diterima kalau HP tidak kuat: semi-realistis atau lebih sederhana?
- Berapa anggaran untuk aset 3D, artis, atau paket karakter?
- Hanya untuk keluarga sendiri, atau dirilis di Play Store untuk umum?
- Apakah chat dan voice chat dewasa memang dibutuhkan, mengingat beban moderasinya?
- Berapa jam per minggu yang realistis untuk proyek ini?
- Tema dunia apa yang paling disukai anak?
- Nama game: SM City (ditetapkan 9 Des 2026; sebelumnya nama kerja Kota Kecilku).
