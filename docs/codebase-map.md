# Codebase map — SM City (maks 80 baris, perbarui tiap selesai prompt)

Terakhir diperbarui: 2026-12-09 (setelah prompt #5).

## Unity (proyek utama, Unity 6000.3.30f1, URP, Android)
- Assets/_KotaKecilku/
  - Scenes/Boot.unity — scene 0: kamera, directional light, kubus berputar, overlay FPS
  - Scripts/Debug/FpsOverlay.cs — fps rata-rata 1 dtk, 1% low, memori (pojok kiri atas)
  - Scripts/Debug/Spinner.cs — memutar kubus di Boot
  - Editor/BuildAndroid.cs — menu KotaKecilku/Build Android Dev → Builds/KotaKecilku-dev.apk (dev + profiler)
  - Prefabs/, Art/, Settings/, Tests/ — masih kosong (.gitkeep)
- Assets/Scenes, Assets/Settings, Assets/TutorialInfo, Readme.asset — bawaan template URP (jangan diubah tanpa bertanya)
- Assets/InputSystem_Actions.inputactions — aksi Input System bawaan
- Packages/manifest.json — termasuk com.coplaydev.unity-mcp v10.3.0
- ProjectSettings/ — package com.khanha.smcity, IL2CPP, ARM64, min API 26, landscape (prompt #3)
- Builds/ (di-.gitignore) — hasil APK
- Belum ada: tes EditMode/PlayMode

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
