#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash gen-audio-toolsbox.sh            # all 153 clips
#   bash gen-audio-toolsbox.sh 1 40       # a range, if a call runs long
#
# For each clip it prints:  key<TAB>path-of-the-wav
# If the wav is already inside the workspace, the path is a workspace path
# (then convert with: bash tools/encode-audio.sh <dir> --order, since files are
# produced in plan order). If it lands in the tools box, the script copies it to
# /tmp/audio/<key>.wav so you can `tools workspace put --path /tmp/audio/<key>.wav`
# (20 files per call).
set -u
START="${1:-1}"
END="${2:-9999}"
mkdir -p /tmp/audio
IQ='Egyptian colloquial Arabic. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.'
IP='Egyptian colloquial Arabic. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.'
IC='Egyptian colloquial Arabic. Gentle and kind, correcting a three-year-old without scolding. Encouraging, calm, warm.'
IG='Egyptian colloquial Arabic. Bright and welcoming, warm smile, inviting a three-year-old to come and learn with you.'
IW='Egyptian colloquial Arabic. Celebratory and proud, warm, congratulating a three-year-old on finishing a level.'

i=0
ok=0
fail=0
while IFS=$'\t' read -r key text; do
  [ -z "${key:-}" ] && continue
  i=$((i+1))
  [ "$i" -lt "$START" ] && continue
  [ "$i" -gt "$END" ] && break
  case "$key" in
    greet) ins="$IG" ;;
    praise_*|soundtest) ins="$IP" ;;
    corr_*) ins="$IC" ;;
    levelend_*) ins="$IW" ;;
    *) ins="$IQ" ;;
  esac
  out=$(tools speak --text "$text" --instructions "$ins" --json 2>&1)
  path=$(printf '%s' "$out" | jq -r '.audio.file_path // empty' 2>/dev/null)
  if [ -z "$path" ]; then
    echo "FAIL\t$key\t$(printf '%s' "$out" | head -c 200)" >&2
    fail=$((fail+1))
    continue
  fi
  if [ -f "$path" ]; then
    cp -f "$path" "/tmp/audio/$key.wav"
    echo "$key\t/tmp/audio/$key.wav"
  else
    echo "$key\t$path"
  fi
  ok=$((ok+1))
