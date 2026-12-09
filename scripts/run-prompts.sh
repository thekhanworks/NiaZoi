#!/bin/bash
# Auto-run prompt SM City: satu sesi Claude baru per prompt dari docs/prompts.md.
# Kompatibel bash 3.2 (macOS). Pemakaian:
#   ./scripts/run-prompts.sh                 # maks 3 prompt
#   MAX_PROMPTS=1 ./scripts/run-prompts.sh   # maks 1 prompt
#   ./scripts/run-prompts.sh --dry-run       # hanya tampilkan prompt berikutnya + model (DRY_RUN=1 juga bisa)
# Variabel opsional: MAX_PROMPTS (3), SESSION_TIMEOUT_MIN (90), MAX_BUDGET_USD (kosong = tanpa batas),
#   REQUIRE_UNITY (1), SONNET_MODEL (sonnet), OPUS_MODEL (opus).

set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:${PATH:-}"

MAX_PROMPTS="${MAX_PROMPTS:-3}"
SESSION_TIMEOUT_MIN="${SESSION_TIMEOUT_MIN:-90}"
MAX_BUDGET_USD="${MAX_BUDGET_USD:-}"
REQUIRE_UNITY="${REQUIRE_UNITY:-1}"
SONNET_MODEL="${SONNET_MODEL:-sonnet}"
OPUS_MODEL="${OPUS_MODEL:-opus}"
DRY_RUN="${DRY_RUN:-0}"
for a in "$@"; do
  case "$a" in
    --dry-run|-n) DRY_RUN=1 ;;
    -h|--help) sed -n '2,9p' "$0"; exit 0 ;;
    *) echo "Argumen tidak dikenal: $a" >&2; exit 2 ;;
  esac
done

PROGRESS="docs/progress.md"
PROMPTS="docs/prompts.md"
RUNLOG="docs/run-log.md"
RUNS="docs/runs"
LOCK="scripts/.run.lock"
MCP_CONFIG="scripts/mcp-autorun.json"
PROPOSED_SETTINGS="scripts/claude-settings.proposed.json"
UNITY_MCP_URL="http://127.0.0.1:8080/mcp"

mkdir -p "$RUNS"
RUN_TS="$(date +%Y%m%d-%H%M%S)"
RUN_START="$(date +%s)"
SUMMARY=""        # baris ringkasan per prompt
STOP_REASON=""
DONE_COUNT=0

