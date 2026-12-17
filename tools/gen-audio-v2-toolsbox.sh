#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (same format as gen-audio-new-toolsbox.sh).
# Generates all 78 new v2 clips (Jobs, Weather, Body Parts, English K-Z,
# new Daily Stories, and Daily Checklist) with your warm Egyptian teacher voice.
#
#   bash tools/gen-audio-v2-toolsbox.sh
#   bash tools/gen-audio-v2-toolsbox.sh 1 40
#
set -u
START="${1:-1}"
END="${2:-9999}"
mkdir -p /tmp/audio
IQ='Egyptian colloquial Arabic. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.'
IS='Egyptian colloquial Arabic storytelling for a three-year-old: warm, gentle, animated, slow, with a smile in the voice.'
IP='Egyptian colloquial Arabic. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.'

i=0
ok=0
fail=0
while IFS=$'\t' read -r key text style; do
  [ -z "${key:-}" ] && continue
  i=$((i+1))
  [ "$i" -lt "$START" ] && continue
  [ "$i" -gt "$END" ] && break
  case "$style" in
    story) ins="$IS" ;;
    praise) ins="$IP" ;;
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
q_job_doctor	فين الدكتور؟	q
q_job_firefighter	فين رجل المطافي؟	q
q_job_police	فين ظابط الشرطة؟	q
q_job_teacher	فين المدرّس؟	q
q_job_chef	فين الطبّاخ؟	q
q_job_pilot	فين الطيّار؟	q
q_job_engineer	فين المهندس؟	q
q_job_farmer	فين الفلاح؟	q
q_job_baker	فين الخبّاز؟	q
q_job_astronaut	فين رائد الفضاء؟	q
q_jobrole_doctor	مين اللي بيعالجنا لما نتعب؟	q
q_jobrole_firefighter	مين اللي بيطفي النار وينقذ الناس؟	q
q_jobrole_police	مين اللي بيحمينا وينظم المرور؟	q
q_jobrole_teacher	مين اللي بيعلمنا الحروف والأرقام؟	q
q_jobrole_chef	مين اللي بيطبخ أكل لذيذ؟	q
q_jobrole_pilot	مين اللي بيسوق الطيارة في السما؟	q
q_jobrole_engineer	مين اللي بيبني البيوت والكباري؟	q
q_jobrole_farmer	مين اللي بيزرع الفواكه والخضار؟	q
q_jobrole_baker	مين اللي بيعمل العيش السخن؟	q
q_jobrole_astronaut	مين اللي بيطلع القمر والنجوم؟	q
job_info_doctor	الدكتور، بيعالجنا لما نتعب	story
job_info_firefighter	رجل المطافي، بيطفي النار وينقذ الناس	story
job_info_police	ظابط الشرطة، بيحمينا وينظم المرور	story
job_info_teacher	المدرّس، بيعلمنا الحروف والأرقام	story
job_info_chef	الطبّاخ، بيطبخ أكل لذيذ	story
job_info_pilot	الطيّار، بيسوق الطيارة في السما	story
job_info_engineer	المهندس، بيبني البيوت والكباري	story
job_info_farmer	الفلاح، بيزرع الفواكه والخضار	story
job_info_baker	الخبّاز، بيعمل العيش السخن	story
job_info_astronaut	رائد الفضاء، بيطلع القمر والنجوم	story
q_weather_sunny	فين الشمس؟	q
q_weather_rainy	فين المطر؟	q
q_weather_snowy	فين التلج؟	q
q_weather_rainbow	فين قوس قزح؟	q
q_body_hand	إيه اللي بنمسك بيها الحاجات؟	q
q_body_ear	إيه اللي بنسمع بيها الأصوات؟	q
q_body_foot	إيه اللي بنمشي ونجري بيها؟	q
q_body_face	إيه اللي بنضحك بيه لماما وبابا؟	q
q_enletter_k	فين حرف كيه؟	q
q_enletter_l	فين حرف إل؟	q
q_enletter_m	فين حرف إم؟	q
q_enletter_n	فين حرف إن؟	q
q_enletter_o	فين حرف أو؟	q
q_enletter_p	فين حرف بي؟	q
q_enletter_q	فين حرف كيو؟	q
q_enletter_r	فين حرف آر؟	q
q_enletter_s	فين حرف إس؟	q
q_enletter_t	فين حرف تي؟	q
q_enletter_u	فين حرف يو؟	q
q_enletter_v	فين حرف في؟	q
q_enletter_w	فين حرف دبليو؟	q
q_enletter_x	فين حرف إكس؟	q
q_enletter_y	فين حرف واي؟	q
q_enletter_z	فين حرف زيد؟	q
daily_brush_teeth_title	بنغسل سناننا	story
daily_brush_teeth_1	بنجيب الفرشاة والمعجون	story
daily_brush_teeth_2	بنغسل سناننا فوق وتحت بشويش	story
daily_brush_teeth_3	بنتمضمض بالمية وسناننا بتلمع	story
daily_eat_manners_title	آداب الأكل	story
daily_eat_manners_1	بنغسل إيدينا قبل الأكل	story
daily_eat_manners_2	بنقعد ونقول بسم الله	story
daily_eat_manners_3	بناكل بإيدنا اليمين ولما نخلص نقول الحمد لله	story
daily_bedtime_title	وقت النوم	story
daily_bedtime_1	بنلبس البيجاما الحلوة	story
daily_bedtime_2	بنغسل سناننا ونسمع حدوتة	story
daily_bedtime_3	بنقول دعاء النوم وننام هاديين	story
daily_sharing_title	بنشارك أصحابنا	story
daily_sharing_1	لما نلعب مع أصحابنا بنشارك اللعب	story
daily_sharing_2	لو عايز حاجة بقول لو سمحت	story
daily_sharing_3	ولما حد يساعدني بقول شكراً	story
check_wake	شاطر يا تميم! صحينا وغسلنا وشنا	praise
check_teeth	برافو يا تميم! غسلنا سناننا بالفرشاة	praise
check_breakfast	عاش يا تميم! فطرنا أكل صحي	praise
check_toys	شاطر يا تميم! لمّينا اللعب في الصندوق	praise
check_study	برافو يا تميم! ذاكرنا مع بابا وماما	praise
check_quran	ما شاء الله يا تميم! سمعنا قرآن وصلّينا	praise
check_help	أحلى تميم! ساعدنا ماما في البيت	praise
check_sleep	تصبح على خير يا تميم! لبسنا البيجاما وقلنا الدعاء	praise
PLAN
echo "done: ok=$ok fail=$fail" >&2
