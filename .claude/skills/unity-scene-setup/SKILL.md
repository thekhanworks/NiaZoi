---
name: unity-scene-setup
description: Aturan teknis SM City untuk membuat atau mengubah scene, lighting, kualitas grafis, build Android, dan mengukur FPS. Pakai saat prompt menyentuh scene, URP, setelan kualitas, build APK, atau performa.
---

# Unity scene setup — SM City

## Teknologi
- Unity 6 LTS (6000.3.30f1), URP (bukan HDRP), Input System, UI Toolkit, Addressables.
- Platform Android ARM64, IL2CPP, min API 26, package com.khanha.smcity, landscape.
- Unity MCP: CoplayDev unity-mcp (server UnityMCP, http://127.0.0.1:8080/mcp). Editor harus terbuka.

## Batas teknis
- HP kelas menengah: 60 fps di setelan Sedang, minimum 30 fps. Ukur di HP asli, bukan Editor.
- Tiga setelan kualitas: Rendah, Sedang, Tinggi (URP Asset terpisah).
- Lighting dipanggang, LOD Group, occlusion culling.
- Scene baru di Assets/_KotaKecilku/Scenes/; Boot.unity adalah scene 0.

## Langkah standar
1. Buat/ubah scene lewat Unity MCP, simpan.
2. Minta compile, cek Console (error pertama + stack trace saja).
3. Play Mode singkat bila perlu, screenshot ke docs/screenshots/pNN-*.png, cek sendiri.
4. Angka FPS dari overlay Scripts/Debug/FpsOverlay.cs.

## Build Android
- Menu build: Editor/BuildAndroid.cs → Builds/KotaKecilku-dev.apk (Development, Autoconnect Profiler).
- adb: kalau tidak ada di PATH, pakai yang ada di PlaybackEngines/AndroidPlayer/SDK/platform-tools milik Unity.
- Prompt yang butuh HP tersambung: cek `adb devices` dulu. Tidak ada HP → tulis di PERTANYAAN dan berhenti.

Acuan: docs/tech-stack.md [TS-01], [TS-03]; docs/roadmap.md [RM-01.F0].
