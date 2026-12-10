# Run log — SM City

Rencana per prompt, ringkasan auto-run, dan hal yang butuh manusia.
Auto-run (scripts/run-prompts.sh) berhenti selama ada item `- [ ]` di PERTANYAAN atau BUTUH BANTUAN.
Untuk menjawab: tulis jawaban di bawah item, lalu ubah `- [ ]` menjadi `- [x]`, dan hapus `(menunggu jawaban)` di progress.md bila prompt boleh dilanjutkan.

## PERTANYAAN

- [x] prompt #5: Skrip build sudah ada dan lolos compile, tapi belum ada HP tersambung (`adb devices` kosong) dan APK belum dibangun. Langkah manual:
  1. Di HP anak: aktifkan Opsi pengembang (ketuk Nomor build 7x) dan USB debugging, sambungkan USB, pilih "Selalu izinkan".
  2. Cek: `~/Library/Android/sdk/platform-tools/adb devices -l` harus menampilkan status `device`.
  3. Di Unity: menu KotaKecilku → Build Android Dev (atau minta Claude menjalankannya). Hasil: Builds/KotaKecilku-dev.apk.
  4. Pasang: `~/Library/Android/sdk/platform-tools/adb install -r Builds/KotaKecilku-dev.apk`, buka app, biarkan 30 dtk.
  5. Balas di sini: model HP, RAM, dan angka fps/1% low/memori dari overlay (atau foto layar). Claude lalu menulis docs/perangkat.md dan mencentang #5.
  - Jawaban 2026-12-10: HP SM-N950F tersambung; build lewat menu (SDK API 37 di-update lewat dialog Unity); APK dipasang dan diuji Claude lewat adb.

- [x] prompt #6: Rencana UMA 2 ada di docs/rencana-uma.md. Mohon setujui (atau koreksi) 4 poin di bagian 7: ras uji HumanFemaleDCS, UI Toolkit, tanpa Addressables di Fase 0, format simpan compressed AvatarDefinition. Lalu impor UMA 2 dari Asset Store sesuai bagian 1 sebelum prompt #7.
  - Jawaban 2026-12-10: setuju semua. Pengguna bilang UMA 2 sudah diimpor, tapi Assets/UMA belum ditemukan di disk (dicek Claude).

- [x] prompt #7: UMA 2 belum ada di proyek (Assets/UMA tidak ditemukan, dicek 2026-12-10). Langkah manual: pastikan Unity membuka proyek Documents/Khans/NiaZoi → Window → Package Manager → My Assets → UMA 2 → Download → Import → Import. Tunggu Assets/UMA muncul, jalankan konversi URP, lalu UMA → Global Library → Rebuild From Project. Balas setelah folder terlihat.
  - Cek ulang 2026-12-10: Unity terbuka di proyek NiaZoi (benar), tapi Assets/UMA tetap tidak ada, Editor.log tanpa impor UMA, cache Asset Store (~/Library/Unity/Asset Store-5.x) kosong → paket belum terunduh/terimpor.
  - Jawaban 2026-12-10: UMA 2 diganti UMA 3 (disetujui), sudah diimpor ke Assets/UMA (3.1.7).

- [x] prompt #7: Dua hal setelah impor UMA 3, belum di-commit, butuh keputusanmu:
  1. Assets/UMA berukuran 939 MB. Usul: tambahkan `/Assets/UMA/` ke .gitignore dan catat cara impor ulang di docs/build.md (repo tetap kecil; clone baru wajib impor UMA 3.1.7 dulu). Atau tetap di-commit (pakai Git LFS)?
  2. Impor UMA mengubah ProjectSettings: tag UMAKeepChain/UMAIgnore ditambah (dibutuhkan UMA), Enter Play Mode Options dinyalakan, dan preload InputSystem_Actions di Player Settings terhapus. Usul: commit tag UMA, kembalikan preload InputSystem_Actions, biarkan Enter Play Mode Options. Setuju?
  - Jawaban 2026-12-10: setuju. /Assets/UMA/ di-.gitignore (cara impor ulang di docs/build.md), tag UMA di-commit (Enter Play Mode Options kembali sendiri ke nilai lama), preload InputSystem_Actions dikembalikan.

- [x] prompt #10 (opsional): FBX MetaHuman belum ada (Assets/_KotaKecilku/Art/MetaHuman/ tidak ada; Downloads/Desktop/Documents juga tanpa FBX, dicek 2026-12-10). Pilihan: (a) ekspor satu MetaHuman dari Unreal Engine sebagai FBX (tubuh + kepala, LOD paling ringan) lalu taruh di Assets/_KotaKecilku/Art/MetaHuman/; atau (b) lewati #10 (opsional) dan lanjut ke #11.
  - Jawaban 2026-12-10: pilih (a). Dicek ulang: FBX tetap belum ada, dan Unreal Engine / Epic Games Launcher tidak terpasang di Mac ini (tidak ada .uproject) → ekspor harus dilakukan manual dulu.
  - Keputusan 2026-12-10: #10 dilewati, lanjut ke #11.

