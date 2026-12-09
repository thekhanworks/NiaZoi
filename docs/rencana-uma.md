# Rencana UMA 2 — Prompt #6 [P-06]

Status: **disetujui 2026-12-10**. Catatan: di Asset Store kini hanya ada **UMA 3** (penerus UMA 2, publisher sama); yang dipakai UMA 3.1.7. Konsep dan API di rencana ini tetap berlaku. Nama ras UMA 3: "Human Female 3.0" (pengganti HumanFemaleDCS). Prompt lanjutan: #7 (scene uji + 3 baju), #8 (slider DNA + simpan resep), #9 (ukur di HP).

Acuan: docs/tech-stack.md (baris pembuat karakter UMA 2), docs/roadmap.md [RM-02] minggu 3–4, risiko "baju tembus badan", GDD bagian basis karakter.

## 1. Langkah manual impor UMA 2 (dilakukan kamu di Editor)

1. Buka Unity Asset Store di browser, cari **UMA 3** (dulu UMA 2) (gratis, publisher UMA Steering Group), klik **Add to My Assets**.
2. Di Unity: **Window → Package Manager → My Assets**, cari "UMA 3", klik **Download** lalu **Import**.
3. Di jendela Import: centang semua, **Import**. UMA masuk ke `Assets/UMA/` (di luar `_KotaKecilku`; jangan dipindah — aturan #7).
4. Kalau muncul dialog API Updater atau "Enable new Input System backends", pilih **Yes/Go Ahead** (Input System sudah aktif; jangan matikan).
5. URP: UMA bawaannya memakai shader Built-in, jadi karakter bisa pink. Ikuti README/menu UMA untuk URP (paket material URP yang disertakan UMA, impor lalu jalankan konversi). Kalau masih pink, laporkan nama shader yang pink; Claude pakai pola [FX] yang sesuai.
6. Buka **UMA → Global Library**, klik **Rebuild From Project** (mengisi index slot, overlay, ras, resep).
7. Tunggu kompilasi selesai, pastikan Console tanpa error merah, lalu balas "UMA sudah saya impor" (versi UMA yang terpasang juga dicatat bila terlihat di Package Manager).

## 2. Konsep yang dipakai

| Bagian | Peran di game |
|---|---|
| **UMA_GLIB (prefab di scene)** | Berisi `UMAGenerator` + context + library. Wajib ada satu per scene yang membuat karakter. Semua pengaturan atlas/generator ada di sini. |
| **DynamicCharacterAvatar (DCA)** | Komponen pada GameObject karakter. Menentukan ras aktif (mis. `HumanFemaleDCS`/`HumanMaleDCS`), daftar baju per slot lemari, warna kulit/rambut, dan DNA. API utama: `SetSlot(slot, recipeName)`, `ClearSlot(slot)`, `SetColor(...)`, `GetDNA()`, `BuildCharacter()`, event `CharacterCreated`/`CharacterUpdated`. |
| **Wardrobe recipe** (`UMAWardrobeRecipe`) | Satu aset per baju: slot mesh + overlay tekstur, ras yang cocok, slot lemari (Chest, Legs, Feet, Hair, dst.), dan **Hides / MeshHideAsset** untuk menyembunyikan bagian kulit di bawah baju (solusi risiko baju tembus badan). Baju kita nanti = wardrobe recipe di `_KotaKecilku/Art/Wardrobe/`. |
| **DNA** | Nilai 0..1 per sifat (tinggi, lebar badan, ukuran kepala, wajah, dll.) yang diubah converter menjadi skala/posisi tulang. Slider UI → `GetDNA()["height"].Set(v)` → `BuildCharacter(false)` (tanpa bangun ulang atlas, cukup tulang). |
| **Resep sebagai string** | `GetCurrentRecipe()` (JSON) atau `GetAvatarDefinition(...).ToCompressedString()` (string pendek, ratusan byte). Muat kembali lewat `LoadAvatarDefinition(...)` / `SetLoadString(...)` lalu `BuildCharacter()`. Disimpan **lokal saja** (file di `Application.persistentDataPath`, nanti lewat ProfileStore P-19). Tidak ada pengiriman jaringan — sesuai aturan data anak. Format pendek ini juga yang nanti dikirim antar-HP di Fase 4. |

Usulan pemakaian: format **compressed AvatarDefinition** sebagai format simpan utama (kecil, stabil), JSON hanya untuk debug.

## 3. Pengaturan atlas dan generator untuk Android

Diatur di UMAGenerator pada UMA_GLIB (scene uji memakai prefab variant milik kita, prefab asli UMA tidak diubah):

| Setelan | Rendah | Sedang | Tinggi | Alasan |
|---|---|---|---|---|
| Atlas Resolution | 512 | **1024** (batas CLAUDE.md) | 2048 | Memori GPU dan waktu build karakter |
| Fit Atlas | on | on | on | Atlas tidak membesar melebihi kebutuhan |
| Convert Render Texture | on | on | on | Atlas jadi Texture2D, tidak hilang saat app ke background (Android) |
| Convert MipMaps | on | on | on | Kurangi shimmering di layar kecil |
| Shader material | URP Lit versi UMA | URP Lit | URP Lit | Sesuai pipeline |
| Skin Weights (Quality) | 2 Bones | 4 Bones | 4 Bones | Lihat bagian 4 |

- Fase 0 cukup satu nilai (1024) di scene uji; pemetaan ke 3 setelan kualitas dikerjakan di prompt #14.
- Build karakter dilakukan saat loading / di luar momen bermain; generator dibatasi agar tidak membangun banyak karakter dalam satu frame.
- Pengukuran waktu build karakter, memori atlas, dan fps dilakukan di HP (prompt #9), bukan di Editor.

## 4. Cara mengurangi tulang dan beban skinning

1. **Quality → Skin Weights = 2 Bones** di Rendah (4 di Sedang/Tinggi).
2. **Hindari baju/rambut dengan tulang tambahan** (rok/rambut fisika). Pilih wardrobe yang hanya memakai kerangka bersama.
3. **Tanpa ekspresi wajah penuh** untuk Fase 0–1 (tidak memasang `UMAExpressionPlayer`); tulang wajah tetap ada tapi tidak dianimasikan tiap frame.
4. **DNA yang dipakai dibatasi** ke slider yang perlu (tinggi, badan, kepala, beberapa wajah). Slider lain dikunci di nilai bawaan.
5. **Satu kerangka bersama** untuk semua karakter (aturan CLAUDE.md) → animasi Mixamo Humanoid dipakai ulang (prompt #11).
6. **Animator Culling Mode = Cull Update Transforms** dan **LOD** untuk NPC jauh (UMA Simple LOD / atlas lebih kecil) — dicoba setelah angka #9 ada.
7. Ukur: jumlah tulang di SkinnedMeshRenderer hasil UMA dicatat di laporan #9; kalau fps di bawah 30, langkah berikutnya mengganti ras dasar ke versi lebih ringan.

## 5. Rencana file

| File | Prompt | Isi |
|---|---|---|
| `Assets/_KotaKecilku/Scenes/Test_UMA.unity` | #7 | Scene uji (lihat bagian 6) |
| `Assets/_KotaKecilku/Prefabs/UMA/UMA_GLIB_Mobile.prefab` | #7 | Prefab variant UMA_GLIB dengan atlas 1024 dan setelan bagian 3 |
| `Assets/_KotaKecilku/Scripts/Test/UmaWardrobeTest.cs` | #7 | 3 tombol → `SetSlot(...)` lalu `BuildCharacter()` |
| `Assets/_KotaKecilku/Scripts/Test/OrbitCameraTest.cs` | #7 | Kamera diputar dengan seret jari/mouse (Input System) |
| `Assets/_KotaKecilku/Settings/UI/Test_UMA.uxml` + `.uss` | #7 | UI Toolkit: tombol baju besar berikon |
| `Assets/_KotaKecilku/Scripts/Test/UmaDnaSliderTest.cs` | #8 | Slider tinggi/badan/kepala → DNA |
| `Assets/_KotaKecilku/Scripts/Test/UmaRecipeStoreTest.cs` | #8 | Simpan/muat string resep ke file lokal |
| `Assets/_KotaKecilku/Tests/PlayMode/UmaRecipeRoundTripTests.cs` | #8 | Test: bangun karakter → simpan string → muat → DNA dan baju sama |
| `docs/screenshots/p07-*.png`, `p08-*.png` | #7–#8 | Bukti screenshot via Unity MCP |

Catatan: kalau UMA memakai assembly definition, skrip Test diberi `.asmdef` sendiri yang mereferensikan assembly UMA.

## 6. Scene uji Test_UMA

- `UMA_GLIB_Mobile` (generator + library).
- `Character`: DynamicCharacterAvatar, ras bawaan manusia, baju awal kosong/bawaan, Animator dengan locomotion idle bawaan UMA.
- `Main Camera` + `OrbitCameraTest` mengitari karakter setinggi dada.
- Directional Light + lantai sederhana (lighting realtime dulu; baking di #13).
- `UIDocument`: 3 tombol baju (#7), lalu panel slider + tombol Simpan/Muat (#8). Tombol berikon besar, ramah anak 4 tahun.
- Overlay FPS dari Boot tetap dipakai untuk pengukuran #9.

## 7. Yang perlu kamu setujui

1. Ras bawaan uji: **HumanFemaleDCS** (usul) atau HumanMaleDCS?
2. UI uji pakai **UI Toolkit** (sesuai CLAUDE.md), bukan uGUI — setuju?
3. Fase 0 memakai Global Library UMA biasa (tanpa Addressables); Addressables UMA diputuskan setelah #16 — setuju?
4. Format simpan utama: compressed AvatarDefinition string — setuju?