done <<'PLAN'
greet	يلا بينا نذاكر يا تميم
q_color_red	دوس على اللون أحمر
q_color_blue	دوس على اللون أزرق
q_color_yellow	دوس على اللون أصفر
q_color_green	دوس على اللون أخضر
q_color_orange	دوس على اللون برتقالي
q_color_purple	دوس على اللون بنفسجي
q_color_pink	دوس على اللون وردي
q_color_brown	دوس على اللون بني
q_color_black	دوس على اللون أسود
q_color_white	دوس على اللون أبيض
q_shape_circle	دوس على الدايرة
q_shape_square	دوس على المربع
q_shape_triangle	دوس على المثلث
q_shape_star	دوس على النجمة
q_shape_heart	دوس على القلب
q_shape_rect	دوس على المستطيل
q_asound_cat	مين اللي بيقول مياو
q_asound_dog	مين اللي بيقول هَو هَو
q_asound_duck	مين اللي بيقول بَط بَط
q_asound_cow	مين اللي بيقول مُو
q_asound_sheep	مين اللي بيقول مَاع
q_asound_mouse	مين اللي بيقول بيص بيص
q_asound_lion	مين اللي بيقول أررر
q_asound_elephant	مين اللي بيقول بارر
q_asound_rooster	مين اللي بيقول كوكوكو
q_asound_horse	مين اللي بيقول هيهيهي
q_asound_bird	مين اللي بيقول زقزقة
q_asound_frog	مين اللي بيقول كواك
q_asound_monkey	مين اللي بيقول أُو أُو
q_asound_bee	مين اللي بيقول زززز
q_aname_cat	فين القطة
q_aname_dog	فين الكلب
q_aname_duck	فين البطة
q_aname_cow	فين البقرة
q_aname_sheep	فين الخروف
q_aname_mouse	فين الفار
q_aname_lion	فين الأسد
q_aname_elephant	فين الفيل
q_aname_rooster	فين الديك
q_aname_horse	فين الحصان
q_aname_bird	فين العصفورة
q_aname_frog	فين الضفدع
q_aname_monkey	فين القرد
q_aname_bee	فين النحلة
q_same	دوس على الحاجة اللي زي دي
q_odd	مين اللي مش زي التانيين
q_related_01	إيه اللي بيروح مع السمكة
q_related_02	إيه اللي بيروح مع فرشاة السنان
q_related_03	إيه اللي بيروح مع القلم
q_related_04	إيه اللي بيروح مع المفتاح
q_related_05	إيه اللي بيروح مع الشمس
q_related_06	إيه اللي بيروح مع الكوباية
q_related_07	إيه اللي بيروح مع الجزمة
q_related_08	إيه اللي بيروح مع العصفورة
q_related_09	إيه اللي بيروح مع النحلة
q_related_10	إيه اللي بيروح مع السرير
q_related_11	إيه اللي بيروح مع القطر
q_related_12	إيه اللي بيروح مع الطبق
q_related_13	إيه اللي بيروح مع الصابون
q_related_14	إيه اللي بيروح مع الكتاب
q_hot	مين السخن
q_cold	مين البارد
q_opp_big	مين كبير
q_opp_small	مين صغير
q_opp_long	مين طويل
q_opp_short	مين قصير
q_opp_thick	مين تخين
q_opp_thin	مين رفيع
q_count_01	كام تفاحة
q_count_02	كام موزة
q_count_03	كام فراولة
q_count_04	كام بالونة
q_count_05	كام نجمة
q_count_06	كام سمكة
q_count_07	كام وردة
q_count_08	كام عربية
q_count_09	كام بيضة
q_count_10	كام دب
q_num_1	دوس على رقم واحد
q_num_2	دوس على رقم اتنين
q_num_3	دوس على رقم تلاتة
q_num_4	دوس على رقم أربعة
q_num_5	دوس على رقم خمسة
q_num_6	دوس على رقم ستة
q_num_7	دوس على رقم سبعة
q_num_8	دوس على رقم تمانية
q_num_9	دوس على رقم تسعة
q_num_10	دوس على رقم عشرة
q_arletter_01	فين حرف ألف
q_arletter_02	فين حرف باء
q_arletter_03	فين حرف تاء
q_arletter_04	فين حرف ثاء
q_arletter_05	فين حرف جيم
q_arletter_06	فين حرف حاء
q_arletter_07	فين حرف خاء
q_arletter_08	فين حرف دال
q_arletter_09	فين حرف ذال
q_arletter_10	فين حرف راء
q_arletter_11	فين حرف زاي
q_arletter_12	فين حرف سين
q_arletter_13	فين حرف شين
q_arletter_14	فين حرف صاد
q_arletter_15	فين حرف ضاد
q_arletter_16	فين حرف طاء
q_arletter_17	فين حرف ظاء
q_arletter_18	فين حرف عين
q_arletter_19	فين حرف غين
q_arletter_20	فين حرف فاء
q_arletter_21	فين حرف قاف
q_arletter_22	فين حرف كاف
q_arletter_23	فين حرف لام
q_arletter_24	فين حرف ميم
q_arletter_25	فين حرف نون
q_arletter_26	فين حرف هاء
q_arletter_27	فين حرف واو
q_arletter_28	فين حرف ياء
q_enletter_a	فين حرف إيه
q_enletter_b	فين حرف بي
q_enletter_c	فين حرف سي
q_enletter_d	فين حرف دي
q_enletter_e	فين حرف إي
q_enletter_f	فين حرف إف
q_enletter_g	فين حرف جي
q_enletter_h	فين حرف إتش
q_enletter_i	فين حرف آي
q_enletter_j	فين حرف جيه
q_firstletter_01	إيه أول حرف في كلمة تفاحة
q_firstletter_02	إيه أول حرف في كلمة بطة
q_firstletter_03	إيه أول حرف في كلمة شمس
q_firstletter_04	إيه أول حرف في كلمة قمر
q_firstletter_05	إيه أول حرف في كلمة موزة
q_firstletter_06	إيه أول حرف في كلمة كتاب
q_firstletter_07	إيه أول حرف في كلمة جمل
q_firstletter_08	إيه أول حرف في كلمة سمكة
q_firstletter_09	إيه أول حرف في كلمة حصان
q_firstletter_10	إيه أول حرف في كلمة ديك
q_firstletter_11	إيه أول حرف في كلمة عصفورة
q_firstletter_12	إيه أول حرف في كلمة نحلة
q_more	مين فيهم أكتر
q_less	مين فيهم أقل
praise_1	شاطر يا تميم
praise_2	برافو عليك يا تميم
praise_3	عاش يا تميم
praise_4	تحية كبيرة يا تميم
praise_5	إنت بطل يا تميم
corr_1	ركز يا تميم، الإجابة دي مش صح
corr_2	استنى يا تميم، جرب تاني
corr_3	قربت يا تميم، جرب كمان مرة
levelend_1	شاطر يا تميم! خلصت المستوى الأول
levelend_2	شاطر يا تميم! خلصت المستوى التاني
levelend_3	شاطر يا تميم! خلصت المستوى التالت
soundtest	الصوت شغال يا تميم
PLAN
echo "done: $ok ok, $fail failed" >&2
