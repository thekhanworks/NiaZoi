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

| Ukuran | HP: SM-N950F (Mali-G71, Vulkan) | Editor (Mac M5 Pro, pembanding) | Target |
|---|---|---|---|
| FPS rata-rata | _belum diukur_ | tidak berarti (Editor di latar belakang) | 60 (min 30) |
| FPS 1% low | _belum diukur_ | – | ≥ 30 |
| Draw call / batch / SetPass | _belum diukur_ | 30 / 30 / 22 | – |
| Segitiga | _belum diukur_ | ±118–123 rb | – |
| Waktu karakter pertama | _belum diukur_ | 656 ms | – |
| BuildCharacter ganti baju (rata, n=9) | _belum diukur_ | 122 ms* | – |
| BuildCharacter DNA (rata, n=3) | _belum diukur_ | 112 ms* | – |
| Memori total / tekstur / mesh | _belum diukur_ | (Editor ikut terhitung) | – |
| Tulang / vertex / material | _belum diukur_ | 267 / ±33–36 rb / 12 | – |
| Ukuran atlas | _belum diukur_ | 1024² (satu 512²) | ≤ 1024 |

\* Di Editor, frame dibatasi ±10 fps saat jendela tidak aktif, jadi waktu build ≈ lama satu frame; angka HP yang dipakai.

## Ukuran build

| Build | Isi | Ukuran APK | Catatan |
|---|---|---|---|
| KotaKecilku-dev.apk (2026-12-09) | Boot, sebelum UMA | 42,9 MB | – |
| KotaKecilku-uma-dev.apk (2026-12-10) | Test_UMA + UMA 3.1.7 | 449,9 MB | Development, belum dioptimasi. UMA ikut memasukkan seluruh isi Resources/indeks globalnya (semua ras, baju, tekstur contoh). Perlu dipangkas sebelum rilis: hanya aset yang dipakai, lewat Addressables (Fase berikutnya). |