## BUTUH BANTUAN

- [x] prompt #9: HP tidak terlihat oleh Mac (2026-12-10): `adb devices` kosong dan macOS tidak melihat perangkat USB apa pun. Langkah: pakai kabel USB data (bukan kabel cas saja), colok langsung ke Mac (bukan lewat hub), buka kunci HP, pilih mode USB "Transfer file", setujui "Izinkan USB debugging". Cek: `~/Library/Android/sdk/platform-tools/adb devices -l` menampilkan `device`. APK siap: Builds/KotaKecilku-uma-dev.apk (commit 6c0df5d).
  - Jawaban 2026-12-10: HP tersambung, adb melihat SM-N950F.

## Riwayat

### auto-run 20261209-234307 (dry-run)
- dry-run: prompt #5 (Skrip build dan pasang ke HP) · model opus · tidak dijalankan · log docs/runs/dryrun-20261209-234307.log
- Total durasi: 0m 1s. Alasan berhenti: dry-run (tidak ada sesi yang dijalankan)

### auto-run 20261209-234606 (dry-run)
- dry-run: prompt #5 (Skrip build dan pasang ke HP) · model opus · tidak dijalankan · log docs/runs/dryrun-20261209-234606.log
- Total durasi: 0m 0s. Alasan berhenti: dry-run (tidak ada sesi yang dijalankan)

### prompt #5 — 2026-12-09
1. Baca P-05 + Cek berhasil (APK terpasang di HP, overlay FPS terlihat, catat di docs/perangkat.md).
2. Buat Assets/_KotaKecilku/Editor/BuildAndroid.cs: menu KotaKecilku/Build Android Dev, scene dari Build Settings, Development + ConnectWithProfiler, APK (bukan AAB) ke Builds/KotaKecilku-dev.apk; juga bisa dipanggil -executeMethod.
3. Tambah /Builds/ ke .gitignore.
4. Tulis docs/build.md: perintah adb Debian (install, launch, logcat -s Unity, info HP) + catatan macOS.
5. Cek compile: csc bawaan Unity dengan referensi Assembly-CSharp-Editor.csproj → 0 error, 0 warning (Editor terbuka tidak auto-refresh, Unity MCP tidak tersedia di sesi ini).
6. Hasil: `adb devices` kosong → Cek berhasil butuh HP; ditulis di PERTANYAAN, prompt #5 belum dicentang.
7. Lanjutan 2026-12-10: dialog "Android SDK is missing platform API 37" → Update Android SDK. Build sukses 259 dtk, APK 42,9 MB.
8. adb install sukses di SM-N950F (Android 9, Mali-G71, Vulkan). Screenshot adb: FPS 30,0 · 1% low 29,8 · Mem 124/229 MB → docs/perangkat.md. Log ukuran APK di BuildAndroid diperbaiki (dulu menulis totalSize 765,5 MB).

### prompt #6 — 2026-12-10
1. Baca P-06 + Cek berhasil (docs/rencana-uma.md ada, tanpa kode baru).
2. Ambil konteks UMA dari tech-stack, roadmap [RM-02] minggu 3–4, risiko baju tembus, GDD basis karakter.
3. Tulis docs/rencana-uma.md: impor manual, DCA, wardrobe recipe, DNA, resep string, atlas/generator Android, kurangi tulang, rencana file dan scene Test_UMA.
4. Tandai #6 (menunggu jawaban), tulis PERTANYAAN persetujuan, berhenti tanpa centang.

### prompt #7 — 2026-12-10
1. Cek prasyarat: Assets/UMA ada (UMA 3.1.7), indeks berisi ras "Human Female 3.0", shader URP UMA3, Console tanpa error.
2. Prefab variant Prefabs/UMA/UMA_GLIB_Mobile.prefab: atlas 1024 (editor juga), convertRenderTexture on, mipmaps on, fitAtlas on.
3. Scripts/Test/UmaWardrobeTest.cs: 3 baju (Kaos, Olahraga, Gaun) dari wardrobe recipe bawaan UMA 3; tiap tombol → SetSlot per slot lalu BuildCharacter.
4. Scripts/Test/OrbitCameraTest.cs: seret jari/mouse memutar kamera (Input System).
5. UI Toolkit: Settings/UI/Test_UMA.uxml + .uss + PanelSettings, 3 tombol besar.
6. Scenes/Test_UMA.unity: UMA_GLIB_Mobile, Character (DCA, ras Human Female 3.0, tanpa walker acak), kamera, cahaya, lantai, UIDocument, FpsOverlay.
7. PlayMode test Tests/PlayMode/UmaWardrobeTests.cs: tiap baju terpasang di slot yang benar.
8. Play Mode: klik tiap tombol, screenshot docs/screenshots/p07-*.png, cek Console.
- Hasil: UMA 3.1.7 (bukan UMA 2), ras Human Female 3.0; baju Olahraga memakai sweater (bukan sport bra). Klik tombol lewat NavigationSubmitEvent UI Toolkit via Unity MCP; Console 0 error (2 warning internal Metal "memoryless"); PlayMode test SMCity.Tests.PlayMode 1/1 lulus. Fps Editor ~1000+ (bukan angka HP).

