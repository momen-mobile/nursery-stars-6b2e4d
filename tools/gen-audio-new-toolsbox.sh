#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash gen-audio-new-toolsbox.sh            # all 28 new clips
#   bash gen-audio-new-toolsbox.sh 1 40       # a range, if a call runs long
#
# For each clip it prints:  key<TAB>path-of-the-wav
set -u
START="${1:-1}"
END="${2:-9999}"
mkdir -p /tmp/audio
IQ='Egyptian colloquial Arabic. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.'
IE='Speak in clear simple English. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging.'
IS='Egyptian colloquial Arabic storytelling for a three-year-old: warm, gentle, animated, slow, with a smile in the voice.'
IP='Egyptian colloquial Arabic. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.'
IC='Egyptian colloquial Arabic. Gentle and kind, correcting a three-year-old without scolding. Encouraging, calm, warm.'
IG='Egyptian colloquial Arabic. Bright and welcoming, warm smile, inviting a three-year-old to come and learn with you.'
IW='Egyptian colloquial Arabic. Celebratory and proud, warm, congratulating a three-year-old on finishing a level.'

i=0
ok=0
fail=0
while IFS=$'	' read -r key text style; do
  [ -z "${key:-}" ] && continue
  i=$((i+1))
  [ "$i" -lt "$START" ] && continue
  [ "$i" -gt "$END" ] && break
  case "$style" in
    en) ins="$IE" ;;
    story) ins="$IS" ;;
    praise) ins="$IP" ;;
    corr) ins="$IC" ;;
    greet) ins="$IG" ;;
    win) ins="$IW" ;;
    *) ins="$IQ" ;;
  esac
  out=$(tools speak --text "$text" --instructions "$ins" --json 2>&1)
  path=$(printf '%s' "$out" | jq -r '.audio.file_path // empty' 2>/dev/null)
  if [ -z "$path" ]; then
    echo "FAIL	$key	$(printf '%s' "$out" | head -c 200)" >&2
    fail=$((fail+1))
    continue
  fi
  if [ -f "$path" ]; then
    cp -f "$path" "/tmp/audio/$key.wav"
    echo "$key	/tmp/audio/$key.wav"
  else
    echo "$key	$path"
  fi
  ok=$((ok+1))
done <<'PLAN'
match_same	وصّل كل حاجة باللي زيها	q
match_shadow	وصّل كل حاجة بظلها	q
match_related	وصّل كل حاجة باللي بتروح معاها	q
match_letter	وصّل كل حرف بالكلمة اللي بتبدأ بيه	q
match_count	وصّل كل رقم بالعدد بتاعه	q
match_done	شاطر يا تميم! خلصت التوصيل كله	praise
name_w01	تفاحة	q
name_w02	بطة	q
name_w03	شمس	q
name_w04	قمر	q
name_w05	موزة	q
name_w06	كتاب	q
name_w07	جمل	q
name_w08	سمكة	q
name_w09	حصان	q
name_w10	ديك	q
name_w11	عصفورة	q
name_w12	نحلة	q
name_n1	واحد	q
name_n2	اتنين	q
name_n3	تلاتة	q
name_n4	أربعة	q
name_n5	خمسة	q
name_n6	ستة	q
name_n7	سبعة	q
name_n8	تمانية	q
name_n9	تسعة	q
name_n10	عشرة	q
PLAN
echo "done: $ok ok, $fail failed" >&2
