# CLAUDE.md — SM City

## Proyek
- SM City (nama kerja sebelumnya: Kota Kecilku): game life-sim 3D untuk semua umur (anak 3–6, 7–12, remaja 13–17, dewasa 18+), keluarga main di satu kota.
- Uang di game didapat dari matematika, English (bicara, baca, tulis), dan gerak badan; dibelanjakan untuk baju, rumah, pet, kendaraan, usaha.
- Gaya visual semi-realistis terinspirasi inZOI. JANGAN menyalin aset, nama, UI, atau logo inZOI; hanya inspirasi arah.
- Target utama: anak 4 tahun (belum bisa membaca) harus bisa main lewat suara dan ikon.

## Teknologi
- Unity 6 LTS, URP (bukan HDRP), Input System, UI Toolkit, Addressables.
- AR Foundation + Google ARCore XR Plugin (AR Optional, mulai Fase 3).
- Karakter: UMA 2 (DynamicCharacterAvatar, wardrobe recipe, DNA), satu kerangka bersama.
- Animasi: Mixamo (Humanoid) + Animator Controller CharacterBase.
- Aset: Blender lewat MCP for Blender; impor GLB via glTFast untuk model ber-rig/PBR; FBX hanya dengan animation_type humanoid atau generic.
- Material PBR dari ambientCG dan Poly Haven (CC0).
- Platform: Android ARM64, IL2CPP, min API 26.

## Batas teknis
- Target HP kelas menengah: 60 fps di setelan Sedang, minimum 30 fps; ukur di HP asli, bukan Editor.
- Tiga setelan kualitas: Rendah, Sedang, Tinggi (URP Asset terpisah).
- Lighting dipanggang, LOD Group, occlusion culling, atlas tekstur UMA maks 1024 di Sedang.
- Fase 1 offline penuh: tidak ada panggilan jaringan, iklan, atau analytics.
- Data anak tidak pernah dikirim keluar HP.

## Struktur folder
- Assets/_KotaKecilku/{Scripts,Scenes,Prefabs,Art,Settings,Tests,Editor}
- docs/ untuk rencana, anggaran performa, dan screenshot.

## Aturan kerja
1. Satu fitur kecil per tugas. Untuk sistem besar: tulis rencana dulu di docs/rencana-*.md dan tunggu persetujuan sebelum kode.
2. Setelah mengubah scene atau UI: ambil screenshot lewat Unity MCP dan cek sendiri hasilnya sebelum melapor.
3. Jalankan EditMode/PlayMode test yang relevan; laporkan hasilnya.
4. Kalau ada langkah yang harus saya lakukan manual di Editor (impor Asset Store, keystore, izin), jelaskan langkah demi langkah.
5. Komentar kode dalam Bahasa Indonesia; nama kelas dan variabel dalam English.
6. Commit git per langkah yang berhasil, pesan format: "fase1: <ringkas>".
7. Jangan menghapus atau memindah aset di luar folder _KotaKecilku tanpa bertanya.
8. Profil di bawah 13 tahun: tanpa kata gagal, tanpa chat bebas, waktu main dibatasi.

## Dokumen acuan
- Sebelum mengerjakan fitur apa pun, baca `docs/GDD.md` (desain lengkap). Cari fitur berdasarkan ID tetap `F-xxx` di bagian [GDD-08] dan ikuti bentuk, profil usia, dan fasenya.
- Ikuti urutan fase dan kriteria playable di `docs/roadmap.md` ([RM-01.F0] sampai [RM-01.F5]) serta rencana mingguan [RM-02]. Jangan mengerjakan fitur dari fase berikutnya sebelum fase berjalan lulus kriterianya, kecuali saya minta.
- Tech stack, batas perangkat, dan toolchain ada di `docs/tech-stack.md`.
- Kalau saya menulis `Jalankan prompt #N`: buka `docs/prompts.md`, baca Prompt #N [P-NN] persis, kerjakan, buktikan bagian Cek berhasil (screenshot, test, atau angka fps HP), lalu centang item itu di `docs/progress.md` dengan tanggal dan commit hash.
- Kalau ada masalah, pakai pola perbaikan [FX-1] sampai [FX-6] di `docs/prompts.md`.
- Kalau dokumen acuan dan permintaan saya bertentangan, tanyakan dulu sebelum bertindak.
