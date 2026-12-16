#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash gen-audio-new-toolsbox.sh            # all 90 new clips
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
menu_meal_breakfast	الفطار	q
menu_egg	بيضة مسلوقة	q
menu_omelette	أومليت	q
menu_pancake	بان كيك	q
menu_white_cheese	جبنة بيضا	q
menu_triangle_cheese	جبنة مثلثات	q
menu_toast	توست	q
menu_jam	مربى	q
menu_yoghurt	زبادي	q
menu_honey	عسل	q
menu_meal_lunch	الغدا	q
menu_rice	رز	q
menu_molokhia	ملوخية	q
menu_peas	بسلة	q
menu_pasta	مكرونة	q
menu_koshary	كشري	q
menu_potato	بطاطس	q
menu_chicken	فراخ	q
menu_soup	شوربة	q
menu_meal_dinner	العشا	q
menu_cheese_sandwich	ساندوتش جبنة	q
menu_milk	لبن	q
menu_fruit	فاكهة	q
menu_biscuit	بسكوت	q
menu_cornflakes	كورن فليكس	q
menu_banana	موزة	q
menu_meal_sweets	حلو	q
menu_cake	كيك	q
menu_chocolate	شوكولاتة	q
menu_icecream	آيس كريم	q
menu_mehalabeya	مهلبية	q
menu_rice_pudding	رز بلبن	q
daily_wudu_title	الوضوء	story
daily_wudu_1	بنقول بسم الله	story
daily_wudu_2	بنغسل إيدينا	story
daily_wudu_3	بنتمضمض ونشم مية	story
daily_wudu_4	بنغسل وشنا	story
daily_wudu_5	بنغسل إيدينا للكوع	story
daily_wudu_6	بنمسح راسنا وودانّا	story
daily_wudu_7	بنغسل رجلينا للكعب	story
daily_salah_title	الصلاة	story
daily_salah_1	بنستقبل القبلة	story
daily_salah_2	بنقول الله أكبر	story
daily_salah_3	بنقرا الفاتحة	story
daily_salah_4	بنركع ونقول سبحان ربي العظيم	story
daily_salah_5	بنسجد ونقول سبحان ربي الأعلى	story
daily_salah_6	وبعدين بنسلّم	story
daily_bath_in_title	دخول الحمام	story
daily_bath_in_1	بنقول الدعاء قبل ما ندخل	story
daily_bath_in_2	بندخل برجلنا الشمال	story
daily_bath_in_3	بنقعد ونخلص	story
daily_bath_out_title	الخروج من الحمام	story
daily_bath_out_1	بنخرج برجلنا اليمين	story
daily_bath_out_2	بنقول غفرانك	story
daily_bath_out_3	بنغسل إيدينا	story
daily_clothes_off_title	بنقلع هدومنا	story
daily_clothes_off_1	بنقلع الجزمة الأول	story
daily_clothes_off_2	بنقلع الشراب	story
daily_clothes_off_3	بنقلع التيشيرت	story
daily_clothes_off_4	بنقلع البنطلون	story
daily_clothes_away_title	بنرتب هدومنا	story
daily_clothes_away_1	الهدوم النضيفة في الدولاب	story
daily_clothes_away_2	والهدوم الوسخة في سلة الغسيل	story
daily_clothes_away_3	وبنقفل الدولاب	story
daily_tidy_mum_title	بنلم مع ماما	story
daily_tidy_mum_1	بنلم اللعب مع ماما	story
daily_tidy_mum_2	كل لعبة في مكانها	story
daily_tidy_mum_3	بنشكر ماما	story
daily_tidy_dad_title	بنلم مع بابا	story
daily_tidy_dad_1	بنلم اللعب مع بابا	story
daily_tidy_dad_2	بنحطها في الصندوق	story
daily_tidy_dad_3	بنشكر بابا	story
daily_study_dad_title	بنذاكر مع بابا	story
daily_study_dad_1	بنجيب الكتاب	story
daily_study_dad_2	بنقعد مع بابا	story
daily_study_dad_3	بنقرا ونلون	story
daily_study_dad_4	بنقفل الكتاب ونحطه مكانه	story
daily_toys_away_title	بنلم اللعب	story
daily_toys_away_1	خلصنا لعب	story
daily_toys_away_2	بنلم اللعب كلها	story
daily_toys_away_3	بنحطها في الصندوق	story
daily_toys_away_4	والصندوق في مكانه	story
dua_before_food	بسم الله	q
dua_after_food	الحمد لله	q
dua_bath_in	اللهم إني أعوذ بك من الخبث والخبائث	q
dua_bath_out	غفرانك	q
dua_sleep	باسمك اللهم أموت وأحيا	q
dua_wake	الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور	q
dua_home_in	بسم الله ولجنا وبسم الله خرجنا وعلى الله ربنا توكلنا	q
dua_home_out	بسم الله توكلت على الله ولا حول ولا قوة إلا بالله	q
PLAN
echo "done: $ok ok, $fail failed" >&2
