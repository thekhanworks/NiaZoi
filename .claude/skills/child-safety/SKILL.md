---
name: child-safety
description: Aturan keamanan anak, privasi, dan profil usia SM City. Pakai saat prompt menyentuh profil usia, parent gate, batas waktu main, kamera/mic, teman, chat, data pribadi, atau rilis.
---

# Keamanan anak — SM City

Selalu pakai model Opus untuk prompt di area ini.

## Aturan inti
- Data anak tidak pernah keluar HP. Fase 0–3 offline penuh: tanpa jaringan, iklan, analytics.
- Layar usia netral di awal; usia belum jelas = diperlakukan sebagai anak.
- Profil < 13: tanpa kata "gagal" (pakai "coba lagi", "hampir!"), tanpa chat bebas (stiker, emoji, gestur saja), waktu main dibatasi, tanpa iklan, tanpa data pribadi. Teman hanya lewat kode yang disetujui orang tua.
- 13–17: frasa siap pakai; teks berfilter opsional dengan izin orang tua; tanpa voice chat; ada laporan dan blokir.
- 18+: teks berfilter; voice chat opsional hanya antar dewasa.
- Ruang campur usia: turun ke aturan profil termuda. Orang dewasa asing tidak bisa menemukan profil anak.
- Kamera dan mic diproses di HP; frame dan rekaman tidak disimpan (kecuali rekaman suara yang dipilih orang tua).
- Batas waktu harian profil anak (acuan WHO: anak 3–4 tahun maks 1 jam layar duduk per hari).
- Gerak/AR: pengingat ruang kosong dan HP diletakkan stabil.
- Parent gate untuk pengaturan, pembelian, dan link keluar.

## Cek wajib sebelum centang
- Tidak ada panggilan jaringan baru (rg "UnityWebRequest|HttpClient|WWW" di Assets/_KotaKecilku).
- Teks UI profil anak tidak mengandung "gagal"/"salah".
- Catat di Keputusan bila ada kompromi.

Acuan lengkap: docs/GDD.md [GDD-02], [GDD-09] (Families Policy, PP 17/2025, COPPA).
