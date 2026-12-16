#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash gen-audio-toolsbox.sh            # all 377 clips
#   bash gen-audio-toolsbox.sh 1 40       # a range, if a call runs long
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
greet	يلا بينا نذاكر يا تميم	greet
q_color_red	دوس على اللون أحمر	q
q_color_blue	دوس على اللون أزرق	q
q_color_yellow	دوس على اللون أصفر	q
q_color_green	دوس على اللون أخضر	q
q_color_orange	دوس على اللون برتقالي	q
q_color_purple	دوس على اللون بنفسجي	q
q_color_pink	دوس على اللون وردي	q
q_color_brown	دوس على اللون بني	q
q_color_black	دوس على اللون أسود	q
q_color_white	دوس على اللون أبيض	q
q_shape_circle	دوس على الدايرة	q
q_shape_square	دوس على المربع	q
q_shape_triangle	دوس على المثلث	q
q_shape_star	دوس على النجمة	q
q_shape_heart	دوس على القلب	q
q_shape_rect	دوس على المستطيل	q
q_asound_cat	مين اللي بيقول مياو	q
q_asound_dog	مين اللي بيقول هَو هَو	q
q_asound_duck	مين اللي بيقول بَط بَط	q
q_asound_cow	مين اللي بيقول مُو	q
q_asound_sheep	مين اللي بيقول مَاع	q
q_asound_mouse	مين اللي بيقول بيص بيص	q
q_asound_lion	مين اللي بيقول أررر	q
q_asound_elephant	مين اللي بيقول بارر	q
q_asound_rooster	مين اللي بيقول كوكوكو	q
q_asound_horse	مين اللي بيقول هيهيهي	q
q_asound_bird	مين اللي بيقول زقزقة	q
q_asound_frog	مين اللي بيقول كواك	q
q_asound_monkey	مين اللي بيقول أُو أُو	q
q_asound_bee	مين اللي بيقول زززز	q
q_aname_cat	فين القطة	q
q_aname_dog	فين الكلب	q
q_aname_duck	فين البطة	q
q_aname_cow	فين البقرة	q
q_aname_sheep	فين الخروف	q
q_aname_mouse	فين الفار	q
q_aname_lion	فين الأسد	q
q_aname_elephant	فين الفيل	q
q_aname_rooster	فين الديك	q
q_aname_horse	فين الحصان	q
q_aname_bird	فين العصفورة	q
q_aname_frog	فين الضفدع	q
q_aname_monkey	فين القرد	q
q_aname_bee	فين النحلة	q
q_same	دوس على الحاجة اللي زي دي	q
q_odd	مين اللي مش زي التانيين	q
q_related_01	إيه اللي بيروح مع السمكة	q
q_related_02	إيه اللي بيروح مع فرشاة السنان	q
q_related_03	إيه اللي بيروح مع القلم	q
q_related_04	إيه اللي بيروح مع المفتاح	q
q_related_05	إيه اللي بيروح مع الشمس	q
q_related_06	إيه اللي بيروح مع الكوباية	q
q_related_07	إيه اللي بيروح مع الجزمة	q
q_related_08	إيه اللي بيروح مع العصفورة	q
q_related_09	إيه اللي بيروح مع النحلة	q
q_related_10	إيه اللي بيروح مع السرير	q
q_related_11	إيه اللي بيروح مع القطر	q
q_related_12	إيه اللي بيروح مع الطبق	q
q_related_13	إيه اللي بيروح مع الصابون	q
q_related_14	إيه اللي بيروح مع الكتاب	q
q_hot	مين السخن	q
q_cold	مين البارد	q
q_opp_big	مين كبير	q
q_opp_small	مين صغير	q
q_opp_long	مين طويل	q
q_opp_short	مين قصير	q
q_opp_thick	مين تخين	q
q_opp_thin	مين رفيع	q
q_count_01	كام تفاحة	q
q_count_02	كام موزة	q
q_count_03	كام فراولة	q
q_count_04	كام بالونة	q
q_count_05	كام نجمة	q
q_count_06	كام سمكة	q
q_count_07	كام وردة	q
q_count_08	كام عربية	q
q_count_09	كام بيضة	q
q_count_10	كام دب	q
q_num_1	دوس على رقم واحد	q
q_num_2	دوس على رقم اتنين	q
q_num_3	دوس على رقم تلاتة	q
q_num_4	دوس على رقم أربعة	q
q_num_5	دوس على رقم خمسة	q
q_num_6	دوس على رقم ستة	q
q_num_7	دوس على رقم سبعة	q
q_num_8	دوس على رقم تمانية	q
q_num_9	دوس على رقم تسعة	q
q_num_10	دوس على رقم عشرة	q
q_arletter_01	فين حرف ألف	q
q_arletter_02	فين حرف باء	q
q_arletter_03	فين حرف تاء	q
q_arletter_04	فين حرف ثاء	q
q_arletter_05	فين حرف جيم	q
q_arletter_06	فين حرف حاء	q
q_arletter_07	فين حرف خاء	q
q_arletter_08	فين حرف دال	q
q_arletter_09	فين حرف ذال	q
q_arletter_10	فين حرف راء	q
q_arletter_11	فين حرف زاي	q
q_arletter_12	فين حرف سين	q
q_arletter_13	فين حرف شين	q
q_arletter_14	فين حرف صاد	q
q_arletter_15	فين حرف ضاد	q
q_arletter_16	فين حرف طاء	q
q_arletter_17	فين حرف ظاء	q
q_arletter_18	فين حرف عين	q
q_arletter_19	فين حرف غين	q
q_arletter_20	فين حرف فاء	q
q_arletter_21	فين حرف قاف	q
q_arletter_22	فين حرف كاف	q
q_arletter_23	فين حرف لام	q
q_arletter_24	فين حرف ميم	q
q_arletter_25	فين حرف نون	q
q_arletter_26	فين حرف هاء	q
q_arletter_27	فين حرف واو	q
q_arletter_28	فين حرف ياء	q
q_enletter_a	فين حرف إيه	q
q_enletter_b	فين حرف بي	q
q_enletter_c	فين حرف سي	q
q_enletter_d	فين حرف دي	q
q_enletter_e	فين حرف إي	q
q_enletter_f	فين حرف إف	q
q_enletter_g	فين حرف جي	q
q_enletter_h	فين حرف إتش	q
q_enletter_i	فين حرف آي	q
q_enletter_j	فين حرف جيه	q
q_firstletter_01	إيه أول حرف في كلمة تفاحة	q
q_firstletter_02	إيه أول حرف في كلمة بطة	q
q_firstletter_03	إيه أول حرف في كلمة شمس	q
q_firstletter_04	إيه أول حرف في كلمة قمر	q
q_firstletter_05	إيه أول حرف في كلمة موزة	q
q_firstletter_06	إيه أول حرف في كلمة كتاب	q
q_firstletter_07	إيه أول حرف في كلمة جمل	q
q_firstletter_08	إيه أول حرف في كلمة سمكة	q
q_firstletter_09	إيه أول حرف في كلمة حصان	q
q_firstletter_10	إيه أول حرف في كلمة ديك	q
q_firstletter_11	إيه أول حرف في كلمة عصفورة	q
q_firstletter_12	إيه أول حرف في كلمة نحلة	q
q_more	مين فيهم أكتر	q
q_less	مين فيهم أقل	q
praise_1	شاطر يا تميم	praise
praise_2	برافو عليك يا تميم	praise
praise_3	عاش يا تميم	praise
praise_4	تحية كبيرة يا تميم	praise
praise_5	إنت بطل يا تميم	praise
corr_1	ركز يا تميم، الإجابة دي مش صح	corr
corr_2	استنى يا تميم، جرب تاني	corr
corr_3	قربت يا تميم، جرب كمان مرة	corr
levelend_1	شاطر يا تميم! خلصت المستوى الأول	win
levelend_2	شاطر يا تميم! خلصت المستوى التاني	win
levelend_3	شاطر يا تميم! خلصت المستوى التالت	win
soundtest	الصوت شغال يا تميم	praise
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
