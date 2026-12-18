#!/usr/bin/env bash
# Turns the generated WAV clips into the small MP3 pack the app plays.
# Run in the workspace box, from the repo root:
#   bash tools/encode-audio.sh /downloads/audio-wav          # files named <key>.wav
#   bash tools/encode-audio.sh /downloads/audio-wav --order  # random names, plan order by mtime
# Writes assets/audio/<key>.mp3 and assets/audio/index.json
set -euo pipefail

DIR="${1:-/downloads/audio-wav}"
MODE="${2:-names}"
OUT="assets/audio"
PLAN="tools/audio-plan.tsv"

# --en: الباقة الإنجليزية في مجلد لوحده، وخطتها هي tools/audio-plan-en.tsv
if [ "$MODE" = "--en" ]; then
  OUT="assets/audio/en"
  PLAN="tools/audio-plan-en.tsv"
  MODE="names"
fi
mkdir -p "$OUT"

# في الخطة الإنجليزية بنستبعد المفاتيح اللي مكتوب لها skip (بتفضل بمقطعها العربي)
mapfile -t KEYS < <(awk -F'\t' '$3 != "skip" { print $1 }' "$PLAN" | sed '/^$/d')
echo "plan: $PLAN · entries: ${#KEYS[@]} · out: $OUT"

if [ "$MODE" = "--order" ]; then
  # map by time order: the Nth wav produced is the Nth plan entry
  mapfile -t WAVS < <(ls -tr --time-style=+%s -l "$DIR"/*.wav 2>/dev/null | awk '{print $NF}')
  echo "wav files: ${#WAVS[@]}"
  if [ "${#WAVS[@]}" -ne "${#KEYS[@]}" ]; then
    echo "REFUSING: wav count (${#WAVS[@]}) != plan entries (${#KEYS[@]})" >&2
    exit 2
  fi
  i=0
  for k in "${KEYS[@]}"; do
    src="${WAVS[$i]}"; i=$((i+1))
    ffmpeg -nostdin -hide_banner -loglevel error -y -i "$src" \
      -af "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB" \
      -ac 1 -ar 44100 -b:a 32k "$OUT/$k.mp3"
  done
else
  for k in "${KEYS[@]}"; do
    src="$DIR/$k.wav"
    if [ ! -f "$src" ]; then echo "MISSING $k" >&2; continue; fi
    ffmpeg -nostdin -hide_banner -loglevel error -y -i "$src" \
      -af "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB" \
      -ac 1 -ar 44100 -b:a 32k "$OUT/$k.mp3"
  done
fi

python3 - "$OUT" <<'PY'
import json, os, sys, glob
out = sys.argv[1]
files = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(out, "*.mp3")))
size = sum(os.path.getsize(p) for p in glob.glob(os.path.join(out, "*.mp3")))
json.dump(files, open(os.path.join(out, "index.json"), "w"))
print(f"clips: {len(files)}  total: {size/1024:.0f} KB")
PY
du -sh assets/audio
