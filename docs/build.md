# Build dan pasang ke HP (prompt #5)

## Prasyarat: UMA 3 (tidak ada di git)

`Assets/UMA/` (UMA 3.1.7, 939 MB) di-.gitignore. Setelah clone baru, sebelum membuka scene Test_UMA atau build:
1. Buka proyek di Unity 6000.3.30f1. Error referensi skrip di Test_UMA wajar sampai UMA terimpor.
2. Window → Package Management → My Assets → **UMA 3** (UMA Steering Group, gratis) → Download → Import → Import.
3. Pastikan versinya 3.1.7 (lihat `Assets/UMA/CHANGELOG.md`); versi lain bisa mengubah nama recipe/ras.
4. UMA → Global Library → Rebuild From Project.
5. Kalau impor menghapus preload `InputSystem_Actions` (Player Settings → Other → Preloaded Assets), kembalikan, lalu `git status` harus bersih di ProjectSettings.

## Build APK dev
- Di Unity: menu **KotaKecilku → Build Android Dev**.
- Hasil: `Builds/KotaKecilku-dev.apk` (Development Build, Autoconnect Profiler). Folder `Builds/` tidak masuk git.
- Batchmode (Editor harus ditutup dulu):

```bash
/Applications/Unity/Hub/Editor/6000.3.30f1/Unity.app/Contents/MacOS/Unity -batchmode -quit -projectPath ~/Documents/Khans/NiaZoi -executeMethod KotaKecilku.EditorTools.BuildAndroid.BuildDev -logFile Builds/build.log
```

## Siapkan HP (sekali saja)
1. Pengaturan → Tentang ponsel → ketuk **Nomor build** 7x sampai mode pengembang aktif.
2. Pengaturan → Opsi pengembang → nyalakan **USB debugging**.
3. Sambungkan kabel USB, pilih mode "Transfer file", lalu izinkan sidik jari komputer di HP ("Selalu izinkan").

## Debian
Pasang adb:

```bash
sudo apt update && sudo apt install -y adb
```

Cek HP terdeteksi (harus berstatus `device`, bukan `unauthorized`):

```bash
adb devices -l
```

Kalau muncul `no permissions`, tambahkan aturan udev lalu cabut-pasang kabel:

```bash
sudo apt install -y android-sdk-platform-tools-common && sudo udevadm control --reload-rules && adb kill-server && adb start-server
```

Pasang (atau timpa) APK:

```bash
adb install -r Builds/KotaKecilku-dev.apk
```

Jalankan aplikasi:

```bash
adb shell monkey -p com.khanha.smcity -c android.intent.category.LAUNCHER 1
```

Logcat hanya tag Unity (bersihkan dulu):

```bash
adb logcat -c && adb logcat -s Unity:V
```

Logcat Unity + crash native:

```bash
adb logcat -s Unity:V CRASH:E DEBUG:E AndroidRuntime:E
```

Info HP untuk docs/perangkat.md (model, Android, RAM, SoC):

```bash
adb shell getprop ro.product.model && adb shell getprop ro.build.version.release && adb shell getprop ro.soc.model && adb shell grep MemTotal /proc/meminfo
```

Copot aplikasi:

```bash
adb uninstall com.khanha.smcity
```

## macOS (laptop saat ini)
adb sudah ada di SDK Unity/Android Studio tapi belum di PATH. Pakai path lengkap:

```bash
~/Library/Android/sdk/platform-tools/adb devices -l
```

Perintah lain sama seperti bagian Debian, ganti `adb` dengan path di atas.

## Profiler
APK dev menyambung otomatis ke Profiler Unity. Lewat USB: Window → Analysis → Profiler → pilih target `AndroidPlayer (ADB@127.0.0.1)`.