### prompt #8 — 2026-12-10
1. Baca P-08 + Cek berhasil (PlayMode test hijau; screenshot sebelum/sesudah slider).
2. Nama DNA dibaca dari karakter di Play Mode lewat Unity MCP: height, upperWeight/lowerWeight, headSize, shoulderWidth.
3. Scripts/Test/UmaDnaSliderTest.cs: 4 slider UI Toolkit → DNA lalu BuildCharacter(false); slider ikut berubah setelah karakter dibangun (CharacterCreated/Updated).
4. Scripts/Test/UmaRecipeStoreTest.cs: Simpan/Muat resep (compressed AvatarDefinition, ±540 karakter) ke uma-test-recipe.json di Application.persistentDataPath; tulis file .tmp dulu lalu ganti. Tanpa jaringan.
5. Test_UMA.uxml/.uss: panel slider + tombol Simpan/Muat di kiri (di bawah overlay FPS); scene: komponen baru tersambung, kamera orbit dibidik 1,0 m dari jarak 4,0 m supaya karakter tinggi tidak terpotong.
6. PlayMode test Tests/PlayMode/UmaRecipeTests.cs: ubah DNA + baju, simpan, kacaukan, muat, bandingkan (toleransi 0,01 karena DNA disimpan 1 byte).
- Hasil: SMCity.Tests.PlayMode 2/2 lulus (UmaRecipeTests + UmaWardrobeTests). Lewat UI: slider ke 0,8/0,8/0,7/0,8 → Simpan → reset 0,5 → Muat → DNA dan slider kembali 0,8/0,8/0,7/0,8. Console 0 error (2 warning Metal "memoryless"). Screenshot: docs/screenshots/p08-sebelum-slider.png, p08-sesudah-slider.png, p08-setelah-muat.png.
- Catatan: rentang slider dibatasi 0,2–0,8 (di 1,0 kepala keluar bingkai dan kulit tembus baju); di Berat 0,8 masih ada sedikit kulit tembus di pinggang celana pendek — perlu diatasi saat menyusun baju final (hide/occlusion). Unity harus fokus atau runInBackground dinyalakan sementara saat screenshot lewat MCP, kalau tidak frame berhenti. Test runner mengubah m_EnterPlayModeOptions di EditorSettings; dikembalikan, tidak di-commit. Fps Editor bukan angka HP.

### prompt #9 — 2026-12-10
1. Baca P-09 + Cek berhasil (tabel dari HP asli).
2. UMA_GLIB_Mobile: atlas 1024, skala 1 (Editor juga), skala otomatis untuk RAM < 3072 MB / GPU < 512 MB.
3. Test_UMA masuk Build Settings; menu KotaKecilku/Build Android Dev (Test_UMA) → Builds/KotaKecilku-uma-dev.apk (Test_UMA scene pertama).
4. Scripts/Test/UmaPerfProbe.cs: log [UmaPerf] fps/1% low, draw call/batch/SetPass/segitiga, memori (ProfilerRecorder), waktu BuildCharacter (baju dan DNA, 3 putaran), tulang/vertex/atlas. Diuji di Editor: jalan, tanpa error.
5. docs/anggaran-performa.md: cara ukur + tabel (kolom HP kosong) + ukuran build.
- Hasil sementara: build APK sukses (449,9 MB, naik dari 42,9 MB karena isi UMA); build lama (±2,4 jam) karena Unity tidak fokus saat build lewat MCP. HP belum terdeteksi → BUTUH BANTUAN.
6. adb install KotaKecilku-uma-dev.apk ke SM-N950F, jalankan 75 dtk, baca log [UmaPerf] (disimpan di docs/perf/p09-umaperf-hp-20261210.txt), dumpsys meminfo, screencap docs/screenshots/p09-hp-test-uma.png.
- Hasil HP: fps 30,0 (terkunci, targetFrameRate belum diatur), 1% low 28–29,5; draw call 30, SetPass 22, segitiga ±123 rb; karakter pertama 12,5 dtk; BuildCharacter baju rata 107 ms (maks 294), DNA rata 72 ms; memori Unity 2 010 MB (tekstur 1 619 MB), PSS Android 1 583 MB; 267 tulang, 12 material, atlas 1024. Rekomendasi di docs/anggaran-performa.md (pangkas isi UMA, targetFrameRate 60, kurangi material/tulang, slider DNA bangun saat dilepas). Ruang simpan HP 97% penuh.
