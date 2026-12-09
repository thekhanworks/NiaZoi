# Prompt Claude Code — Kota Kecilku

Sumber: Page "Desain Game: Kota Kecilku" (https://cursor.com/canvas/store-6ed701ff-01e2-4ba9-a6d2-bd2262ad9a07/ca561ae4-dabc-4bc1-93ed-ab0b45e232ea), diekspor 9 Des 2026.

Cara pakai: minta Claude `Jalankan prompt #N`. Claude membaca prompt N di file ini, mengerjakannya, mengecek bagian Cek berhasil, lalu mencentang `docs/progress.md`.

## [PR-00] Aturan urutan

Jalankan berurutan, satu prompt per sesi kerja kecil. Prompt bertanda plan dulu harus disetujui sebelum lanjut. Commit setelah tiap prompt berhasil.

Jumlah prompt: 53 (P-01 sampai P-53), ditambah 6 pola perbaikan (FX-1 sampai FX-6).

## [PR-01] Fase 0 · Minggu 1–2: setup

### Prompt #1 [P-01] — Struktur proyek dan Git

````
Baca CLAUDE.md. Buat folder Assets/_KotaKecilku/{Scripts,Scenes,Prefabs,Art,Settings,Tests,Editor} dan docs/. Tambahkan .gitignore Unity standar dan .gitattributes Git LFS untuk *.fbx, *.glb, *.png, *.tga, *.psd, *.wav, *.mp3. Jangan ubah apa pun di luar folder itu. Ambil screenshot Project window lewat Unity MCP, lalu commit "fase0: struktur proyek".
````

**Cek berhasil:** git status bersih, git lfs track menampilkan pola file, folder terlihat di screenshot.

### Prompt #2 [P-02] — Cek koneksi MCP dan proyek

````
Lewat Unity MCP, laporkan: versi Unity, render pipeline aktif, platform build aktif, dan daftar package terpasang. Pastikan URP aktif dan platform Android. Kalau belum, jelaskan langkah manual yang harus saya lakukan, jangan menebak.
````

**Cek berhasil:** Laporan menyebut Unity 6 LTS, URP, Android.

### Prompt #3 [P-03] — Player Settings Android

````
Atur Player Settings Android: Scripting Backend IL2CPP, Target Architectures hanya ARM64, Minimum API Level 26, Target API Level tertinggi yang terpasang, Graphics API Vulkan lalu OpenGLES3, package name com.khanha.kotakecilku, orientasi landscape. Tampilkan tabel nilai sebelum dan sesudah, lalu commit.
````

**Cek berhasil:** Screenshot Player Settings cocok dengan tabel.

### Prompt #4 [P-04] — Scene Boot dan overlay FPS

````
Buat scene Assets/_KotaKecilku/Scenes/Boot.unity berisi kamera, directional light, satu kubus berputar, dan skrip Scripts/Debug/FpsOverlay.cs yang menampilkan fps rata-rata 1 detik, 1% low, dan memori terpakai di pojok kiri atas. Jadikan scene 0 di Build Settings. Masuk Play Mode 5 detik, ambil screenshot, laporkan angkanya.
````

**Cek berhasil:** Screenshot Play Mode menampilkan angka fps dan memori.

### Prompt #5 [P-05] — Skrip build dan pasang ke HP

````
Buat Editor/BuildAndroid.cs dengan menu KotaKecilku/Build Android Dev yang membangun APK ke Builds/KotaKecilku-dev.apk (Development Build, Autoconnect Profiler). Tulis juga perintah adb di Debian untuk memasang APK dan memfilter logcat tag Unity. Simpan perintahnya di docs/build.md.
````

**Cek berhasil:** APK terpasang di HP anak dan overlay FPS terlihat; model HP, RAM, dan fps dicatat di docs/perangkat.md.

## [PR-02] Fase 0 · Minggu 3–4: pipeline karakter

### Prompt #6 [P-06] — Rencana UMA 2 (plan dulu)

````
Mode rencana, jangan tulis kode. Saya mau UMA 2 untuk karakter semi-realistis dengan slider dan ganti baju. Jelaskan: langkah manual impor UMA 2 dari Asset Store, peran DynamicCharacterAvatar, wardrobe recipe, DNA, cara menyimpan resep sebagai string, pengaturan atlas dan generator untuk Android, dan cara mengurangi tulang. Tulis rencana file dan scene uji di docs/rencana-uma.md, lalu tunggu persetujuan saya.
````

**Cek berhasil:** docs/rencana-uma.md ada, belum ada kode baru.

### Prompt #7 [P-07] — Scene uji UMA dan 3 baju

````
UMA 2 sudah saya impor. Buat Scenes/Test_UMA.unity: satu DynamicCharacterAvatar dengan ras manusia bawaan, kamera yang bisa diputar, dan 3 tombol UI untuk 3 baju bawaan UMA. Skrip Scripts/Test/UmaWardrobeTest.cs memanggil SetSlot lalu BuildCharacter. Masuk Play Mode, klik tiap tombol, ambil screenshot tiap baju.
````

**Cek berhasil:** 3 screenshot berbeda dan Console tanpa error.

### Prompt #8 [P-08] — Slider DNA dan simpan resep

````
Tambah 4 slider di Test_UMA: tinggi, berat badan, ukuran kepala, lebar bahu, lewat DNA UMA. Tambah tombol Simpan dan Muat yang menyimpan resep sebagai string ke file JSON di Application.persistentDataPath. Tulis PlayMode test Tests/UmaRecipeTests.cs: ubah DNA, simpan, muat ulang, bandingkan nilai.
````

**Cek berhasil:** PlayMode test hijau; screenshot karakter sebelum dan sesudah slider.

### Prompt #9 [P-09] — Ukur UMA di HP

````
Atur atlas UMA 1024 dan skala generator untuk Android, tambahkan Test_UMA ke build, lalu bantu saya membaca Profiler yang tersambung ke HP: fps, draw call, waktu BuildCharacter, memori. Buat tabel di docs/anggaran-performa.md.
````

**Cek berhasil:** Tabel berisi angka dari HP asli, bukan Editor.

### Prompt #10 [P-10] — Pembanding MetaHuman (opsional)

````
Ada satu MetaHuman yang saya ekspor sebagai FBX di Art/MetaHuman/. Impor dengan rig Humanoid, pakai LOD paling ringan, laporkan jumlah tulang dan vertex, pasang di Scenes/Test_MetaHuman.unity, lalu ukur fps di HP. Tambahkan perbandingan dengan UMA di docs/anggaran-performa.md dan beri rekomendasi.
````

**Cek berhasil:** Tabel perbandingan UMA vs MetaHuman dan satu rekomendasi tertulis.

### Prompt #11 [P-11] — Animasi Mixamo

````
Saya taruh animasi idle dan walk dari Mixamo (FBX without skin) di Art/Animations/. Set Rig Humanoid, buat Animator Controller CharacterBase.controller dengan transisi idle dan walk lewat parameter float Speed, pasang ke avatar UMA di Test_UMA. Tambah tombol uji jalan, masuk Play Mode, ambil 2 screenshot.
````

**Cek berhasil:** Karakter idle lalu berjalan tanpa kaki menembus lantai.

### Prompt #12 [P-12] — Blender ke Unity

````
Lewat MCP for Blender, buat topi bucket sederhana yang pas untuk kepala karakter dewasa rata-rata, material PBR, lalu ekspor GLB dan impor ke Unity mengikuti skill blender-to-unity (glTFast). Normalisasi skala, pasang ke tulang kepala avatar di Test_UMA. Ambil screenshot depan dan samping.
````

**Cek berhasil:** Topi duduk di kepala dengan skala benar di kedua screenshot.

## [PR-03] Fase 0 · Minggu 5–6: ruangan dan kualitas

### Prompt #13 [P-13] — Kamar dengan lighting dipanggang

````
Buat Scenes/Test_Kamar.unity: kamar 4 x 4 m dari paket interior di Art/Interior, jendela dengan cahaya matahari, material PBR dari Art/Materials (ambientCG/Poly Haven). Tandai objek statis, bake lighting, tambah satu reflection probe dan light probe di sekitar karakter. Screenshot sebelum dan sesudah bake.
````

**Cek berhasil:** Dua screenshot; sesudah bake terlihat bayangan lembut dan pantulan.

### Prompt #14 [P-14] — Tiga setelan kualitas

````
Buat 3 URP Asset di Settings/: URP_Rendah, URP_Sedang, URP_Tinggi sesuai tabel di dokumen desain (render scale 0.7/0.85/1.0, bayangan, batas tekstur). Skrip Scripts/Core/QualityManager.cs untuk ganti setelan saat runtime dan menyimpan pilihan per HP. Tambah menu debug. Screenshot Test_Kamar di tiap setelan.
````

**Cek berhasil:** 3 screenshot berbeda; ganti setelan di Play Mode tanpa error.

### Prompt #15 [P-15] — Profiling di HP

````
Build Test_Kamar berisi 1 karakter UMA utama + 4 NPC UMA. Bantu saya menjalankan 3 menit per setelan dan mencatat: fps rata-rata, 1% low, memori, status panas lewat adb shell dumpsys thermalservice, dan ukuran APK. Isi docs/anggaran-performa.md dan beri daftar optimasi kalau Sedang di bawah 60 fps.
````

**Cek berhasil:** Tabel 3 setelan terisi; ada daftar optimasi bila target belum tercapai.

## [PR-04] Fase 0 · Minggu 7–8: keputusan

### Prompt #16 [P-16] — Keputusan Fase 0

````
Rangkum docs/anggaran-performa.md jadi keputusan: semi-realistis sanggup atau turun gaya, jumlah karakter maksimal di layar, ukuran tekstur, anggaran memori. Usulkan perubahan bagian Batas teknis di CLAUDE.md dan tunggu persetujuan sebelum mengubahnya.
````

**Cek berhasil:** CLAUDE.md diperbarui dan commit fase0: keputusan.

### Prompt #17 [P-17] — Data bab, profil usia, dan baju

````
Buat ScriptableObject di Scripts/Data: ChapterData (momen, tema, misi baju, hadiah), AgeProfile (3–6, 7–12, 13–17, 18+ dengan aturan masing-masing), OutfitItem (slot, tag tema, harga, usia minimal, resep UMA). Buat aset contoh bab Pantai, Ulang Tahun, Hari Hujan. Belum ada gameplay. Tulis EditMode test yang memuat semua aset.
````

**Cek berhasil:** Aset terlihat di Inspector dan EditMode test hijau.

## [PR-05] Fase 1 · Minggu 9–12: pembuat karakter

### Prompt #18 [P-18] — Rencana pembuat karakter (plan dulu)

````
Mode rencana: rancang pembuat karakter: scene CharacterCreator, data CharacterProfile, ProfileStore (JSON di Application.persistentDataPath, maksimal 6 profil), UI preset dan slider. Profil 3–6 hanya memakai preset besar tanpa slider. Tulis diagram kelas dan daftar file di docs/rencana-creator.md, tunggu persetujuan.
````

**Cek berhasil:** Rencana disetujui sebelum ada kode.

### Prompt #19 [P-19] — ProfileStore

````
Implementasikan Scripts/Profiles/CharacterProfile.cs dan ProfileStore.cs sesuai docs/rencana-creator.md: nama, kelompok usia, resep UMA, dompet koin, tanggal dibuat. Tulis EditMode test simpan, muat, hapus, dan batas 6 profil.
````

**Cek berhasil:** EditMode test hijau.

### Prompt #20 [P-20] — UI pembuat karakter

````
Buat Scenes/CharacterCreator.unity dengan UI Toolkit: panel 8 preset wajah, slider tinggi, tubuh, warna kulit, gaya dan warna rambut, tombol Acak dan Simpan. Tombol minimal 120 px agar mudah untuk anak. Ambil screenshot di 1920x1080 dan 1280x720.
````

**Cek berhasil:** Dua screenshot rapi; simpan lalu buka ulang menampilkan karakter yang sama.

### Prompt #21 [P-21] — Kontrol sentuh kamera

````
Tambah kontrol sentuh dengan Input System di CharacterCreator: geser satu jari memutar karakter, cubit untuk zoom (batas dekat dan jauh), ketuk dua kali untuk reset. Uji di Device Simulator lalu build ke HP.
````

**Cek berhasil:** Putar, zoom, dan reset bekerja di HP asli.

### Prompt #22 [P-22] — Layar usia dan parent gate

````
Buat alur pertama kali: layar usia netral (pilih tahun lahir, tanpa nilai bawaan dewasa), lalu parent gate (tahan tombol 3 detik + soal perkalian dua digit) sebelum membuat profil 13+ atau membuka Pengaturan. Profil yang usianya belum jelas diperlakukan sebagai anak. Tulis PlayMode test untuk gate.
````

**Cek berhasil:** PlayMode test: tanpa jawaban benar, gate tidak terbuka.

## [PR-06] Fase 1 · Minggu 13–16: ganti baju 3D

### Prompt #23 [P-23] — Rencana lemari (plan dulu)

````
Mode rencana: sistem lemari 3D: OutfitItem, kepemilikan per profil, UI kategori (atasan, bawahan, sepatu, aksesoris, set), preview langsung, dan cara mencegah baju tembus badan dengan fitur UMA (mesh hide, suppress). Tulis di docs/rencana-lemari.md, tunggu persetujuan.
````

**Cek berhasil:** Rencana disetujui.

### Prompt #24 [P-24] — WardrobeController

````
Implementasikan Scripts/Wardrobe/WardrobeController.cs dan Scenes/Wardrobe.unity sesuai rencana: kategori, ketuk atau seret item ke karakter, preview langsung, simpan pakaian aktif ke profil. Masuk Play Mode, buat 5 kombinasi, screenshot masing-masing.
````

**Cek berhasil:** 5 screenshot kombinasi berbeda; pakaian tersimpan setelah restart.

### Prompt #25 [P-25] — 30 baju dan screenshot otomatis

````
Buat 30 aset OutfitItem dari baju di Art/Outfits, beri tag tema (pantai, pesta, hujan, sekolah, kantor, tidur, olahraga) dan harga sesuai tabel ekonomi. Buat skrip editor yang memakaikan tiap item dan menyimpan screenshot depan, samping, belakang ke docs/screens/outfits/. Laporkan item yang tembus badan.
````

**Cek berhasil:** 90 screenshot ada dan daftar item bermasalah tertulis.

### Prompt #26 [P-26] — Perbaiki baju tembus

````
Untuk tiap item di daftar masalah: pasang mesh hide UMA, atau sesuaikan mesh di Blender lewat MCP for Blender lalu impor ulang. Jalankan ulang skrip screenshot hanya untuk item itu dan tunjukkan sebelum dan sesudah.
````

**Cek berhasil:** Tidak ada kulit atau badan yang menembus baju di screenshot ulang.

### Prompt #27 [P-27] — Penilai baju dan reaksi

````
Buat Scripts/Wardrobe/OutfitJudge.cs: skor kecocokan 0–100 dari tag outfit terhadap tema bab, lalu memicu reaksi (senang, kedinginan, kepanasan, malu-lucu) dengan animasi dan suara placeholder. Profil anak tidak pernah melihat kata salah. Tulis EditMode test untuk 6 kombinasi.
````

**Cek berhasil:** EditMode test hijau; screenshot reaksi kedinginan.

## [PR-07] Fase 1 · Minggu 17–20: rumah, kota, rutinitas

### Prompt #28 [P-28] — Rencana area kota (plan dulu)

````
Mode rencana: struktur area: Rumah, TokoBaju, SekolahKantor, Taman sebagai scene terpisah yang dimuat additive lewat Addressables, transisi fade, titik spawn, dan anggaran memori per area untuk setelan Sedang. Tulis di docs/rencana-kota.md, tunggu persetujuan.
````

**Cek berhasil:** Rencana disetujui.

### Prompt #29 [P-29] — Empat area dan AreaLoader

````
Buat 4 scene area dari paket di Art/City dan Art/Interior, bake lighting tiap area, pasang LOD Group dan occlusion culling. Implementasikan Scripts/World/AreaLoader.cs. Build ke HP dan catat waktu pindah area serta fps di tiap area.
````

**Cek berhasil:** Pindah area berjalan di HP; fps dan waktu muat tercatat di docs/anggaran-performa.md.

### Prompt #30 [P-30] — Jam asli dan rutinitas harian

````
Buat Scripts/World/DayClock.cs yang mengikuti jam HP, dan DailyRoutine state machine (Bangun, Mandi, PilihBaju, Sarapan, SekolahKerja, Main, Malam, Tidur) dengan event C#. Suasana pagi, siang, malam memakai light probe atau lightmap yang dipanggang. Tulis PlayMode test yang memajukan jam dan memeriksa urutan state.
````

**Cek berhasil:** PlayMode test hijau; screenshot pagi dan malam.

### Prompt #31 [P-31] — Kebutuhan karakter

````
Buat Scripts/Sim/NeedsSystem.cs: lapar, ngantuk, kotor, bosan, sosial, turun per jam game dan naik lewat aktivitas. Tampilkan ikon besar untuk profil anak dan bar angka untuk 13+. Tulis EditMode test laju turun dan naik.
````

**Cek berhasil:** EditMode test hijau; screenshot HUD anak dan dewasa.

### Prompt #32 [P-32] — Jalan dan interaksi objek

````
Tambah ketuk-untuk-jalan dengan NavMesh di area Rumah dan interaksi objek (kasur, lemari, meja makan, kamar mandi, pintu) memakai ikon melayang. Interaksi mengisi kebutuhan yang sesuai. Screenshot karakter berjalan ke kasur.
````

**Cek berhasil:** Karakter mencapai objek tanpa tersangkut; kebutuhan berubah.

## [PR-08] Fase 1 · Minggu 21–24: bab cerita

### Prompt #33 [P-33] — Rencana ChapterRunner (plan dulu)

````
Mode rencana: ChapterRunner yang membaca ChapterData: urutan momen, misi baju, mini game, hadiah, instruksi suara untuk profil anak dan teks untuk 7+. Jelaskan bagaimana bab disambung ke DailyRoutine. Tulis di docs/rencana-bab.md, tunggu persetujuan.
````

**Cek berhasil:** Rencana disetujui.

### Prompt #34 [P-34] — Implementasi ChapterRunner

````
Implementasikan Scripts/Story/ChapterRunner.cs sesuai rencana, termasuk pemutar instruksi suara (AudioClip placeholder) dan subtitle untuk 7+. Tulis PlayMode test yang menjalankan bab Pantai dari awal sampai hadiah diberikan.
````

**Cek berhasil:** PlayMode test bab Pantai hijau.

### Prompt #35 [P-35] — Tiga bab dan NPC

````
Lengkapi bab Pantai, Ulang Tahun, dan Hari Hujan dengan momen, misi baju, dan NPC (tetangga, bos, teman sekelas) memakai UMA dengan resep tetap. Ambil screenshot momen utama tiap bab.
````

**Cek berhasil:** Satu screenshot per momen utama; ketiga bab bisa diselesaikan di Play Mode.

### Prompt #36 [P-36] — Varian hari kerja dewasa

````
Tambah varian bab untuk profil 13+ dan 18+: wawancara kerja dan hari pertama di kantor, dengan misi baju kantor dan tugas matematika setingkat. Gunakan AgeProfile untuk memilih varian.
````

**Cek berhasil:** Profil dewasa mendapat varian kantor, profil anak tetap bab anak.

## [PR-09] Fase 1 · Minggu 25–28: matematika semua umur

### Prompt #37 [P-37] — Rencana kerangka mini game (plan dulu)

````
Mode rencana: interface IMiniGame, DifficultyModel adaptif (misalnya 2 benar naik level, 1 salah turun), generator soal per AgeProfile, pencatat hasil per profil. Tulis di docs/rencana-matematika.md dengan daftar 8 mini game dan tingkatnya, tunggu persetujuan.
````

**Cek berhasil:** Rencana disetujui.

### Prompt #38 [P-38] — Hitung benda dan pola (3–6)

````
Implementasikan mini game HitungBenda (kancing, buah 1–5 lalu 1–10, jawab dengan ketuk angka besar atau ketuk benda) dan Pola (bintang, bulan, bintang, ...). Instruksi suara, tanpa kata salah. Tulis EditMode test generator soal per level.
````

**Cek berhasil:** EditMode test hijau; screenshot kedua mini game di HP.

### Prompt #39 [P-39] — Bayar koin pas dan pasangan sepatu (3–6)

````
Implementasikan BayarKoinPas (seret koin ke kasir sampai jumlah harga, harga 2–10) dan PasanganSepatu (cocokkan kiri-kanan). Pakai Input System drag dengan target besar. Screenshot dan PlayMode test bayar tepat dan lebih.
````

**Cek berhasil:** PlayMode test hijau; drag terasa nyaman di HP.

### Prompt #40 [P-40] — Kasir kembalian dan luas-keliling (7–12)

````
Implementasikan Kasir (hitung total dan kembalian dengan batas waktu longgar) dan TukangBangunan (luas dan keliling ruangan di grid). Tulis EditMode test untuk jawaban benar dan pembulatan.
````

**Cek berhasil:** EditMode test hijau; screenshot dua mini game.

### Prompt #41 [P-41] — Diskon bertingkat dan cicilan (13+)

````
Implementasikan Diskon (contoh 30% lalu 10%) dan BankCicilan (bunga tabungan dan cicilan flat atau anuitas sederhana). Semua rumus di Scripts/Math/Finance.cs dengan EditMode test angka nyata, termasuk pembulatan ke koin.
````

**Cek berhasil:** EditMode test Finance hijau dengan minimal 10 kasus.

### Prompt #42 [P-42] — Combo, karier, dan promosi

````
Tambah ComboMultiplier (anak: bintang ekstra; 7+: bayaran x2 sampai x5) dan CareerSystem (level profesi naik dari akurasi, membuka baju profesi dan gaji lebih tinggi). Tulis EditMode test naik level dan reset combo.
````

**Cek berhasil:** EditMode test hijau; screenshot notifikasi promosi.

## [PR-10] Fase 1 · Minggu 29–31: ekonomi

### Prompt #43 [P-43] — Dompet, dana keluarga, celengan

````
Buat Scripts/Economy/Wallet.cs (per profil), FamilyFund.cs (dana rumah bersama), dan PiggyBank.cs (celengan barang besar untuk profil anak). Semua transaksi tercatat di log lokal. Tulis EditMode test transfer, saldo tidak boleh negatif, dan simpan-muat.
````

**Cek berhasil:** EditMode test hijau.

### Prompt #44 [P-44] — Toko dengan aturan usia

````
Buat Scenes/TokoBaju sebagai toko: harga dari OutfitItem, profil anak membayar dengan BayarKoinPas, profil 13+ melihat diskon dan opsi cicilan. Barang dengan usia minimal tidak muncul untuk profil lebih muda. Screenshot toko di profil anak dan dewasa.
````

**Cek berhasil:** Dua screenshot berbeda sesuai usia; pembelian mengurangi saldo dengan benar.

### Prompt #45 [P-45] — Grid dekorasi rumah

````
Buat mode dekorasi di Rumah: grid 0,5 m, furnitur dengan ukuran kotak, cek muat dan tabrakan, putar 90 derajat, simpan tata letak ke profil keluarga. Screenshot sebelum dan sesudah menata kamar.
````

**Cek berhasil:** Tata letak tersimpan setelah restart.

### Prompt #46 [P-46] — Simulasi keseimbangan ekonomi

````
Buat Editor/EconomySimulator.cs yang mensimulasikan 14 hari main untuk tiap AgeProfile memakai tabel bayaran dan harga, lalu menulis tabel hari ke berapa tiap barang besar terbeli ke docs/ekonomi-simulasi.md. Usulkan penyesuaian angka, jangan langsung ubah.
````

**Cek berhasil:** Tabel simulasi ada dan usulan angka tertulis.

## [PR-11] Fase 1 · Minggu 32–33: keamanan dan offline

### Prompt #47 [P-47] — Batas waktu dan karakter tidur

````
Buat Scripts/Safety/PlayTimeLimiter.cs: batas harian per profil (wajib untuk di bawah 13, diatur orang tua di balik parent gate), peringatan 5 menit sebelum habis, lalu karakter pamit tidur dan game kembali ke layar profil. Tulis PlayMode test dengan waktu dipercepat.
````

**Cek berhasil:** PlayMode test hijau; screenshot adegan tidur.

### Prompt #48 [P-48] — Ganti profil keluarga

````
Buat layar pilih profil dengan avatar 3D kecil tiap anggota keluarga, profil anak tanpa teks wajib (nama dibacakan). Ganti profil memuat dompet, baju, dan level masing-masing. Screenshot layar profil.
````

**Cek berhasil:** Ganti profil memuat data yang benar.

### Prompt #49 [P-49] — Audit offline dan privasi

````
Audit proyek: cari UnityWebRequest, HttpClient, analytics, ads, dan SDK lain; matikan Unity Analytics dan layanan cloud; periksa AndroidManifest gabungan dan laporkan semua izin. Fase 1 harus tanpa izin INTERNET kalau memungkinkan. Tulis hasil di docs/audit-privasi.md.
````

**Cek berhasil:** Laporan audit ada; game berjalan penuh di mode pesawat.

## [PR-12] Fase 1 · Minggu 34–36: polish dan rilis

### Prompt #50 [P-50] — Pipeline suara

````
Buat AudioMixer dengan grup Musik, SFX, Suara; ducking musik saat instruksi suara; impor rekaman suara saya dari Art/Audio/VO dengan penamaan vo_<bab>_<momen>_<bahasa>. Skrip editor yang melaporkan klip yang belum ada untuk tiap momen bab.
````

**Cek berhasil:** Laporan klip kosong; ducking terdengar di Play Mode.

### Prompt #51 [P-51] — Optimasi di HP murah

````
Build ke HP paling lemah yang saya punya, setelan Rendah dan Sedang. Bantu saya membaca Profiler dan Frame Debugger: 5 penyebab utama frame lambat, lalu perbaiki satu per satu dengan commit terpisah dan ukur ulang setiap kali.
````

**Cek berhasil:** Tabel sebelum dan sesudah tiap perbaikan di docs/anggaran-performa.md.

### Prompt #52 [P-52] — Log playtest lokal

````
Buat Scripts/Debug/PlaytestLog.cs yang mencatat event (bab mulai/selesai, mini game, salah-benar, waktu main) ke CSV lokal per profil, tanpa jaringan. Tambah menu di balik parent gate untuk mengekspor file lewat share sheet Android.
````

**Cek berhasil:** CSV terisi setelah satu sesi dan bisa dibagikan manual.

### Prompt #53 [P-53] — Build rilis dan cek kriteria

````
Siapkan build rilis AAB: jelaskan langkah manual membuat keystore dan menyimpannya aman, aktifkan minify, matikan Development Build. Lalu jalankan daftar kriteria Fase 1 dari dokumen desain satu per satu dan laporkan lulus atau belum, dengan bukti screenshot atau angka.
````

**Cek berhasil:** Semua kriteria Fase 1 lulus atau punya tugas perbaikan.

## [PR-FX] Pola prompt perbaikan

### [FX-1] Bug perilaku

````
Saat saya [langkah persis], yang terjadi [hasil], seharusnya [harapan]. Error Console: [tempel]. Cari penyebab dulu dan jelaskan sebelum mengubah kode. Tambahkan test yang gagal sebelum perbaikan dan lulus sesudahnya.
````

**Cek berhasil:** Test baru hijau dan bug tidak muncul lagi.

### [FX-2] Masalah visual

````
Di scene [nama], [objek] terlihat [masalah, misal: lengan menembus kemeja saat jalan]. Ambil screenshot dari [sudut], perbaiki tanpa mengubah objek lain, lalu tunjukkan screenshot sebelum dan sesudah dari sudut yang sama.
````

**Cek berhasil:** Screenshot sesudah tidak menunjukkan masalah.

### [FX-3] Performa turun

````
Di HP [model], setelan [Sedang], scene [nama] turun dari [x] ke [y] fps setelah commit [hash]. Bandingkan dengan commit sebelumnya, cari penyebab di Profiler, perbaiki, ukur ulang di HP.
````

**Cek berhasil:** fps kembali ke angka sebelumnya atau lebih baik.

### [FX-4] Build gagal

````
Build Android gagal dengan log berikut: [tempel 30 baris terakhir]. Jelaskan penyebabnya, perbaiki minimal yang perlu, lalu jalankan build ulang lewat menu KotaKecilku/Build Android Dev.
````

**Cek berhasil:** APK terbangun dan terpasang.

### [FX-5] Hasil melenceng dari rencana

````
Hasilnya tidak sesuai docs/rencana-[x].md bagian [y]: [beda]. Kembalikan ke commit [hash] kalau perlu, lalu kerjakan ulang hanya bagian itu.
````

**Cek berhasil:** Perubahan kecil dan sesuai rencana.

### [FX-6] Konteks hilang

````
Baca ulang CLAUDE.md dan docs/rencana-[x].md. Ringkas dalam 5 poin apa yang sedang kita kerjakan dan langkah berikutnya, sebelum melanjutkan.
````

**Cek berhasil:** Ringkasan cocok dengan rencana.

## [PR-TIPS] Tips prompting

- Beri umpan balik spesifik, bukan sekadar perbaiki: sebut scene, objek, langkah, hasil, dan harapan.
- Untuk sistem besar, minta rencana dulu di docs/rencana-*.md dan setujui sebelum ada kode.
- Satu fitur kecil per prompt; commit git setelah tiap langkah berhasil supaya mudah kembali.
- Simpan konteks tetap di CLAUDE.md, bukan diulang di tiap prompt; perbarui saat ada keputusan baru.
- Minta bukti: screenshot lewat MCP, hasil test, atau angka fps dari HP asli.
- Kalau sesi mulai melantur, mulai sesi baru dan minta agen membaca ulang CLAUDE.md dan rencana terkait.
- Langkah Asset Store, keystore, dan izin Android tetap dilakukan sendiri; minta agen menjelaskan langkahnya.
