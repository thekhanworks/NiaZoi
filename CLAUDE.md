# CLAUDE.md — SM City

## Proyek
SM City (nama kerja lama: Kota Kecilku) adalah game life-sim 3D di Unity 6 LTS (URP, bukan HDRP) untuk Android ARM64, untuk semua umur dengan profil usia (3–6, 7–12, 13–17, 18+); keluarga main di satu kota. Versi 1 fokus matematika: koin didapat dari soal, dibelanjakan untuk baju, rumah, pet, kendaraan, usaha. Target utama anak 4 tahun (belum bisa membaca) main lewat suara dan ikon. Gaya semi-realistis terinspirasi inZOI, tapi JANGAN menyalin aset, nama, UI, atau logo inZOI. Fase 1 offline penuh: tanpa jaringan, iklan, analytics; data anak tidak pernah keluar HP. Kode ada di Assets/_KotaKecilku/{Scripts,Scenes,Prefabs,Art,Settings,Tests,Editor}.

## Dokumen acuan
- docs/GDD.md (fitur F-xxx di [GDD-08]), docs/roadmap.md (RM-xx, kriteria fase), docs/tech-stack.md (TS-xx), docs/prompts.md (P-xx, pola perbaikan FX-1..FX-6), docs/progress.md (checklist + bagian Keputusan).
- Baca HANYA bagian yang relevan dengan prompt saat ini. Cari dengan rg berdasarkan ID (mis. `rg -n "\[P-07\]" docs/prompts.md`), lalu baca rentang barisnya saja. JANGAN membaca seluruh file besar sekaligus.
- Di awal sesi: baca docs/codebase-map.md dulu, jangan menjelajah ulang repo.
- Jangan kerjakan fitur fase berikutnya sebelum kriteria fase berjalan lulus, kecuali diminta.
- Kalau dokumen acuan dan permintaan bertentangan: tanya dulu (lihat PERTANYAAN di bawah).
- Detail panjang ada di skill (dimuat saat perlu): unity-scene-setup, character-pipeline, ar-setup, multiplayer, child-safety.

## "Jalankan prompt #N"
1. `rg -n "Prompt #N " docs/prompts.md`, baca prompt itu + baris **Cek berhasil**-nya. Cari fitur terkait di GDD dengan rg.
2. Tulis rencana singkat (maks 8 poin) ke docs/run-log.md di bawah judul `## prompt #N — <tanggal>`.
3. Kerjakan, buktikan Cek berhasil, centang docs/progress.md (`[x]` + tanggal + commit hash), commit.
4. Prompt bertanda "plan dulu": tulis rencana ke docs/rencana-*.md, tandai baris prompt di progress.md dengan `(menunggu jawaban)`, tulis di PERTANYAAN minta persetujuan, lalu berhenti. Jangan centang.

## Aturan kerja (kualitas)
- Sebelum menulis kode: baca kriteria prompt dan fitur GDD terkait, tulis rencana (maks 8 poin) ke docs/run-log.md.
- Langkah kecil. Setelah tiap perubahan script: minta Unity compile lewat Unity MCP dan cek Console.
- "Cek berhasil" wajib dibuktikan dengan bukti nyata: output compile, hasil tes, angka FPS, screenshot (simpan di docs/screenshots/), atau log. Tanpa bukti = belum berhasil.
- Setelah mengubah scene/UI: screenshot lewat Unity MCP dan cek sendiri sebelum melapor.
- Jalankan EditMode/PlayMode test yang relevan dan laporkan hasilnya.
- Eskalasi model:
  - AR Foundation, MediaPipe/pose, Vosk/mic, multiplayer (Nakama/Photon/Firebase), keamanan anak, optimasi performa → Opus sejak awal.
  - Lainnya → Sonnet. Cek berhasil gagal 2x berturut-turut → ulangi dengan Opus.
  - Opus juga gagal 2x → berhenti, tulis analisis di docs/run-log.md bagian `## BUTUH BANTUAN`, jangan lanjut ke prompt berikutnya.
- Setiap keputusan desain/teknis → docs/progress.md bagian `## Keputusan`: `- <tanggal> · prompt #N · <keputusan> · alasan: <alasan>`. Wajib, karena konteks chat bisa dibersihkan otomatis.
- Instruksi ambigu yang mengubah hasil: jangan menebak. Tulis di docs/run-log.md bagian `## PERTANYAAN` (format `- [ ] prompt #N: <pertanyaan>`), tambahkan `(menunggu jawaban)` di baris prompt pada progress.md, lalu berhenti. Ambiguitas kecil: pilih yang paling standar dan catat di Keputusan.
- Butuh langkah manual di Editor/HP (Asset Store, keystore, izin, HP tersambung): jelaskan langkah demi langkah di PERTANYAAN, lalu berhenti.
- Selesai prompt: centang progress.md, perbarui docs/codebase-map.md, lalu commit git lokal: `prompt #N: <judul>`. Tanpa push.
- Komentar kode Bahasa Indonesia; nama kelas/variabel English.
- Jangan hapus/pindah aset di luar Assets/_KotaKecilku tanpa bertanya.
- Profil < 13 tahun: tanpa kata "gagal", tanpa chat bebas, waktu main dibatasi (lihat skill child-safety).
- File .meta hanya dibaca kalau sedang memperbaiki referensi aset yang rusak.
- ProjectSettings/ hanya ditulis kalau prompt memintanya.

## Aturan hemat token
- Log Unity: ambil error pertama + stack trace lengkap, ringkas sisanya maks 30 baris. Abaikan warning berulang.
- Jangan baca file > 400 baris utuh: rg dulu, lalu baca rentang barisnya.
- Jangan baca ulang file yang baru kamu tulis, kecuali untuk debugging.
- Tugas ringan (cari file, cek compile, jalankan tes, ringkas log) → subagent model haiku/sonnet yang mengembalikan ringkasan pendek.
- Jawaban chat ringkas dan selalu dalam Bahasa Indonesia (termasuk penjelasan dan langkah manual). Penjelasan panjang hanya di docs/run-log.md bila perlu.
- docs/codebase-map.md (maks 80 baris): struktur folder, scene, script utama. Perbarui tiap selesai prompt.
- Jangan baca Library/, Temp/, Logs/, obj/, Build(s)/, UserSettings/ atau file biner (png, fbx, glb, apk, wav, ...).
