# Setup log — hemat token + auto-run (SM City)

Tanggal: 2026-12-09. Sumber instruksi: prompt-hemat-token-otomatis.md (bagian 0–9).

## Status per bagian
- [0] OK — Claude Code 2.1.335 (wrapper ~/.local/bin/claude → binary Claude Desktop). Flag yang ada: -p, --model, --permission-mode (acceptEdits/auto/bypassPermissions/manual/dontAsk/plan), --permission-prompts none, --allowedTools, --mcp-config, --strict-mcp-config, --max-budget-usd, --no-session-persistence, --output-format. TIDAK ADA --max-turns. Alias model `opusplan` ada di binary.
- [1] OK — snapshot awal di bawah; hanya 1 Unity MCP; Blender MCP tidak terpasang.

## Snapshot awal (bagian 1)
Sumber: `claude -p "/context"` → docs/runs/context-before.txt (lengkap).
- Konteks awal sesi: **45.2k token** (system tools 20.3k, MCP tools aktif 1.2k, MCP server instructions 4k, memory files 1.9k, skills 10k, messages 4.8k). Tool MCP deferred: 105.1k (tidak dimuat sampai dicari).
- CLAUDE.md proyek: 45 baris, ~1.7k token. Global: ~/.claude/CLAUDE.md (14 token) + RTK.md (151 token).
- MCP aktif (`claude mcp list`): 8 server, semua Connected
  - UnityMCP (http://127.0.0.1:8080/mcp, scope local proyek) — 49 tool. Package: com.coplaydev.unity-mcp v10.3.0. **Hanya satu Unity MCP.**
  - claude.ai: Claude Docs (8), Gmail (31), Google Calendar (9), Google Drive (15), Freshservice
  - plugin context-mode (9 tool), plugin claude-mem mcp-search (21 tool)
- Blender MCP: tidak ada di `claude mcp list`, jadi tidak ada yang perlu dinonaktifkan. Kalau nanti dipasang: `claude mcp add ... -s local` di proyek, dan auto-run tetap hanya memuat UnityMCP (lihat scripts/mcp-autorun.json).
- `.claude/settings.json` proyek saat ini: **tidak ada** (folder .claude hanya berisi skills/ dari awesome-gamedev-agent-skills, 16 skill).
- Global ~/.claude/settings.json: hook iTerm2 cc-status di semua event + hook PreToolUse Bash `rtk hook claude`.
- [2] DILEWATI — tidak memasang fewer/claude-code-saver. Alasan: di Mac ini sudah aktif TIGA penghemat token global (RTK hook Bash, plugin context-mode 2.2.0, plugin claude-mem); aturan "jangan menumpuk". Dikonfirmasi pemilik 2026-12-09 ("Jangan pasang fewer"). Tidak ada yang di-clone ke ~/tools.
- [3] SEBAGIAN — Mac menolak sesi cloud menulis `.claude/settings.json`. Isi lengkap (model opusplan, allow spesifik, deny folder/file besar, larang git push/rm -rf/~/.ssh/~/.zshrc/keychain) ada di `scripts/claude-settings.proposed.json`. Pasang manual (lihat "Hal yang perlu dicek"). Sampai dipasang, run-prompts.sh otomatis memakainya lewat `--settings`. `opusplan` ada di versi ini.
- [4] OK — CLAUDE.md 45 → 47 baris (backup CLAUDE.md.bak-20261209). Teknologi/batas teknis dipindah ke skill baru: .claude/skills/{unity-scene-setup,character-pipeline,ar-setup,multiplayer,child-safety}/SKILL.md.
- [5] OK — aturan kerja (rencana ≤8 poin di run-log, compile+Console, bukti nyata, eskalasi model, Keputusan, PERTANYAAN, commit "prompt #N: <judul>") di CLAUDE.md. progress.md dapat bagian "## Keputusan" (backup progress.md.bak-20261209). docs/run-log.md dibuat dengan bagian PERTANYAAN / BUTUH BANTUAN / Riwayat.
- [6] OK — aturan hemat token di CLAUDE.md; docs/codebase-map.md dibuat (≤80 baris).
- [7] OK — scripts/run-prompts.sh (bash 3.2, lolos `bash -n` dan `zsh -n`). Lock scripts/.run.lock; berhenti bila ada PERTANYAAN/BUTUH BANTUAN terbuka; lewati "menunggu jawaban"; Opus untuk AR/pose/mediapipe/vosk/mic/multiplayer/nakama/photon/firebase/keamanan/child/privasi/parent/performa/fps (12 dari 53 prompt), sisanya Sonnet; ulang sekali dengan Opus; berhenti pada MAX_PROMPTS, usage/rate limit, error tak dikenal, Unity tidak terbuka, Unity MCP mati, atau prompt butuh HP tanpa `adb devices`. Flag: `--model --permission-mode dontAsk --output-format text --mcp-config scripts/mcp-autorun.json --strict-mcp-config` (+ `--settings`, `--max-budget-usd` opsional). TIDAK ADA `--max-turns` di versi ini → diganti batas waktu SESSION_TIMEOUT_MIN=90. Tambahan: `--dry-run`. .gitignore (backup .gitignore.bak-20261209): scripts/.run.lock, docs/runs/, *.bak-YYYYMMDD.
- [8] OK — GLOBAL: ~/Library/LaunchAgents/com.khanha.smcity.runprompts.plist (StartInterval 18000 = 5 jam, RunAtLoad false, WorkingDirectory proyek, log docs/runs/launchd.log, PATH: ~/.local/bin, /opt/homebrew/bin, Unity 6000.3.30f1). `adb` tidak ada di PATH; script mencari di SDK Unity. Sudah `launchctl load`.
- [9] OK (dry-run) — sesuai permintaan, prompt #5 TIDAK dijalankan (butuh HP). Uji `MAX_PROMPTS=1 ./scripts/run-prompts.sh --dry-run` → prompt #5, model opus (kata kunci fps), butuh HP: tidak tersambung → run sungguhan akan berhenti rapi.

## Laporan akhir (bagian 9)
Cek berhasil:
1. Prompt di sesi baru + tercentang: TIDAK diuji (sengaja; #5 butuh HP). Dry-run menampilkan prompt berikutnya #5 dan model opus.
2. docs/run-log.md (Riwayat) dan docs/runs/*.log terisi: OK (dryrun-*.log, context-*.txt).
3. Unity: Editor.log 0 `error CS`, tidak ada script C# yang diubah; UnityMCP ✔ Connected, endpoint 8080 merespons.
4. Konteks awal (dari `/context`):
   - Sebelum: 45.2k token (MCP deferred 105.1k, 7 server MCP, CLAUDE.md 1.7k).
   - Sesi auto-run (sonnet, hanya UnityMCP): **39.9k (−5.3k, −12%)**; MCP deferred 43k (−62k), MCP instructions 4k → 1.4k.
   - Sesi interaktif biasa: 45.9k (+0.7k) karena CLAUDE.md naik 1.7k → 2.5k token (aturan kerja wajib dari bagian 5–6). Penghematan interaktif nyata datang dari aturan baca (rg + rentang baris, codebase-map, tidak membaca folder besar), bukan dari ukuran awal.
5. `launchctl list | grep smcity` → `-  0  com.khanha.smcity.runprompts`: OK.

Terpasang: aturan di CLAUDE.md, 5 skill proyek, run-log/codebase-map/Keputusan, run-prompts.sh, mcp-autorun.json, settings usulan, launchd 5 jam. Tidak ada tool baru yang di-install.

Cara mematikan semuanya:
- Jadwal: `launchctl unload ~/Library/LaunchAgents/com.khanha.smcity.runprompts.plist` (hapus file plist untuk permanen).
- Run yang sedang jalan: `kill $(cat scripts/.run.lock)`.
- Kembalikan CLAUDE.md lama: `cp CLAUDE.md.bak-20261209 CLAUDE.md`.
- Penghemat token global (bukan dari setup ini): RTK = hapus hook `rtk hook claude` di ~/.claude/settings.json; plugin = `/plugin` → disable context-mode / claude-mem.

Hal yang perlu kamu cek:
- Pasang settings proyek (Mac menolak sesi cloud menulisnya): `cp scripts/claude-settings.proposed.json .claude/settings.json`.
- Prompt berikutnya #5 butuh HP: sambungkan HP (USB debugging) sebelum jadwal berikutnya; kalau tidak, run berhenti rapi tiap 5 jam.
- Unity harus terbuka saat jadwal jalan, dan Mac tidak tidur.
- macOS bisa memblokir /bin/bash dari launchd membaca ~/Documents (izin TCC). Kalau docs/runs/launchd.log kosong/"Operation not permitted", beri Full Disk Access ke /bin/bash atau pindahkan proyek ke luar ~/Documents.
- `--permission-mode dontAsk`: perintah di luar allow-list ditolak otomatis; kalau prompt butuh perintah lain (mis. npm, Unity batch), tambahkan ke settings.
- Tiga penghemat token global saling tumpang tindih; pertimbangkan menyisakan satu.
