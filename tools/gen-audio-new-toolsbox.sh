#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash gen-audio-new-toolsbox.sh            # all 106 new clips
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
en_color_red	Touch the red one	en
en_color_blue	Touch the blue one	en
en_color_yellow	Touch the yellow one	en
en_color_green	Touch the green one	en
en_color_orange	Touch the orange one	en
en_color_purple	Touch the purple one	en
en_color_pink	Touch the pink one	en
en_color_black	Touch the black one	en
en_animal_cat	Where is the cat?	en
en_animal_dog	Where is the dog?	en
en_animal_duck	Where is the duck?	en
en_animal_cow	Where is the cow?	en
en_animal_sheep	Where is the sheep?	en
en_animal_mouse	Where is the mouse?	en
en_animal_lion	Where is the lion?	en
en_animal_elephant	Where is the elephant?	en
en_animal_rooster	Where is the rooster?	en
en_animal_horse	Where is the horse?	en
en_animal_bird	Where is the bird?	en
en_animal_frog	Where is the frog?	en
en_animal_monkey	Where is the monkey?	en
en_animal_bee	Where is the bee?	en
en_object_cup	Where is the cup?	en
en_object_spoon	Where is the spoon?	en
en_object_book	Where is the book?	en
en_object_shoe	Where is the shoe?	en
en_object_ball	Where is the ball?	en
en_object_chair	Where is the chair?	en
en_object_apple	Where is the apple?	en
en_object_car	Where is the car?	en
en_number_1	Touch number one	en
en_number_2	Touch number two	en
en_number_3	Touch number three	en
en_number_4	Touch number four	en
en_number_5	Touch number five	en
en_number_6	Touch number six	en
en_number_7	Touch number seven	en
en_number_8	Touch number eight	en
en_number_9	Touch number nine	en
en_number_10	Touch number ten	en
en_count_01	How many apples?	en
en_count_02	How many bananas?	en
en_count_03	How many strawberries?	en
en_count_04	How many balloons?	en
en_count_05	How many stars?	en
en_count_06	How many fish?	en
en_count_07	How many flowers?	en
en_count_08	How many cars?	en
en_count_09	How many eggs?	en
en_count_10	How many teddy bears?	en
q_face_happy	مين مبسوط؟	q
q_face_sad	مين زعلان؟	q
q_face_angry	مين غضبان؟	q
q_face_scared	مين خايف؟	q
q_face_sleepy	مين نعسان؟	q
q_face_hungry	مين جعان؟	q
q_yn_01	ده تفاحة؟	q
q_yn_02	ده موزة؟	q
q_yn_03	ده قطة؟	q
q_yn_04	ده كلب؟	q
q_yn_05	ده عربية؟	q
q_yn_06	ده وردة؟	q
q_yn_07	ده نجمة؟	q
q_yn_08	ده بالونة؟	q
q_yn_09	ده بطة؟	q
q_yn_10	ده دب؟	q
q_yn_11	ده عنب؟	q
q_yn_12	ده شمس؟	q
q_use_cup	إيه اللي بنشرب بيه؟	q
q_use_spoon	إيه اللي بناكل بيه؟	q
q_use_pencil	إيه اللي بنكتب بيه؟	q
q_use_shoe	إيه اللي بنلبسها في رجلينا؟	q
q_use_hat	إيه اللي بنحطه على دماغنا؟	q
q_use_bag	إيه اللي بنحط فيها الكتب؟	q
q_use_brush	إيه اللي بنغسل بيها سناننا؟	q
q_use_bed	إيه اللي بننام عليه؟	q
q_cat_fruit	دوس على حاجة من فواكه	q
q_cat_animal	دوس على حاجة من حيوانات	q
q_cat_vehicle	دوس على حاجة من مواصلات	q
q_cat_clothes	دوس على حاجة من هدوم	q
q_cat_school	دوس على حاجة من أدوات مدرسة	q
q_boygirl	إنت ولد ولا بنت؟	q
q_age	عندك كام سنة؟	q
q_athome	مين معاك في البيت؟	q
q_say_name	اسمك إيه؟ قول معايا: أنا تميم	q
q_say_age	عندك كام سنة؟ قول معايا: عندي تلات سنين	q
q_say_please	لو عايز حاجة تقول إيه؟ قول معايا: لو سمحت	q
q_prep_above	فين الكورة اللي فوق؟	q
q_prep_under	فين الكورة اللي تحت؟	q
q_prep_inside	فين الكورة اللي جوه؟	q
q_prep_next	فين الكورة اللي جنب؟	q
story_balloon_1	القطة شافت بالونة حمرا	story
story_balloon_2	البالونة طارت في السما	story
story_balloon_3	القطة جريت ورا البالونة	story
story_balloon_q	البالونة كانت لونها إيه؟	q
story_bird_1	تميم كان بيلعب في الحديقة	story
story_bird_2	شاف عصفورة صغيرة على الأرض	story
story_bird_3	العصفورة طارت على الشجرة	story
story_bird_q	العصفورة طارت فين؟	q
story_food_1	ماما عملت أكل سخن	story
story_food_2	تميم أكل وشبع	story
story_food_3	غسل إيده وبقى نضيف	story
story_food_q	تميم عمل إيه بعد الأكل؟	q
levelend_4	شاطر يا تميم! خلصت المستوى الرابع	win
levelend_5	شاطر يا تميم! خلصت المستوى الخامس	win
levelend_6	شاطر يا تميم! خلصت المستوى السادس	win
PLAN
echo "done: $ok ok, $fail failed" >&2
