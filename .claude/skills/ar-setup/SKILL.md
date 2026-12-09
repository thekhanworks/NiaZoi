---
name: ar-setup
description: Aturan AR, kamera, pose (MediaPipe), dan mic/suara (Vosk) SM City. Pakai saat prompt menyentuh AR Foundation, ARCore, deteksi gerak badan, pengenalan suara, atau mic. Mulai Fase 2–3.
---

# AR, gerak, dan suara — SM City

Selalu pakai model Opus untuk prompt di area ini.

## AR
- AR Foundation + Google ARCore XR Plugin, mode AR Optional (game tetap jalan tanpa ARCore). Mulai Fase 3.
- Pengingat ruang kosong dan HP diletakkan stabil sebelum mode gerak/AR.

## Pose dan mic
- MediaPipe (pose) dan Vosk (speech) berjalan on-device. Frame kamera dan audio tidak disimpan dan tidak dikirim keluar HP.
- Minta izin kamera/mic hanya saat fitur dipakai, lewat parent gate untuk profil anak.
- Uji wajib di HP asli; catat model HP, fps, dan latensi di docs/perangkat.md.

## Cek wajib
- Build tetap jalan di HP tanpa ARCore.
- FPS tidak turun di bawah 30 di setelan Sedang saat kamera aktif.

Acuan: docs/roadmap.md [RM-01.F2], [RM-01.F3]; docs/GDD.md [GDD-05], [GDD-09]; docs/tech-stack.md [TS-01].
