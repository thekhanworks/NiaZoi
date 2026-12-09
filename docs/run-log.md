# Run log — SM City

Rencana per prompt, ringkasan auto-run, dan hal yang butuh manusia.
Auto-run (scripts/run-prompts.sh) berhenti selama ada item `- [ ]` di PERTANYAAN atau BUTUH BANTUAN.
Untuk menjawab: tulis jawaban di bawah item, lalu ubah `- [ ]` menjadi `- [x]`, dan hapus `(menunggu jawaban)` di progress.md bila prompt boleh dilanjutkan.

## PERTANYAAN

- [ ] prompt #5: Skrip build sudah ada dan lolos compile, tapi belum ada HP tersambung (`adb devices` kosong) dan APK belum dibangun. Langkah manual:
  1. Di HP anak: aktifkan Opsi pengembang (ketuk Nomor build 7x) dan USB debugging, sambungkan USB, pilih "Selalu izinkan".
  2. Cek: `~/Library/Android/sdk/platform-tools/adb devices -l` harus menampilkan status `device`.
  3. Di Unity: menu KotaKecilku → Build Android Dev (atau minta Claude menjalankannya). Hasil: Builds/KotaKecilku-dev.apk.
  4. Pasang: `~/Library/Android/sdk/platform-tools/adb install -r Builds/KotaKecilku-dev.apk`, buka app, biarkan 30 dtk.
  5. Balas di sini: model HP, RAM, dan angka fps/1% low/memori dari overlay (atau foto layar). Claude lalu menulis docs/perangkat.md dan mencentang #5.

## BUTUH BANTUAN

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
