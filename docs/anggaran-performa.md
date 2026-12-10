# Anggaran performa

Target (CLAUDE.md): HP kelas menengah 60 fps di setelan Sedang, minimum 30 fps; atlas UMA maks 1024 di Sedang. Angka **hanya dari HP asli**; angka Editor dicatat terpisah sebagai pembanding, bukan bukti.

## Cara mengukur (prompt #9)

1. Unity: menu **KotaKecilku → Build Android Dev (Test_UMA)** → `Builds/KotaKecilku-uma-dev.apk` (Development + Autoconnect Profiler, Test_UMA jadi scene pertama).
2. Pasang: `~/Library/Android/sdk/platform-tools/adb install -r Builds/KotaKecilku-uma-dev.apk`, buka app, biarkan ±60 dtk.
3. Baca log: `~/Library/Android/sdk/platform-tools/adb logcat -s Unity | grep UmaPerf`
   - `frame` tiap 5 dtk: fps rata-rata, 1% low, draw call, batch, SetPass, segitiga, memori total/tekstur/mesh (ProfilerRecorder = angka yang sama dengan Profiler).
   - `build first`: scene mulai sampai karakter pertama jadi.
   - `build outfitN` / `build dna`: waktu BuildCharacter (ganti baju = atlas dibangun ulang; DNA = tulang saja), 3 putaran, lalu `summary` min/rata/maks.
   - `uma`: jumlah tulang, vertex, material, dan ukuran atlas.
4. Profiler (opsional, untuk melihat grafik): Window → Analysis → Profiler → pilih HP di daftar target (AndroidPlayer).

## Setelan generator UMA untuk Android

Prefab `Prefabs/UMA/UMA_GLIB_Mobile.prefab`: atlas 1024 (Editor juga 1024), skala awal 1 (Editor juga 1, supaya tampilan Editor = HP), skala otomatis aktif: atlas turun setengah di HP dengan RAM < 3072 MB atau memori GPU < 512 MB; convertRenderTexture dan fitAtlas aktif.

## Karakter UMA — Test_UMA

Diukur 2026-12-10 di HP asli lewat `UmaPerfProbe` (log mentah: docs/perf/p09-umaperf-hp-20261210.txt) dan `adb shell dumpsys meminfo`. Build: KotaKecilku-uma-dev.apk (Development, IL2CPP, Vulkan, setelan kualitas "Mobile", layar 2220×1080). Bukti layar: docs/screenshots/p09-hp-test-uma.png.

| Ukuran | HP: SM-N950F (Mali-G71, Vulkan, RAM 5,3 GB) | Editor (Mac M5 Pro, pembanding) | Target | Status |
|---|---|---|---|---|
| FPS rata-rata (diam, setelah benchmark) | **30,0** | tidak berarti | 60 (min 30) | ⚠️ terkunci 30: `Application.targetFrameRate` belum diatur (lihat docs/perangkat.md) |
| FPS 1% low (diam) | **28,2–29,5** | – | ≥ 30 | ✅ hampir rata |
| FPS saat benchmark ganti baju | 27,4 (1% low 4,6) | – | – | ⚠️ tersendat saat atlas dibangun ulang |
| Draw call / batch / SetPass | **30 / 30 / 22** | 30 / 30 / 22 | – | ✅ |
| Segitiga | **±114–123 rb** | ±118–123 rb | – | – |
| Waktu karakter pertama (scene mulai → jadi) | **12 510 ms** | 656 ms | – | ❌ terlalu lama (termasuk muat indeks UMA dan shader pertama kali) |
| BuildCharacter ganti baju (n=9) | **min 70 / rata 107 / maks 294 ms** | rata 122 ms* | – | ⚠️ 1 frame tertahan ±70–110 ms |
| BuildCharacter DNA (n=3) | **min 67 / rata 72 / maks 76 ms** | rata 112 ms* | – | ⚠️ slider terasa patah-patah saat digeser |
| Memori Unity total / tekstur / mesh (ProfilerRecorder) | **2 010 / 1 619 / 4 MB** | (Editor ikut terhitung) | – | ❌ tekstur jauh di atas kebutuhan |
| Memori proses Android (PSS) | **1 583 MB** (+ swap 277 MB; Native Heap 64 MB, Graphics 47 MB, Unknown 1 131 MB) | – | – | ❌ terlalu besar untuk HP 3–4 GB |
| Tulang / vertex / material | **267 / 33–36 rb / 12** | sama | – | ⚠️ tulang dan material banyak |
| Ukuran atlas | **1024² ×6 + 512² ×1** | sama | ≤ 1024 | ✅ |

\* Di Editor, frame dibatasi ±10 fps saat jendela tidak aktif, jadi waktu build ≈ lama satu frame.

### Cara membaca angka ini

- **Draw call 30** sudah baik: UMA menggabungkan karakter menjadi satu SkinnedMeshRenderer, tapi dengan **12 material** (per bagian: kulit, mata, rambut, baju…), jadi ±12 draw call untuk karakter, sisanya lantai, bayangan, dan UI.
- **Fps 30 adalah batas bawaan Android**, bukan batas HP. Kemampuan 60 fps belum terukur; perlu `Application.targetFrameRate = 60` di setelan Sedang lalu ukur ulang.
- **Memori tekstur 1,6 GB** jauh melebihi atlas karakter (7 atlas ≈ 30–40 MB). Kemungkinan besar indeks global UMA (Resources/AssetIndexer) memuat banyak tekstur contoh UMA yang tidak dipakai. Ini juga yang membuat APK 450 MB dan karakter pertama 12,5 detik.
- **BuildCharacter memblokir satu frame ±70–110 ms**, termasuk saat hanya DNA yang berubah.

### Rekomendasi (belum dikerjakan; tiap poin jadi tugas sendiri)

1. Batasi isi UMA yang dimuat: hanya ras dan baju yang dipakai (indeks UMA / Addressables) → target memori tekstur < 200 MB, karakter pertama < 3 dtk, APK < 150 MB.
2. Atur `Application.targetFrameRate` per setelan kualitas (Sedang = 60), lalu ukur ulang fps dan suhu.
3. Kurangi material karakter (gabung atlas: kulit+mata+mulut) dan tulang (UMA bone cleanup/baking) → target ≤ 6 material, < 150 tulang.
4. Slider DNA: bangun ulang hanya saat jari dilepas (atau maks 1×/200 ms), bukan tiap perubahan nilai.
5. Ruang simpan HP uji tinggal 1,9 GB (97% penuh); APK besar berisiko gagal pasang.

## Ukuran build

| Build | Isi | Ukuran APK | Catatan |
|---|---|---|---|
| KotaKecilku-dev.apk (2026-12-09) | Boot, sebelum UMA | 42,9 MB | – |
| KotaKecilku-uma-dev.apk (2026-12-10) | Test_UMA + UMA 3.1.7 | 449,9 MB | Development, belum dioptimasi. UMA ikut memasukkan seluruh isi Resources/indeks globalnya (semua ras, baju, tekstur contoh). Perlu dipangkas sebelum rilis: hanya aset yang dipakai, lewat Addressables (Fase berikutnya). |
