# GDD — Desain Game: Kota Kecilku

Dokumen desain dan roadmap untuk game Android life-sim 3D semi-realistis bergaya inZOI untuk semua umur: dari anak 4 tahun sampai orang dewasa dan keluarga dalam satu kota, dengan uang dari matematika, English, dan gerak badan, plus AR dan pengalaman ala 4D.

Sumber: Page "Desain Game: Kota Kecilku" (https://cursor.com/canvas/store-6ed701ff-01e2-4ba9-a6d2-bd2262ad9a07/ca561ae4-dabc-4bc1-93ed-ab0b45e232ea), diekspor 9 Des 2026.

## Daftar isi

- [GDD-01] Visi dan core loop
- [GDD-02] Pemain dan profil usia
- [GDD-03] Kesulitan adaptif per usia
- [GDD-04] Arah visual: semi-realistis ala inZOI
- [GDD-05] Pengalaman 4D
- [GDD-06] Dunia, karakter, dan cerita harian
- [GDD-07] Ekonomi: koin, harga, unlock
- [GDD-08] Semua fitur per fase (F-001 sampai F-075)
- [GDD-09] Keamanan, privasi, dan audiens campuran
- [GDD-10] Pendekatan aset 3D dan suara
- [GDD-11] Referensi

Roadmap, kriteria playable, rencana mingguan, risiko: `docs/roadmap.md`. Tech stack: `docs/tech-stack.md`. Prompt: `docs/prompts.md`.

## [GDD-01] Visi dan core loop

**Diagram:**

- Hidup sehari-hari (Pagi sampai malam) → Misi baju + kerja (Hitung, bicara, bergerak)
- Misi baju + kerja (Hitung, bicara, bergerak) → Koin dan bintang
- Koin dan bintang → Belanja (Baju, rumah, pet, mobil, usaha)
- Belanja (Baju, rumah, pet, mobil, usaha) → Bab, karier, tempat baru
- Bab, karier, tempat baru → Hidup sehari-hari (Pagi sampai malam) (hari berikutnya)

Satu kota 3D yang terasa nyata, tempat seluruh keluarga punya karakter sendiri. Pekerjaan di kota dibayar lewat aktivitas belajar: matematika, English, dan gerak badan, dengan tingkat kesulitan sesuai usia tiap profil. Koin dipakai untuk baju, rumah, pet, kendaraan, dan usaha, lalu dipamerkan ke teman dan keluarga.

> **Celah unik:** Dari game yang ditemukan, belum ada yang menggabungkan life-sim 3D, cerita ganti baju, matematika, English lewat mic, senam lewat kamera, dan AR untuk semua umur. inZOI sendiri belum ada di HP: hanya PC dan Mac (Early Access), PS5 direncanakan paruh pertama 2027.

## [GDD-02] Pemain dan profil usia

| Profil | Siapa | Gaya main |
| --- | --- | --- |
| Anak kecil (3–6) | Anak Khanha, 4 tahun, belum membaca | Suara dan ikon, tanpa gagal, sesi pendek |
| Anak (7–12) | Sudah membaca | Teks sederhana, tantangan ringan |
| Remaja (13–17) | Pelajar | Karier, diskon, peringkat teman |
| Dewasa (18+) | Orang tua, kakek-nenek | Cicilan, bunga, usaha, aerobik intens |

- Satu HP bisa punya beberapa profil keluarga; tiap profil diatur usianya lewat layar usia netral dan parent gate.
- Profil di bawah 13 tahun selalu memakai aturan anak (tanpa chat bebas, waktu dibatasi).
- Semua suara dan video diproses di HP; tidak dikirim ke internet.
- Belajar menyatu dengan cerita dan pekerjaan, bukan soal latihan terpisah.
- Keluarga bisa main bareng di satu rumah atau satu kota.

## [GDD-03] Kesulitan adaptif per usia

| Profil | Matematika | English | Gerak |
| --- | --- | --- | --- |
| 3–6 | Hitung 1–5 lalu 1–10, bentuk, pola, bayar koin pas | Sebut satu kata, jawab warna, nyanyi | Peregangan, pose hewan, freeze dance |
| 7–12 | Tambah-kurang, kembalian, perkalian, luas dan keliling | Kalimat pendek, baca cerita, jawab pertanyaan | Senam ritme sedang, Simon Says |
| 13–17 | Pecahan, perbandingan, persen, diskon bertingkat | Menulis paragraf, membaca artikel | Aerobik dan dance |
| 18+ | Bunga, cicilan, untung-rugi usaha, investasi | Surat lamaran, artikel, ngobrol NPC | Peregangan lansia sampai aerobik cepat |

- Level awal ditentukan tes singkat lewat main, lalu naik-turun sesuai jawaban benar dan salah.
- Profil bisa naik ke level di atas usianya; konten dewasa tetap dikunci usia.
- Penilaian tulisan English: pemeriksaan di HP dulu (kosakata dan aturan sederhana); AI cloud hanya opsional untuk profil 18+ atau dengan izin orang tua. Pilihan model di HP masih perlu riset per perangkat.

## [GDD-04] Arah visual: semi-realistis ala inZOI

Referensinya inZOI dari Krafton: karakter realistis, pembuat karakter yang detail, dan kehidupan kota yang realistis. inZOI dibuat dengan Unreal Engine 5 untuk PC dan Mac, bukan untuk HP.

> **Kelayakan jujur (warning):** Grafik setara inZOI tidak realistis untuk developer solo di HP Android kelas menengah. Di Android, MetaHuman paling tinggi hanya LOD 3, rambut kartu (bukan helai), dan tekstur maksimal 2048; Lumen dan Nanite tidak berjalan di renderer mobile Unreal. inZOI dibuat oleh studio besar untuk PC.

Jalan pragmatis: versi mobile semi-realistis dengan setelan kualitas bertingkat. Proporsi dan material realistis, wajah dan pembuat karakter detail, tetapi kota dipecah jadi area kecil, NPC di layar sedikit, dan pencahayaan dipanggang (baked).

| Setelan | Rendah | Sedang | Tinggi |
| --- | --- | --- | --- |
| Tekstur karakter | 512 | 1024 | 2048 |
| Karakter di layar | 3–4 | 5–8 | 8–12 |
| Bayangan | Blob | 1 bayangan lembut | Bayangan lembut + lebih jauh |
| Rambut | Mesh | Kartu | Kartu lebih padat |
| Skala render | 70% | 85% | 100% |
| Target | 30 fps | 60 fps (minimum 30) | 60 fps |

Semua angka di tabel adalah estimasi awal untuk diuji di HP sungguhan pada Fase 0.

**Yang realistis bisa dicapai**

- Karakter dengan proporsi dan kulit realistis
- Pembuat karakter dengan banyak slider
- Baju 3D yang bisa diganti di satu kerangka
- Rumah dan interior detail
- Kota terasa hidup lewat suara dan rutinitas NPC

**Yang perlu dikorbankan**

- Kota terbuka besar tanpa loading
- Rambut helai dan pencahayaan dinamis penuh
- Puluhan NPC sekaligus
- Kualitas tekstur 4K atau 8K

## [GDD-05] Pengalaman 4D

> **Catatan (info):** 4D di sini adalah istilah pemasaran untuk pengalaman yang melibatkan banyak indra, bukan dimensi teknis game. Secara teknis game ini tetap 3D, ditambah AR, kamera, getar, dan audio spasial.

| Lapisan | Yang dirasakan pemain | Teknologi | Fase |
| --- | --- | --- | --- |
| Grafik 3D | Kota dan karakter semi-realistis | Unity 6 URP | F1 |
| AR | Karakter muncul di ruang tamu asli | AR Foundation + ARCore | F3 |
| Gerak badan | Badan pemain jadi kontroler | MediaPipe Pose di HP | F3 |
| Haptics | Getar saat koin masuk, pet mendengkur | Android VibrationEffect via plugin | F3 |
| Audio spasial | Suara datang dari arah sumbernya | Audio 3D Unity, headset | F3 |

Catatan teknis: AR memakai kamera belakang, deteksi pose biasanya kamera depan. Pada kebanyakan HP keduanya tidak bisa dipakai sekaligus, jadi mode AR dan mode senam dirancang sebagai sesi terpisah, atau AR menampilkan karakter sementara pemain mengikuti tanpa dicek kamera.

## [GDD-06] Dunia, karakter, dan cerita harian

Kota kecil semi-realistis berisi rumah, sekolah, kantor, toko baju, pasar, taman, klinik, bank, kafe, dan rumah kakek-nenek. Pemain mulai dari satu kamar, lalu rumahnya tumbuh sampai punya taman dan kolam.

| Momen | Misi baju | Aktivitas |
| --- | --- | --- |
| Bangun pagi | Lepas piyama | Senam pagi (F3) |
| Mandi | Handuk, baju bersih | Gosok gigi, cuci tangan (F3) |
| Pilih baju | Sesuai tema dan cuaca | Pola motif, pasangan sepatu |
| Sarapan | Celemek | Hitung buah, sebut nama makanan (F2) |
| Sekolah atau kerja | Seragam, baju kantor, baju profesi | Pekerjaan sesuai profil usia |
| Belanja | Baju main, jas hujan | Bayar koin pas, diskon, cicilan |
| Sore | Baju olahraga | Taman, teman (F4), gym (F3) |
| Malam | Piyama | Dongeng (F2), tidur |

### Karakter

- Karakter tiap anggota keluarga, dari pembuat karakter.
- Adik bayi yang perlu diurus.
- Pet yang tumbuh besar kalau dirawat.
- Kakek-nenek pendongeng.
- Tetangga NPC, bos, rekan kerja.
- Teman sungguhan di F4.

### Emosi dan hubungan

- Karakter bisa senang, sedih, takut, kaget.
- Pemain menebak dan meniru ekspresi (F3).
- Pertemanan naik lewat ngobrol English yang benar.
- Romansa ringan hanya untuk profil 18+.

## [GDD-07] Ekonomi: koin, harga, unlock

Angka di bawah adalah usulan awal untuk diuji, bukan data. Tiap profil punya dompet sendiri, ditambah satu dana rumah keluarga. Harga sama untuk semua; profil lebih tua mendapat bayaran lebih besar untuk tugas yang lebih sulit, dan punya barang mahal tambahan.

| Aktivitas | Anak 3–6 | 7–12 | 13+ |
| --- | --- | --- | --- |
| Misi baju sangat cocok | 5 | 10 | 15 |
| Satu soal matematika | 1 | 3 | 5–10 |
| Satu kata atau kalimat English | 1 | 3 | 5 |
| Satu tulisan English | - | 10 | 20–40 |
| Satu sesi gerak 2 menit | 5 | 10 | 15 |
| Misi harian | 5 | 15 | 30 |
| Lembur (opsional) | - | - | x1,5 |

| Barang | Harga (estimasi) | Cara bayar |
| --- | --- | --- |
| Topi, kaus, sepatu | 2–10 koin | Anak: seret koin pas |
| Gaun pesta, jas kerja | 10–40 koin | Tunai |
| Furnitur | 10–150 koin | Tunai, grid dekorasi |
| Pet | 60 koin | Celengan atau tunai |
| Sepeda | 100 koin | Celengan atau tunai |
| Kamar tambahan | 200 koin | Dana keluarga |
| Mobil keluarga | 300 koin | Celengan atau cicilan (13+) |
| Mobil sport | 1.500 koin | Cicilan dengan bunga, butuh level matematika tinggi |
| Rumah besar dengan kolam | 3.000 koin | Dana keluarga atau cicilan |
| Kafe atau usaha | 2.000 koin | Investasi, menghasilkan pemasukan pasif |

- Unlock berbasis skill: baju olahraga setelah 3 sesi senam, mobil sport butuh level matematika tertentu.
- Diskon dan cicilan hanya muncul di profil 13+; profil anak melihat harga utuh dan celengan.
- Target kasar: satu sesi cukup untuk 1–2 baju; barang besar butuh beberapa hari (estimasi, disetel setelah playtest).
- Tanpa pembelian uang sungguhan di versi keluarga sendiri.

## [GDD-08] Semua fitur per fase

Setiap fitur punya ID tetap `F-xxx`. Pakai ID ini saat meminta atau melaporkan pekerjaan.

| ID | Ide | Bentuk di game | Usia | Fase |
| --- | --- | --- | --- | --- |
| F-001 | Rutinitas harian nyata | Bangun, mandi, pilih baju, sarapan, sekolah/kerja, main, tidur | Semua | Fase 1 |
| F-002 | Pembuat karakter detail | Slider wajah, tubuh, kulit, rambut; anak cukup pilih preset mirip dirinya | Semua | Fase 1 |
| F-003 | Misi baju bertema per bab | Pantai, ulang tahun, hujan, dokter, kantor, wawancara kerja | Semua | Fase 1 |
| F-004 | Reaksi lucu kalau baju kurang cocok | Kedinginan pakai baju renang di salju; tanpa kata gagal di profil anak | Semua | Fase 1 |
| F-005 | Kebutuhan karakter | Lapar, ngantuk, kotor, bosan, sosial | Semua | Fase 1 |
| F-006 | Profil keluarga di satu HP | Tiap anggota punya karakter di rumah yang sama | Semua | Fase 1 |
| F-007 | Mode keluarga nyicil rumah bareng | Semua profil menyumbang ke satu dana rumah | Semua | Fase 1 |
| F-008 | Tes level awal + kesulitan adaptif | Lewat main singkat, lalu naik-turun otomatis per profil | Semua | Fase 1 |
| F-009 | Hitung benda, pola, pasangan sepatu | Kancing, buah, motif bintang-bulan | 3–6 | Fase 1 |
| F-010 | Bayar koin pas di toko | Topi harga 3, seret 3 koin | 3–6 | Fase 1 |
| F-011 | Celengan | Toples terisi untuk barang besar | 3–6 | Fase 1 |
| F-012 | Kasir: total dan kembalian | Secepat mungkin sebelum antrean kesal | 7+ | Fase 1 |
| F-013 | Tukang bangunan: luas dan keliling | Renovasi rumah NPC | 7+ | Fase 1 |
| F-014 | Koki: takaran resep | Anak: 2 telur; besar: resep 4 porsi jadi 10 porsi (pecahan, perbandingan) | Semua | Fase 1 |
| F-015 | Grid dekorasi rumah | Apakah sofa muat di ruangan | Semua | Fase 1 |
| F-016 | Combo bayaran | Anak: bintang beruntun; 7+: bayaran dikali 2, 3, sampai 5 | Semua | Fase 1 |
| F-017 | Misi harian | Anak: 3 hitungan + 1 gerak; dewasa: 5 soal, 1 paragraf, 2 menit gerak | Semua | Fase 1 |
| F-018 | Karier dan promosi | Akurasi tinggi, bos kasih promosi, pekerjaan baru bergaji lebih tinggi | 7+ | Fase 1 |
| F-019 | Jam game ikut jam asli | Malam hari karakter ngantuk | Semua | Fase 1 |
| F-020 | Batas waktu main + karakter tidur | Wajib di profil anak, opsional di profil dewasa | Semua | Fase 1 |
| F-021 | Layar usia netral dan parent gate | Menentukan aturan profil | Semua | Fase 1 |
| F-022 | Diskon bertingkat | Diskon 30% + 10% yang dihitung benar memberi harga lebih murah | 13+ | Fase 1 |
| F-023 | Mobil dan rumah dicicil | Bunga dan keputusan cicil atau nabung | 13+ | Fase 1 |
| F-024 | Pegawai bank | Hitung bunga tabungan dan cicilan | 13+ | Fase 1 |
| F-025 | Sebut kata English | Bilang red atau hat, baju terpakai; gaya SaySprout tanpa gagal | 3–6 | Fase 2 |
| F-026 | Jawab pertanyaan karakter | What color is this? | 3–6 | Fase 2 |
| F-027 | Pet nurut perintah English | Sit, come, jump; pet tumbuh besar kalau dirawat | Semua | Fase 2 |
| F-028 | Adik bayi di rumah | Disuapi, dinyanyikan lagu, diganti bajunya | Semua | Fase 2 |
| F-029 | Nyanyi dan karaoke | ABC, lagu anak Indonesia, lagu pop untuk dewasa | Semua | Fase 2 |
| F-030 | Tiup ke mic, tepuk tangan | Tiup lilin, balon; tepuk nyalakan lampu | Semua | Fase 2 |
| F-031 | Rekam suara sendiri | Karakter bicara dengan suara pemain; suara orang tua sebagai pemberi misi | Semua | Fase 2 |
| F-032 | Kakek-nenek mendongeng | English sederhana | 3–6 | Fase 2 |
| F-033 | Ngobrol English dengan NPC | Kalimat benar menaikkan pertemanan | 7+ | Fase 2 |
| F-034 | Pustakawan: English reading | Baca koran atau novel di game, jawab pertanyaan, dapat royalti | 7+ | Fase 2 |
| F-035 | Jurnalis: English writing | Tulis artikel atau surat lamaran; dinilai di HP, AI cloud opsional | 13+ | Fase 2 |
| F-036 | Lembur | Soal lebih sulit, bayaran lebih besar; tidak ada di profil anak | 13+ | Fase 2 |
| F-037 | Tiru pose, senam pagi, pose hewan | Gaya Redi & Ludi | Semua | Fase 3 |
| F-038 | Freeze dance, Simon Says English | Touch your nose! | Semua | Fase 3 |
| F-039 | Lomba lari di tempat | Bab olahraga; baju olahraga terbuka | Semua | Fase 3 |
| F-040 | Gosok gigi dan cuci tangan | Karakter ikut melakukannya | 3–12 | Fase 3 |
| F-041 | Tiru ekspresi wajah | Senang, sedih, takut, kaget | Semua | Fase 3 |
| F-042 | Senam berdua | Orang tua dan anak di depan kamera | Semua | Fase 3 |
| F-043 | Tingkat gerak | Peregangan lembut (lansia) sampai aerobik cepat | Semua | Fase 3 |
| F-044 | Instruktur gym | Pekerjaan berbasis gerakan, gaji naik dengan akurasi | 13+ | Fase 3 |
| F-045 | Kesehatan karakter | Anak: lemas lucu; dewasa: stamina turun kalau jarang olahraga | Semua | Fase 3 |
| F-046 | Mode AR | Karakter 3D muncul di ruangan asli dan mengajak senam | Semua | Fase 3 |
| F-047 | Haptics | Getar saat koin masuk, pet mendengkur, lompatan mendarat | Semua | Fase 3 |
| F-048 | Audio spasial dengan headset | Suara NPC dan kota terdengar dari arahnya | Semua | Fase 3 |
| F-049 | Pindai warna baju asli | Warna baju pemain jadi baju game | Semua | Fase 3 |
| F-050 | Coretan jadi motif baju | Foto gambar kertas jadi tekstur | Semua | Fase 3 |
| F-051 | Kode teman | Profil anak: disetujui orang tua; dewasa: kode atau nama pengguna | Semua | Fase 4 |
| F-052 | Komunikasi bertingkat usia | Di bawah 13: stiker, emoji, gestur saja | Semua | Fase 4 |
| F-053 | Kunjungi rumah teman, kasih hadiah | Baju dan furnitur | Semua | Fase 4 |
| F-054 | Main bareng di taman | Ayunan, kejar-kejaran, petak umpet hitung 10 dalam English | Semua | Fase 4 |
| F-055 | Misi kerja sama | Kumpulkan koin bareng untuk pesta | Semua | Fase 4 |
| F-056 | Kelas senam bareng | Karakter teman bergerak sesuai gerakan pemain | Semua | Fase 4 |
| F-057 | Komplek atau kota bersama | Teman dan keluarga jadi tetangga | Semua | Fase 4 |
| F-058 | Parade kostum, piknik, pasar kaget | Event sosial | Semua | Fase 4 |
| F-059 | Duel matematika dan dance-off | Anak: semua dapat hadiah; dewasa: menang-kalah | Semua | Fase 4 |
| F-060 | Papan peringkat mingguan | Anak: bintang keluarga tanpa urutan; 13+: peringkat teman | Semua | Fase 4 |
| F-061 | Dashboard orang tua dan guru | Progres belajar | Semua | Fase 4 |
| F-062 | Misi spesial dari HP orang tua | Hari ini sebut 5 nama buah dalam English | Semua | Fase 4 |
| F-063 | Profesi tambahan | Pemadam, polisi, sopir ojek (jarak, waktu, ongkos) | Semua | Fase 5 |
| F-064 | Hari Kerja Ayah | Tukang servis laptop: cocokkan kabel sesuai warna | Semua | Fase 5 |
| F-065 | Usaha sendiri | Anak: warung kue; dewasa: kafe dengan stok, untung-rugi, pemasukan pasif | Semua | Fase 5 |
| F-066 | Ekonomi hidup dan investasi | Harga naik-turun; investasi kecil untuk dewasa | 13+ | Fase 5 |
| F-067 | Hari Sial | Dewasa: dompet hilang, bertahan seminggu; anak: Hari Petualangan Hemat | Semua | Fase 5 |
| F-068 | Desain baju dengan bentuk geometri | Anak: tempel bentuk; besar: simetri dan ukuran | Semua | Fase 5 |
| F-069 | Foto mainan asli jadi barang | Muncul di kamar karakter | Semua | Fase 5 |
| F-070 | Cuaca ikut cuaca asli | Level kota, izin orang tua | Semua | Fase 5 |
| F-071 | Kalender nyata dan event | Lebaran, Natal, 17-an (lomba mental math dan aerobik), ulang tahun | Semua | Fase 5 |
| F-072 | Tarian tradisional | Gerakan dasar tari Jawa atau Bali | Semua | Fase 5 |
| F-073 | Smart TV | Ruang tamu jadi panggung senam keluarga | Semua | Fase 5 |
| F-074 | Kartu fisik cetak | Scan untuk membuka baju langka | Semua | Fase 5 |
| F-075 | Romansa ringan | Hanya profil 18+, bisa dimatikan; profil lain hanya pertemanan | 18+ | Fase 5 |

Semua ide dari brainstorming masuk. Ide untuk dewasa (diskon, cicilan, lembur, Hari Sial, papan peringkat, karier, investasi, romansa) kembali sebagai konten yang dikunci usia, dengan versi anak di sampingnya.

### Indeks ID per fase

- **Fase 1:** F-001, F-002, F-003, F-004, F-005, F-006, F-007, F-008, F-009, F-010, F-011, F-012, F-013, F-014, F-015, F-016, F-017, F-018, F-019, F-020, F-021, F-022, F-023, F-024
- **Fase 2:** F-025, F-026, F-027, F-028, F-029, F-030, F-031, F-032, F-033, F-034, F-035, F-036
- **Fase 3:** F-037, F-038, F-039, F-040, F-041, F-042, F-043, F-044, F-045, F-046, F-047, F-048, F-049, F-050
- **Fase 4:** F-051, F-052, F-053, F-054, F-055, F-056, F-057, F-058, F-059, F-060, F-061, F-062
- **Fase 5:** F-063, F-064, F-065, F-066, F-067, F-068, F-069, F-070, F-071, F-072, F-073, F-074, F-075

## [GDD-09] Keamanan, privasi, dan audiens campuran

| Profil | Teman | Komunikasi | Lainnya |
| --- | --- | --- | --- |
| Di bawah 13 | Kode disetujui orang tua | Stiker, emoji, gestur | Waktu dibatasi, tanpa iklan, tanpa data pribadi |
| 13–17 | Kode atau nama pengguna, diterima manual | Frasa siap pakai; teks berfilter opsional dengan izin orang tua | Tanpa voice chat, laporan dan blokir |
| 18+ | Kode atau nama pengguna | Teks berfilter; voice chat opsional hanya antar dewasa | Laporan, blokir, moderasi |
| Campur usia | Hanya keluarga terhubung atau teman yang disetujui orang tua | Turun ke aturan profil termuda di ruangan | Orang dewasa asing tidak bisa menemukan profil anak |

- Kamera dan mic diproses di HP; frame dan rekaman tidak disimpan kecuali rekaman suara yang dipilih orang tua.
- Layar usia netral di awal; profil yang belum jelas usianya diperlakukan sebagai anak.
- SDK yang tidak disetujui untuk anak hanya boleh dipakai di belakang layar usia dan tidak mengumpulkan data anak.
- Tanpa iklan untuk profil anak; kalau suatu hari ada iklan, hanya dari SDK Families bersertifikat dan tanpa iklan berbasis minat.
- Batas waktu harian untuk profil anak; WHO (2019) menyarankan waktu layar duduk anak 3–4 tahun tidak lebih dari 1 jam per hari.
- Gerak dan AR: pengingat ruang kosong dan HP diletakkan stabil.

| Aturan | Berlaku | Implikasi untuk app semua umur |
| --- | --- | --- |
| Google Play Families Policy | Rilis di Play dengan anak sebagai salah satu target | Deklarasi target usia, ungkapkan data anak termasuk lewat SDK, layar usia netral untuk SDK non-anak, iklan anak hanya dari SDK bersertifikat. |
| PP 17/2025 (PP Tunas) | Layanan yang mungkin diakses anak di Indonesia | Penilaian risiko, privasi tinggi secara baku, persetujuan orang tua, batas usia minimum, verifikasi usia, mekanisme pelaporan; anak di bawah 13 hanya di layanan risiko rendah. Remaja 13–17 tetap dihitung anak. |
| COPPA (AS) | Jika ada pengguna di bawah 13 di AS | Aturan amandemen berlaku sejak 22 April 2026; layar usia, lalu persetujuan orang tua yang dapat diverifikasi sebelum data anak dikumpulkan. |

Untuk Fase 0–3 yang offline dan hanya dipasang di HP keluarga sendiri, beban kepatuhan kecil. Fase 4 (server, chat dewasa) dan rilis publik butuh kebijakan privasi, moderasi, dan cek hukum.

## [GDD-10] Pendekatan aset 3D dan suara

- Satu kerangka manusia bersama untuk semua karakter (anak, remaja, dewasa, lansia) lewat slider ukuran tubuh; semua baju dibuat untuk kerangka ini.
- Basis karakter: ras UMA semi-realistis, atau model dasar yang dipesan dari artis 3D lalu dimasukkan ke UMA.
- NPC tetap: MetaHuman atau Character Creator yang disederhanakan (LOD rendah, rambut kartu).
- Baju: beli paket baju modern dari Unity Asset Store atau Fab, lalu sesuaikan di Blender.
- Lingkungan: paket kota dan interior realistis modular dari Asset Store; pencahayaan dipanggang, LOD, dan occlusion culling.
- Paket stilisasi seperti Synty POLYGON hanya untuk prototipe kotak-kotak di Fase 0, bukan gaya akhir.
- Animasi dari Mixamo dan paket animasi; ekspresi wajah dari blendshape.
- Wajah realistis untuk anak kecil berisiko terasa menyeramkan (uncanny valley); uji dengan anak di Fase 0 dan pilih wajah sedikit lebih lembut kalau perlu.
- Suara: rekam sendiri (Indonesia dan English) bersama keluarga; musik dan SFX bebas royalti.
- Cek lisensi tiap paket: Synty melarang beberapa pemakaian, dan Reallusion butuh Enterprise License untuk pembuat karakter di dalam game.

## [GDD-11] Referensi

- [inZOI](https://www.krafton.com/en/games/inzoi/) — krafton.com
- [inZOI untuk PS5 (paruh pertama 2027)](https://forum.playinzoi.com/t/topic/12837) — forum.playinzoi.com
- [Miss Preschool Math World](https://www.androidblip.com/android-games/air.com.tutotoons.app.misspreschoolmathworldf.free.html) — androidblip.com
- [Sweet Little Emma - Playschool](https://gamelinkexchange.com/playstore/sweet-little-emma-playschool/) — gamelinkexchange.com
- [Dopiverse](https://play.google.com/store/apps/details/Dopiverse?hl=en_US&id=com.dopiverse.app) — play.google.com
- [leARn](https://learnkids.ai/) — learnkids.ai
- [SaySprout](https://apps.apple.com/us/app/saysprout-kids-voice-game/id6797312388) — apps.apple.com
- [Redi & Ludi](https://rediludi.com/) — rediludi.com
- [MetaHuman: platform dan LOD](https://dev.epicgames.com/documentation/en-US/metahuman/platform-support-and-lod-specifications-for-metahumans) — dev.epicgames.com
- [Lisensi MetaHuman](https://www.metahuman.com/license) — metahuman.com
- [Fitur rendering Unreal (mobile)](https://dev.epicgames.com/documentation/unreal-engine/rendering-features-reference) — dev.epicgames.com
- [Lisensi Unreal Engine](https://www.unrealengine.com/license) — unrealengine.com
- [Perbandingan render pipeline Unity](https://docs.unity.com/en-us/engine/6000.5/manual/render-pipelines/choose-a-render-pipeline/feature-comparison) — docs.unity.com
- [Syarat sistem Unity 6.6](https://docs.unity.com/en-us/engine/6000.6/manual/get-started/install-and-upgrade/getting-started-installing-unity/system-requirements) — docs.unity.com
- [Install AR Foundation 6.6](https://docs.unity3d.com/Packages/com.unity.xr.arfoundation@6.6/manual/project-setup/install-arfoundation.html) — docs.unity3d.com
- [ARCore supported devices](https://developers.google.com/ar/devices) — developers.google.com
- [UMA 2](https://discussions.unity.com/t/uma-unity-multipurpose-avatar-on-the-asset-store-part-2/1487160) — discussions.unity.com
- [Lisensi konten Reallusion](http://www.reallusion.com/Content/EULA/EULA.htm) — reallusion.com
- [Ready Player Me diakuisisi Netflix](https://techcrunch.com/2025/12/19/netflix-acquires-gaming-avatar-maker-ready-player-me/) — techcrunch.com
- [Synty One-Time Purchase Licence](https://syntystore.com/pages/one-time-purchase-licence) — syntystore.com
- [Mixamo FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) — helpx.adobe.com
- [MediaPipeUnityPlugin](https://github.com/homuler/MediaPipeUnityPlugin) — github.com
- [Vosk models](https://alphacephei.com/vosk/models) — alphacephei.com
- [whisper.unity](https://github.com/Macoron/whisper.unity) — github.com
- [Android SpeechRecognizer](https://developer.android.com/reference/android/speech/SpeechRecognizer) — developer.android.com
- [Photon Fusion pricing](https://www.photonengine.com/fusion/pricing) — photonengine.com
- [Google Play Families Policies](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en) — support.google.com
- [PP No. 17 Tahun 2025](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025) — peraturan.bpk.go.id
- [COPPA Rule amendments](https://www.federalregister.gov/documents/full_text/html/2025/04/22/2025-05904.html) — federalregister.gov
