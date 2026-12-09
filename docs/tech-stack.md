# Tech stack — SM City

Sumber: Page "Desain Game: Kota Kecilku" (https://cursor.com/canvas/store-6ed701ff-01e2-4ba9-a6d2-bd2262ad9a07/ca561ae4-dabc-4bc1-93ed-ab0b45e232ea), diekspor 9 Des 2026.

## [TS-01] Tech stack Android

| Opsi engine | Kelebihan | Kekurangan untuk proyek ini |
| --- | --- | --- |
| Unreal Engine 5 | Engine inZOI; MetaHuman bawaan; alat grafik realistis terbaik | Di Android tanpa Lumen dan Nanite; MetaHuman dibatasi LOD 3 dan 75 tulang per draw call; plugin pose dan suara offline lebih sedikit; build berat. Royalti 5% setelah pendapatan kotor seumur hidup USD 1 juta. |
| Unity 6 URP | URP mendukung Android; plugin MediaPipe, Vosk, Whisper, AR Foundation matang; C# cocok untuk latar IT | Realisme di bawah UE5; butuh kerja shader dan pencahayaan. Gratis di Unity Personal di bawah USD 200.000 per tahun. |
| Unity 6 HDRP | Grafik paling realistis di Unity | Tidak mendukung Android, jadi tidak bisa dipakai |

> **Rekomendasi:** Unity 6 dengan URP. Untuk game realistis di PC, UE5 lebih unggul; tapi untuk HP kelas menengah dengan kamera, mic, AR, dan multiplayer, Unity lebih realistis bagi developer solo. Kesan realistis dikejar lewat karakter dan material, bukan lewat fitur grafik PC.

| Kebutuhan | Rekomendasi | Catatan jujur |
| --- | --- | --- |
| Pembuat karakter dan baju | UMA 3 (gratis, open source; penerus UMA 2 di Asset Store) di satu kerangka bersama | Menggabungkan mesh, tekstur, dan tulang supaya draw call sedikit; slider DNA; resep karakter disimpan sebagai string kecil, cocok untuk multiplayer. Untuk HP: kecilkan atlas tekstur dan kurangi tulang (bone baking via UMA Power Tools). |
| Karakter realistis siap pakai | MetaHuman diekspor ke Unity | Lisensi sejak 2025 membolehkan engine lain tanpa royalti di bawah USD 1 juta per tahun. Tapi rig wajahnya berat untuk HP dan butuh penyederhanaan; cocok untuk NPC tetap, bukan pembuat karakter. |
| Character Creator (Reallusion) | Untuk membuat NPC dan preset | Ekspor ke Unity dengan shader mobile. Pembuatan karakter di dalam game memakai konten Reallusion butuh Enterprise License. |
| Ready Player Me | Tidak bisa dipakai | Layanan publik ditutup 31 Januari 2026 setelah diakuisisi Netflix. |
| Avatar dari selfie | Avatar SDK atau Genies | Butuh foto wajah atau akun; tidak dipakai untuk profil anak. |
| Animasi | Mixamo + animasi beli | Mixamo bebas royalti untuk game komersial; file mentahnya tidak boleh dibagikan ulang. |
| AR | AR Foundation 6.x + Google ARCore XR Plugin | Unity 6000.5+ butuh minimal Android 8.0 (API 26) untuk ARCore. Jadikan AR Optional supaya HP tanpa ARCore tetap bisa main. |
| Pose dan wajah | MediaPipe Pose/Face Landmarker via MediaPipeUnityPlugin | Plugin komunitas, Android ARM64; kunci versi yang terbukti jalan. |
| Kata English | Vosk small en-us dengan kosakata terbatas | Model 40 MB, sekitar 300 MB RAM, offline. Akurasi suara anak harus diuji. |
| Suara bawaan Android | SpeechRecognizer on-device (API 31+) | Ketersediaan beda per HP dan bisa jatuh ke server; tidak untuk profil anak. |
| Whisper | whisper.unity, model tiny | 75 MiB; laporan transkripsi pendek di Android 7–10 detik. Cocok untuk penilaian tulisan atau ucapan panjang, bukan respons instan. |
| Haptics | Android VibrationEffect via plugin kecil | Getar Unity bawaan sangat dasar. |
| Audio spasial | Audio 3D Unity + spatializer | Paling terasa dengan headset. |
| Multiplayer | Nakama self-host atau Photon Fusion | Nakama open source dengan fitur teman dan grup; Photon Fusion gratis 100 CCU untuk satu game komersial. |
| Ukuran unduhan | Play Asset Delivery | Aset 3D membuat game besar; unduh area kota bertahap. |

- **Minimal (estimasi):** Android 8.0 (API 26), OpenGL ES 3.1+ atau Vulkan, ARM64, RAM 4 GB untuk setelan Rendah
- **Disarankan (estimasi):** HP kelas menengah 2023 ke atas, RAM 6–8 GB
- **AR:** Hanya HP di daftar ARCore resmi yang awalnya dijual dengan Play Store; cek daftar Google
- **Syarat Unity Player:** Android 8.0+, OpenGL ES 3.1+ atau Vulkan, RAM 1 GB+ (batas engine, bukan batas game ini)

## [TS-02] Alur kerja dengan Claude Code

Alur kerja: Claude Code di terminal Debian, tersambung ke Unity Editor dan Blender lewat MCP, dengan skill gamedev sebagai panduan. Agen menulis kode, mengatur scene, dan mengecek lewat screenshot; Khanha menyetujui rencana, melakukan langkah manual di Editor, dan menguji di HP.


## [TS-03] Toolchain

| Alat | Fungsi | Catatan |
| --- | --- | --- |
| awesome-gamedev-agent-skills | 79 skill game dev + router yang memilih 2–3 skill per tugas | Sudah dipakai Khanha. Pasang router + bundle Unity saja supaya daftar skill tidak terpotong. |
| MCP for Unity (CoplayDev) | Agen mengatur scene, aset, skrip, test, build di Unity Editor | Unity 2021.3–6.x, Python 3.10+ via uv. Ada skill blender-to-unity: GLB lewat glTFast untuk model ber-rig/PBR; FBX hanya memunculkan animasi dengan animation_type humanoid atau generic, dan sering perlu normalisasi skala. |
| Unity-MCP (IvanMurzak) | Alternatif MCP Unity dengan CLI dan screenshot | Diuji di Windows, macOS, dan Linux; Unity 2022.3+. Default koneksi Cloud; pilih Custom/stdio untuk lokal. Pakai salah satu MCP Unity saja, jangan dua sekaligus. |
| MCP for Blender (ahujasid) | Agen membuat dan mengedit model di Blender | Repo pindah dari blender-mcp ke mcp-for-blender; perintah lama uvx blender-mcp masih jalan. Mengirim data pemakaian anonim secara default; bisa dimatikan di addon. |
| character-factory-skills | Contoh pipeline karakter brief → Blender → Unity | Referensi alur kerja dan gate terukur, bukan untuk dipakai langsung: gayanya stilisasi miniatur, memakai Blender 4.5 + MCP for Unity + Tripo, dan bergantung pada toolchain privat. |

> **Realisme datang dari aset:** MCP dan skill mempercepat kerja, tetapi tampilan semi-realistis datang dari aset: UMA 3 untuk karakter dan baju, Mixamo untuk animasi, dan material PBR dari ambientCG serta Poly Haven. Agen tidak bisa menggantikan aset berkualitas.

- [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) — github.com
- [MCP for Unity (CoplayDev)](https://github.com/CoplayDev/unity-mcp) — github.com
- [Panduan install MCP for Unity](https://coplaydev.github.io/unity-mcp/getting-started/install) — coplaydev.github.io
- [Skill blender-to-unity](https://github.com/CoplayDev/unity-mcp/blob/main/.claude/skills/blender-to-unity/SKILL.md) — github.com
- [Unity-MCP (IvanMurzak)](https://github.com/IvanMurzak/Unity-MCP) — github.com
- [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) — github.com
- [character-factory-skills](https://github.com/luccacerfz/character-factory-skills) — github.com
- [Claude Code: MCP](https://code.claude.com/docs/en/mcp) — code.claude.com
- [Unity Hub di Linux](https://docs.unity.com/en-us/hub/install-hub-linux) — docs.unity.com
- [ambientCG](https://ambientcg.com/) — ambientcg.com
- [Poly Haven](https://polyhaven.com/) — polyhaven.com


## [TS-04] Setup di Debian

1. **Cek dukungan OS** — Unity Editor resmi hanya untuk Ubuntu 22.04/24.04 dengan GNOME, GPU Nvidia atau AMD. Di Debian biasanya jalan lewat repo apt Unity Hub, tapi tidak resmi; kalau bermasalah, coba AppImage atau Flatpak Hub.
2. **Pasang alat dasar** — git, git-lfs, adb, uv, Node.js 22.20+, Claude Code.
3. **Pasang Unity 6 LTS** — Lewat Unity Hub, dengan modul Android Build Support (OpenJDK, SDK, NDK). Buat proyek template Universal 3D bernama KotaKecilku.
4. **Pasang skill gamedev** — Router + bundle Unity di folder proyek.
5. **Sambungkan Unity MCP** — Pasang package MCP for Unity dari git URL, lalu Window > MCP for Unity > Configure untuk Claude Code, atau tambah manual dengan perintah stdio di bawah.
6. **Sambungkan Blender MCP** — Pasang addon dengan uvx mcp-for-blender install-addon; di Blender tekan N > tab MCP for Blender > Start MCP Server.
7. **Taruh CLAUDE.md di root proyek** — Salin template di bawah, commit bersama .mcp.json.
8. **Uji koneksi** — Jalankan claude, ketik /mcp; lalu minta: Buat kubus merah di origin dan ambil screenshot.

````
# 1. Alat dasar
sudo apt update && sudo apt install -y git git-lfs curl gpg adb
git lfs install

# 2. uv (dipakai MCP for Unity dan MCP for Blender)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 3. Node.js 22.20+ (untuk npx skills), misalnya lewat nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/master/install.sh | bash
nvm install 22

# 4. Claude Code (installer native)
curl -fsSL https://claude.ai/install.sh | bash
claude --version

# 5. Unity Hub dari repo apt Unity (resmi untuk Ubuntu, di Debian tidak resmi)
sudo install -d /etc/apt/keyrings
curl -fsSL https://hub.unity3d.com/linux/keys/public | sudo gpg --dearmor -o /etc/apt/keyrings/unityhub.gpg
sudo tee /etc/apt/sources.list.d/unityhub.sources > /dev/null << EOF
Types: deb
URIs: https://hub.unity3d.com/linux/repos/deb
Suites: stable
Components: main
Signed-By: /etc/apt/keyrings/unityhub.gpg
EOF
sudo apt update && sudo apt install -y unityhub
# Lalu di Hub: pasang Unity 6 LTS + Android Build Support (OpenJDK, SDK, NDK)

# 6. Skill gamedev (router + bundle Unity saja, supaya daftar skill tidak terpotong)
cd ~/proyek/KotaKecilku
claude plugin marketplace add gamedev-skills/awesome-gamedev-agent-skills
claude plugin install router@awesome-gamedev-agent-skills
claude plugin install unity@awesome-gamedev-agent-skills

# 7. MCP for Unity (CoplayDev): di Unity, Package Manager > Add from git URL:
#    https://github.com/CoplayDev/unity-mcp.git?path=/MCPForUnity#main
#    lalu Window > MCP for Unity > Configure. Atau manual (stdio, Linux):
claude mcp add --scope project unityMCP -- uvx --from mcpforunityserver mcp-for-unity --transport stdio

# 8. MCP for Blender
claude mcp add --scope project blender -- uvx mcp-for-blender
uvx mcp-for-blender install-addon

# 9. Cek di dalam sesi claude
claude
# lalu ketik: /mcp
````

Perintah dicek pada dokumentasi resmi masing-masing hari ini (9 Des 2026). Versi package bisa berubah; ikuti README terbaru kalau ada yang beda.


## [TS-05] Template CLAUDE.md


Isi template ada di `CLAUDE.md` di root repo.

Target 60 fps di Sedang lebih ambisius daripada perkiraan awal 30 fps; Fase 0 yang menentukan apakah realistis.