log() { echo "[$(date +%H:%M:%S)] $*"; }
add_summary() { SUMMARY="${SUMMARY}- $*
"; }
fmt_dur() { local s=$1; echo "$((s / 60))m $((s % 60))s"; }

# ---------- 1. lock ----------
acquire_lock() {
  if [ -f "$LOCK" ]; then
    local old; old="$(cat "$LOCK" 2>/dev/null)"
    if [ -n "$old" ] && kill -0 "$old" 2>/dev/null; then
      log "Sudah ada run lain (pid $old). Keluar."
      exit 0
    fi
    log "Lock basi (pid ${old:-?}) dihapus."
    rm -f "$LOCK"
  fi
  if ! ( set -C; echo $$ > "$LOCK" ) 2>/dev/null; then
    log "Gagal mengambil lock. Keluar."
    exit 0
  fi
  LOCK_HELD=1
}
LOCK_HELD=0
cleanup() { [ "$LOCK_HELD" = 1 ] && rm -f "$LOCK"; }
trap cleanup EXIT
trap 'STOP_REASON="dihentikan (sinyal)"; write_summary; exit 130' INT TERM

# ---------- ringkasan ke run-log ----------
write_summary() {
  local total=$(( $(date +%s) - RUN_START ))
  local tag=""; [ "$DRY_RUN" = 1 ] && tag=" (dry-run)"
  {
    echo ""
    echo "### auto-run ${RUN_TS}${tag}"
    if [ -n "$SUMMARY" ]; then printf "%s" "$SUMMARY"; else echo "- tidak ada prompt yang dijalankan"; fi
    echo "- Total durasi: $(fmt_dur $total). Alasan berhenti: ${STOP_REASON:-selesai}"
  } >> "$RUNLOG"
  log "Ringkasan ditulis ke $RUNLOG. Alasan berhenti: ${STOP_REASON:-selesai}"
}

# ---------- 2. baca status ----------
# Jumlah item "- [ ]" di bagian PERTANYAAN / BUTUH BANTUAN run-log.
open_questions() {
  [ -f "$RUNLOG" ] || { echo 0; return; }
  awk '
    /^## /{ sec = ($0 ~ /^## (PERTANYAAN|BUTUH BANTUAN)/) ? 1 : 0; next }
    sec && /^[[:space:]]*- \[ \]/ { n++ }
    END { print n + 0 }' "$RUNLOG"
}

# Baris progress pertama "- [ ] #N ..." yang tidak "menunggu jawaban". Output: "N|judul"
next_prompt() {
  grep -E '^- \[ \] #[0-9]+ ' "$PROGRESS" | grep -vi 'menunggu jawaban' | head -1 |
    sed -E 's/^- \[ \] #([0-9]+) (\[P-[0-9]+\] )?(.*)$/\1|\3/'
}

is_checked() { grep -qE "^- \[x\] #$1 " "$PROGRESS"; }
is_waiting() { grep -E "^- \[ \] #$1 " "$PROGRESS" | grep -qi 'menunggu jawaban'; }

# Teks blok "### Prompt #N" di prompts.md (sampai heading berikutnya).
prompt_block() {
  awk -v n="$1" '
    $0 ~ "^### Prompt #" n " " { on = 1; print; next }
    on && /^##/ { exit }
    on { print }' "$PROMPTS"
}

# ---------- 3. pilih model ----------
# Kata kunci Opus (kata utuh, tanpa beda besar/kecil). "AR" dicek terpisah (huruf besar).
HEAVY_WORDS="pose mediapipe vosk mic multiplayer nakama photon firebase keamanan child privasi parent performa fps"
has_word() { # $1 = teks, $2 = kata (tanpa beda huruf besar/kecil), cocok sebagai kata utuh
  printf "%s" "$1" | grep -qiE "(^|[^[:alnum:]])$2([^[:alnum:]]|$)"
}
choose_model() {
  local text="$1" w
  # "AR" harus huruf besar supaya tidak cocok dengan "ARM64"/"area".
  if printf "%s" "$text" | grep -qE '(^|[^[:alnum:]])AR([^[:alnum:]]|$)'; then echo "$OPUS_MODEL"; return; fi
  for w in $HEAVY_WORDS; do
    if has_word "$text" "$w"; then echo "$OPUS_MODEL"; return; fi
  done
  echo "$SONNET_MODEL"
}
model_reason() {
  local text="$1" w
  if printf "%s" "$text" | grep -qE '(^|[^[:alnum:]])AR([^[:alnum:]]|$)'; then echo "kata kunci AR"; return; fi
  for w in $HEAVY_WORDS; do
    if has_word "$text" "$w"; then echo "kata kunci '$w'"; return; fi
  done
  echo "tanpa kata kunci berat"
}

# ---------- cek lingkungan ----------
unity_running() {
  ps -axo command= | grep -F "Unity.app/Contents/MacOS/Unity" | grep -F -- "-projectPath $ROOT" |
    grep -viF -- "-batchMode" | grep -q .
}
unity_mcp_up() {
  local code; code="$(curl -s -m 3 -o /dev/null -w '%{http_code}' "$UNITY_MCP_URL" 2>/dev/null)"
  [ -n "$code" ] && [ "$code" != "000" ]
}
find_adb() {
  if command -v adb >/dev/null 2>&1; then command -v adb; return; fi
  local c
  for c in "${ANDROID_HOME:-/nonexistent}/platform-tools/adb" \
           /Applications/Unity/Hub/Editor/*/PlaybackEngines/AndroidPlayer/SDK/platform-tools/adb \
           "$HOME/Library/Android/sdk/platform-tools/adb"; do
    [ -x "$c" ] && { echo "$c"; return; }
  done
}
# Prompt butuh HP asli? ("adb", "logcat", "di/ke HP", "HP asli/anak/murah/target")
needs_device() {
  printf "%s" "$1" | grep -qE '(^|[^[:alnum:]])(adb|logcat)([^[:alnum:]]|$)|(di|ke) HP|HP (asli|anak|murah|target)'
}
device_connected() {
  local adb; adb="$(find_adb)"
  [ -n "$adb" ] && "$adb" devices 2>/dev/null | awk 'NR>1 && $2=="device"{f=1} END{exit !f}'
}

# ---------- 4. jalankan satu sesi ----------
# $1 = N, $2 = model, $3 = percobaan ke-. Set LAST_LOG, LAST_EXIT.
run_session() {
  local n="$1" model="$2" attempt="$3"
  LAST_LOG="$RUNS/prompt-$n-$(date +%Y%m%d-%H%M%S).log"
  local -a args
  args=(-p "Jalankan prompt #$n. Ikuti CLAUDE.md." --model "$model"
        --permission-mode dontAsk --output-format text
        --mcp-config "$MCP_CONFIG" --strict-mcp-config)
  # Pakai setting usulan kalau .claude/settings.json proyek belum dipasang.
  if [ ! -f .claude/settings.json ] && [ -f "$PROPOSED_SETTINGS" ]; then
    args=("${args[@]}" --settings "$PROPOSED_SETTINGS")
  fi
  [ -n "$MAX_BUDGET_USD" ] && args=("${args[@]}" --max-budget-usd "$MAX_BUDGET_USD")

  {
    echo "# prompt #$n · model $model · percobaan $attempt · mulai $(date '+%Y-%m-%d %H:%M:%S')"
    echo "# claude ${args[*]}"
  } > "$LAST_LOG"
  log "Prompt #$n percobaan $attempt dengan model $model → $LAST_LOG"

  claude "${args[@]}" < /dev/null >> "$LAST_LOG" 2>&1 &
  local pid=$!
  ( sleep $((SESSION_TIMEOUT_MIN * 60)); kill "$pid" 2>/dev/null && echo "# TIMEOUT ${SESSION_TIMEOUT_MIN} menit" >> "$LAST_LOG" ) &
  local wd=$!
  wait "$pid"; LAST_EXIT=$?
  kill "$wd" 2>/dev/null; wait "$wd" 2>/dev/null
  echo "# selesai $(date '+%Y-%m-%d %H:%M:%S') · exit $LAST_EXIT" >> "$LAST_LOG"
}

hit_usage_limit() {
  grep -qiE 'usage limit|rate.?limit|limit reached|hit your limit|reached your limit|quota exceeded|overloaded_error|too many requests|out of (extra )?usage' "$1"
}

# ---------- utama ----------
acquire_lock

dry_run_report() {
  echo "# dry-run $(date '+%Y-%m-%d %H:%M:%S')"
  local q; q="$(open_questions)"
  echo "Pertanyaan/bantuan terbuka di run-log: $q$( [ "$q" -gt 0 ] && echo ' → run sungguhan akan BERHENTI')"
  if [ -z "$DR_N" ]; then
    echo "Tidak ada prompt berikutnya (semua tercentang atau menunggu jawaban)."
    return
  fi
  echo "Prompt berikutnya: #$DR_N — $DR_TITLE"
  echo "Model: $DR_MODEL ($(model_reason "$DR_TEXT"))"
  if needs_device "$DR_BLOCK"; then
    if device_connected; then echo "Butuh HP: ya, HP tersambung"; else echo "Butuh HP: ya, TIDAK ada HP tersambung → run sungguhan akan BERHENTI"; fi
  else echo "Butuh HP: tidak"; fi
  if unity_running; then echo "Unity Editor proyek ini: berjalan"; else echo "Unity Editor proyek ini: TIDAK berjalan"; fi
  if unity_mcp_up; then echo "Unity MCP ($UNITY_MCP_URL): merespons"; else echo "Unity MCP ($UNITY_MCP_URL): TIDAK merespons"; fi
  echo "Perintah yang akan dijalankan: claude -p \"Jalankan prompt #$DR_N. Ikuti CLAUDE.md.\" --model $DR_MODEL --permission-mode dontAsk --output-format text --mcp-config $MCP_CONFIG --strict-mcp-config$( [ ! -f .claude/settings.json ] && echo " --settings $PROPOSED_SETTINGS")"
}

if [ "$DRY_RUN" = 1 ]; then
  DRY_LOG="$RUNS/dryrun-$RUN_TS.log"
  DR_N=""; DR_TITLE=""; DR_BLOCK=""; DR_TEXT=""; DR_MODEL=""
  np="$(next_prompt)"
  if [ -n "$np" ]; then
    DR_N="${np%%|*}"; DR_TITLE="${np#*|}"
    DR_BLOCK="$(prompt_block "$DR_N")"
    DR_TEXT="$DR_TITLE
$DR_BLOCK"
    DR_MODEL="$(choose_model "$DR_TEXT")"
    add_summary "dry-run: prompt #$DR_N ($DR_TITLE) · model $DR_MODEL · tidak dijalankan · log $DRY_LOG"
    STOP_REASON="dry-run (tidak ada sesi yang dijalankan)"
  else
    STOP_REASON="dry-run: tidak ada prompt berikutnya"
  fi
  dry_run_report > "$DRY_LOG"
  cat "$DRY_LOG"
  write_summary
  exit 0
fi

while :; do
  if [ "$DONE_COUNT" -ge "$MAX_PROMPTS" ]; then STOP_REASON="mencapai MAX_PROMPTS=$MAX_PROMPTS"; break; fi
  if [ "$(open_questions)" -gt 0 ]; then STOP_REASON="ada PERTANYAAN/BUTUH BANTUAN yang belum dijawab di $RUNLOG"; break; fi

  np="$(next_prompt)"
  if [ -z "$np" ]; then STOP_REASON="tidak ada prompt berikutnya"; break; fi
  n="${np%%|*}"; title="${np#*|}"
  block="$(prompt_block "$n")"
  if [ -z "$block" ]; then STOP_REASON="Prompt #$n tidak ditemukan di $PROMPTS"; break; fi

  if [ "$REQUIRE_UNITY" = 1 ]; then
    if ! unity_running; then STOP_REASON="Unity Editor tidak berjalan dengan proyek ini (buka Unity dulu; script tidak membukanya)"; break; fi
    if ! unity_mcp_up; then STOP_REASON="Unity MCP tidak merespons di $UNITY_MCP_URL"; break; fi
  fi
  if needs_device "$block" && ! device_connected; then
    STOP_REASON="prompt #$n butuh HP tersambung (adb), tidak ada perangkat"; break
  fi

  model="$(choose_model "$title
$block")"
  t0="$(date +%s)"; result="gagal"; attempt=1; stop_now=0
  while [ "$attempt" -le 2 ]; do
    run_session "$n" "$model" "$attempt"
    if is_checked "$n"; then result="berhasil"; break; fi
    if hit_usage_limit "$LAST_LOG"; then STOP_REASON="batas pemakaian/rate limit terdeteksi (lihat $LAST_LOG)"; stop_now=1; break; fi
    if is_waiting "$n" || [ "$(open_questions)" -gt 0 ]; then result="menunggu jawaban"; break; fi
    if [ "$LAST_EXIT" -ne 0 ]; then STOP_REASON="error tidak dikenal (exit $LAST_EXIT, lihat $LAST_LOG)"; stop_now=1; break; fi
    attempt=$((attempt + 1))
    model="$OPUS_MODEL"   # ulang sekali, selalu dengan Opus
  done
  dur=$(( $(date +%s) - t0 ))
  add_summary "prompt #$n ($title) · model terakhir $model · $result · percobaan $((attempt > 2 ? 2 : attempt)) · $(fmt_dur $dur) · log $LAST_LOG"
  DONE_COUNT=$((DONE_COUNT + 1))

  [ "$stop_now" = 1 ] && break
  if [ "$result" = "menunggu jawaban" ]; then STOP_REASON="prompt #$n menunggu jawaban (lihat PERTANYAAN di $RUNLOG)"; break; fi
  if [ "$result" != "berhasil" ]; then
    # Tulis ke BUTUH BANTUAN supaya run berikutnya tidak lanjut.
    awk -v item="- [ ] prompt #$n: gagal 2x di auto-run $RUN_TS (log terakhir $LAST_LOG). Cek log, perbaiki, lalu centang item ini." '
      { print } /^## BUTUH BANTUAN/ && !done { print ""; print item; done = 1 }' "$RUNLOG" > "$RUNLOG.tmp" && mv "$RUNLOG.tmp" "$RUNLOG"
    STOP_REASON="prompt #$n gagal 2x"
    break
  fi
done

write_summary
