# Codebase map — SM City (maks 80 baris, perbarui tiap selesai prompt)

Terakhir diperbarui: 2026-12-10 (setelah prompt #7).

## Unity (proyek utama, Unity 6000.3.30f1, URP, Android)
- Assets/_KotaKecilku/
  - Scenes/Boot.unity — scene 0: kamera, directional light, kubus berputar, overlay FPS
  - Scripts/Debug/FpsOverlay.cs — fps rata-rata 1 dtk, 1% low, memori (pojok kiri atas)
  - Scripts/Debug/Spinner.cs — memutar kubus di Boot
  - Scenes/Test_UMA.unity — uji UMA: karakter Human Female 3.0, kamera orbit, 3 tombol baju, 4 slider DNA + Simpan/Muat (UI Toolkit), overlay FPS
  - Scripts/Test/ (asmdef SMCity.Test → UMA_Core, Unity.InputSystem)
    - UmaWardrobeTest.cs — daftar baju (slot+recipe), tombol → SetSlot/ClearSlot lalu BuildCharacter
    - UmaDnaSliderTest.cs — slider tinggi/berat/kepala/bahu → DNA (height, upper+lowerWeight, headSize, shoulderWidth), rentang aman 0,2–0,8, BuildCharacter(false)
    - UmaRecipeStoreTest.cs — simpan/muat resep (compressed AvatarDefinition) ke JSON lokal di Application.persistentDataPath
    - OrbitCameraTest.cs — seret = putar, scroll/cubit = zoom; abaikan seretan di atas UI Toolkit
  - Prefabs/UMA/UMA_GLIB_Mobile.prefab — variant UMA_GLIB: atlas 1024, convertRenderTexture, mipmaps
  - Settings/UI/ — Test_UMA.uxml/.uss, TestPanelSettings.asset (1920x1080), KotaKecilkuRuntimeTheme.tss
  - Tests/PlayMode/UmaWardrobeTests.cs (asmdef SMCity.Tests.PlayMode) — tiap baju terpasang di slotnya; UmaRecipeTests.cs — ubah DNA, simpan, muat ulang, bandingkan
  - Editor/BuildAndroid.cs — menu KotaKecilku/Build Android Dev → Builds/KotaKecilku-dev.apk (dev + profiler)
  - Art/ — masih kosong (.gitkeep)
- Assets/Scenes, Assets/Settings, Assets/TutorialInfo, Readme.asset — bawaan template URP (jangan diubah tanpa bertanya)
- Assets/InputSystem_Actions.inputactions — aksi Input System bawaan
- Packages/manifest.json — termasuk com.coplaydev.unity-mcp v10.3.0
- ProjectSettings/ — package com.khanha.smcity, IL2CPP, ARM64, min API 26, landscape (prompt #3)
- Builds/ (di-.gitignore) — hasil APK
- Assets/UMA/ — UMA 3.1.7 dari Asset Store (939 MB, di-.gitignore, impor ulang: docs/build.md; jangan diubah/dipindah)

## Prototipe web lama (three.js + Vite + Electron) — referensi, bukan target
- src/{char,core,engine,game,minigames,sim,ui,world}, main.js
- tests/{smoke.mjs,unit}, dev/, desktop/main.cjs, build/icon.png
- package.json (npm test, npm run dev)

## Dokumen
- docs/GDD.md (GDD-xx, F-xxx), roadmap.md (RM-xx), tech-stack.md (TS-xx), prompts.md (P-xx, FX-x)
- docs/build.md (build APK + perintah adb), docs/perangkat.md (HP uji + hasil fps), docs/progress.md (checklist + Keputusan), run-log.md, setup-log.md, codebase-map.md
- docs/screenshots/pNN-*.png, docs/runs/*.log (log auto-run)

## Otomasi
- scripts/run-prompts.sh — auto-run prompt berikutnya (lihat docs/setup-log.md)
- scripts/mcp-autorun.json — hanya UnityMCP untuk sesi auto-run
- scripts/claude-settings.proposed.json — usulan .claude/settings.json
- .claude/skills/ — skill proyek (unity-scene-setup, character-pipeline, ar-setup, multiplayer, child-safety) + skill gamedev
