#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call `tools speak`).
# The English voice pack for the Tamim app: one clip per key, same keys as the Arabic pack.
#
#   bash gen-audio-en-toolsbox.sh            # all 486 clips
#   bash gen-audio-en-toolsbox.sh 1 40       # a range, if a call runs long
#
# For each clip it prints:  key<TAB>path-of-the-wav
# Then in the workspace box:  bash tools/encode-audio.sh <dir> --en
set -u
START="${1:-1}"
END="${2:-9999}"
mkdir -p /tmp/audio-en
IE='Speak in clear simple English. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.'
IP='Speak in clear simple English. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.'
IC='Speak in clear simple English. Gentle and kind, correcting a three-year-old without scolding. Encouraging, calm, warm.'
IG='Speak in clear simple English. Bright and welcoming, warm smile, inviting a three-year-old to come and learn with you.'
IW='Speak in clear simple English. Celebratory and proud, warm, congratulating a three-year-old on finishing a level.'
IS='Speak in clear simple English, telling a story to a three-year-old: warm, gentle, animated, slow.'

i=0
ok=0
fail=0
while IFS=$'\t' read -r key text style; do
  [ -z "${key:-}" ] && continue
  i=$((i+1))
  [ "$i" -lt "$START" ] && continue
  [ "$i" -gt "$END" ] && break
  case "$style" in
    skip) echo "SKIP	$key" >&2; continue ;;
    praise) ins="$IP" ;;
    corr) ins="$IC" ;;
    greet) ins="$IG" ;;
    win) ins="$IW" ;;
    story) ins="$IS" ;;
    *) ins="$IE" ;;
  esac
  out=$(tools speak --text "$text" --instructions "$ins" --json 2>&1)
  path=$(printf '%s' "$out" | jq -r '.audio.file_path // empty' 2>/dev/null)
  if [ -z "$path" ]; then
    echo "FAIL	$key	$(printf '%s' "$out" | head -c 200)" >&2
    fail=$((fail+1))
    continue
  fi
  cp -f "$path" "/tmp/audio-en/$key.wav" 2>/dev/null || true
  echo "$key	$path"
  ok=$((ok+1))
done <<'PLAN'
greet	Let's learn together, Tamim	greet
q_color_red	Touch the red color	q
q_color_blue	Touch the blue color	q
q_color_yellow	Touch the yellow color	q
q_color_green	Touch the green color	q
q_color_orange	Touch the orange color	q
q_color_purple	Touch the purple color	q
q_color_pink	Touch the pink color	q
q_color_brown	Touch the brown color	q
q_color_black	Touch the black color	q
q_color_white	Touch the white color	q
q_shape_circle	Touch the circle	q
q_shape_square	Touch the square	q
q_shape_triangle	Touch the triangle	q
q_shape_star	Touch the star	q
q_shape_heart	Touch the heart	q
q_shape_rect	Touch the rectangle	q
q_asound_cat	Who says "meow"?	q
q_asound_dog	Who says "woof woof"?	q
q_asound_duck	Who says "quack quack"?	q
q_asound_cow	Who says "moo"?	q
q_asound_sheep	Who says "baa"?	q
q_asound_mouse	Who says "squeak squeak"?	q
q_asound_lion	Who says "roar"?	q
q_asound_elephant	Who says "trumpet"?	q
q_asound_rooster	Who says "cock-a-doodle-doo"?	q
q_asound_horse	Who says "neigh"?	q
q_asound_bird	Who says "tweet tweet"?	q
q_asound_frog	Who says "ribbit"?	q
q_asound_monkey	Who says "ooh ooh"?	q
q_asound_bee	Who says "buzz"?	q
q_aname_cat	Where is the cat?	q
q_aname_dog	Where is the dog?	q
q_aname_duck	Where is the duck?	q
q_aname_cow	Where is the cow?	q
q_aname_sheep	Where is the sheep?	q
q_aname_mouse	Where is the mouse?	q
q_aname_lion	Where is the lion?	q
q_aname_elephant	Where is the elephant?	q
q_aname_rooster	Where is the rooster?	q
q_aname_horse	Where is the horse?	q
q_aname_bird	Where is the bird?	q
q_aname_frog	Where is the frog?	q
q_aname_monkey	Where is the monkey?	q
q_aname_bee	Where is the bee?	q
q_same	Touch the one that looks the same	q
q_odd	Which one doesn't belong?	q
q_related_01	What goes with the fish?	q
q_related_02	What goes with the toothbrush?	q
q_related_03	What goes with the pen?	q
q_related_04	What goes with the key?	q
q_related_05	What goes with the sun?	q
q_related_06	What goes with the cup?	q
q_related_07	What goes with the shoe?	q
q_related_08	What goes with the bird?	q
q_related_09	What goes with the bee?	q
q_related_10	What goes with the bed?	q
q_related_11	What goes with the train?	q
q_related_12	What goes with the plate?	q
q_related_13	What goes with the soap?	q
q_related_14	What goes with the book?	q
q_hot	Which one is hot?	q
q_cold	Which one is cold?	q
q_opp_big	Which one is big?	q
q_opp_small	Which one is small?	q
q_opp_long	Which one is long?	q
q_opp_short	Which one is short?	q
q_opp_thick	Which one is thick?	q
q_opp_thin	Which one is thin?	q
q_count_01	How many apples?	q
q_count_02	How many bananas?	q
q_count_03	How many strawberries?	q
q_count_04	How many balloons?	q
q_count_05	How many stars?	q
q_count_06	How many fish?	q
q_count_07	How many flowers?	q
q_count_08	How many cars?	q
q_count_09	How many eggs?	q
q_count_10	How many teddy bears?	q
q_num_1	Touch number one	q
q_num_2	Touch number two	q
q_num_3	Touch number three	q
q_num_4	Touch number four	q
q_num_5	Touch number five	q
q_num_6	Touch number six	q
q_num_7	Touch number seven	q
q_num_8	Touch number eight	q
q_num_9	Touch number nine	q
q_num_10	Touch number ten	q
q_arletter_01	Where is the letter alef?	q
q_arletter_02	Where is the letter baa?	q
q_arletter_03	Where is the letter taa?	q
q_arletter_04	Where is the letter thaa?	q
q_arletter_05	Where is the letter jeem?	q
q_arletter_06	Where is the letter haa?	q
q_arletter_07	Where is the letter khaa?	q
q_arletter_08	Where is the letter dal?	q
q_arletter_09	Where is the letter dhal?	q
q_arletter_10	Where is the letter raa?	q
q_arletter_11	Where is the letter zay?	q
q_arletter_12	Where is the letter seen?	q
q_arletter_13	Where is the letter sheen?	q
q_arletter_14	Where is the letter sad?	q
q_arletter_15	Where is the letter dad?	q
q_arletter_16	Where is the letter tah?	q
q_arletter_17	Where is the letter zah?	q
q_arletter_18	Where is the letter ayn?	q
q_arletter_19	Where is the letter ghayn?	q
q_arletter_20	Where is the letter fa?	q
q_arletter_21	Where is the letter qaf?	q
q_arletter_22	Where is the letter kaf?	q
q_arletter_23	Where is the letter lam?	q
q_arletter_24	Where is the letter meem?	q
q_arletter_25	Where is the letter noon?	q
q_arletter_26	Where is the letter ha?	q
q_arletter_27	Where is the letter waw?	q
q_arletter_28	Where is the letter ya?	q
q_enletter_a	Where is the letter A?	q
q_enletter_b	Where is the letter B?	q
q_enletter_c	Where is the letter C?	q
q_enletter_d	Where is the letter D?	q
q_enletter_e	Where is the letter E?	q
q_enletter_f	Where is the letter F?	q
q_enletter_g	Where is the letter G?	q
q_enletter_h	Where is the letter H?	q
q_enletter_i	Where is the letter I?	q
q_enletter_j	Where is the letter J?	q
q_firstletter_01	What is the first letter of the word تفاحة?	q
q_firstletter_02	What is the first letter of the word بطة?	q
q_firstletter_03	What is the first letter of the word شمس?	q
q_firstletter_04	What is the first letter of the word قمر?	q
q_firstletter_05	What is the first letter of the word موزة?	q
q_firstletter_06	What is the first letter of the word كتاب?	q
q_firstletter_07	What is the first letter of the word جمل?	q
q_firstletter_08	What is the first letter of the word سمكة?	q
q_firstletter_09	What is the first letter of the word حصان?	q
q_firstletter_10	What is the first letter of the word ديك?	q
q_firstletter_11	What is the first letter of the word عصفورة?	q
q_firstletter_12	What is the first letter of the word نحلة?	q
q_more	Which one has more?	q
q_less	Which one has less?	q
praise_1	Well done, Tamim	praise
praise_2	Well done, Tamim	praise
praise_3	Nice one, Tamim	praise
praise_4	Big high five, Tamim	praise
praise_5	You're a star, Tamim	praise
corr_1	Look again, Tamim, that's not the right one	corr
corr_2	Wait a moment, Tamim, try again	corr
corr_3	So close, Tamim, have another go	corr
levelend_1	Well done, Tamim! You finished Level 1	win
levelend_2	Well done, Tamim! You finished Level 2	win
levelend_3	Well done, Tamim! You finished Level 3	win
soundtest	The sound is working, Tamim	q
en_color_red	Touch the red one	q
en_color_blue	Touch the blue one	q
en_color_yellow	Touch the yellow one	q
en_color_green	Touch the green one	q
en_color_orange	Touch the orange one	q
en_color_purple	Touch the purple one	q
en_color_pink	Touch the pink one	q
en_color_black	Touch the black one	q
en_animal_cat	Where is the cat?	q
en_animal_dog	Where is the dog?	q
en_animal_duck	Where is the duck?	q
en_animal_cow	Where is the cow?	q
en_animal_sheep	Where is the sheep?	q
en_animal_mouse	Where is the mouse?	q
en_animal_lion	Where is the lion?	q
en_animal_elephant	Where is the elephant?	q
en_animal_rooster	Where is the rooster?	q
en_animal_horse	Where is the horse?	q
en_animal_bird	Where is the bird?	q
en_animal_frog	Where is the frog?	q
en_animal_monkey	Where is the monkey?	q
en_animal_bee	Where is the bee?	q
en_object_cup	Where is the cup?	q
en_object_spoon	Where is the spoon?	q
en_object_book	Where is the book?	q
en_object_shoe	Where is the shoe?	q
en_object_ball	Where is the ball?	q
en_object_chair	Where is the chair?	q
en_object_apple	Where is the apple?	q
en_object_car	Where is the car?	q
en_number_1	Touch number one	q
en_number_2	Touch number two	q
en_number_3	Touch number three	q
en_number_4	Touch number four	q
en_number_5	Touch number five	q
en_number_6	Touch number six	q
en_number_7	Touch number seven	q
en_number_8	Touch number eight	q
en_number_9	Touch number nine	q
en_number_10	Touch number ten	q
en_count_01	How many apples?	q
en_count_02	How many bananas?	q
en_count_03	How many strawberries?	q
en_count_04	How many balloons?	q
en_count_05	How many stars?	q
en_count_06	How many fish?	q
en_count_07	How many flowers?	q
en_count_08	How many cars?	q
en_count_09	How many eggs?	q
en_count_10	How many teddy bears?	q
q_face_happy	Which one is happy?	q
q_face_sad	Which one is sad?	q
q_face_angry	Which one is angry?	q
q_face_scared	Which one is scared?	q
q_face_sleepy	Which one is sleepy?	q
q_face_hungry	Which one is hungry?	q
q_yn_01	Is this a apple?	q
q_yn_02	Is this a banana?	q
q_yn_03	Is this a cat?	q
q_yn_04	Is this a dog?	q
q_yn_05	Is this a car?	q
q_yn_06	Is this a flower?	q
q_yn_07	Is this a star?	q
q_yn_08	Is this a balloon?	q
q_yn_09	Is this a duck?	q
q_yn_10	Is this a teddy bear?	q
q_yn_11	Is this a grapes?	q
q_yn_12	Is this a sun?	q
q_use_cup	What do we use to drink?	q
q_use_spoon	What do we use to eat?	q
q_use_pencil	What do we use to write?	q
q_use_shoe	What do we use to put them on our feet?	q
q_use_hat	What do we use to put it on our head?	q
q_use_bag	What do we use to carry our books?	q
q_use_brush	What do we use to brush our teeth?	q
q_use_bed	What do we use to sleep on it?	q
q_cat_fruit	Touch one of the fruits	q
q_cat_animal	Touch one of the animals	q
q_cat_vehicle	Touch one of the vehicles	q
q_cat_clothes	Touch one of the clothes	q
q_cat_school	Touch one of the school things	q
q_boygirl	Are you a boy or a girl?	q
q_age	How old are you?	q
q_athome	Who lives with you at home?	q
q_say_name	What's your name? Say it with me: I'm Tamim	q
q_say_age	How old are you? Say it with me: I'm three	q
q_say_please	If you want something, what do you say? Say it with me: please	q
q_prep_above	Where is the ball that is on top?	q
q_prep_under	Where is the ball that is under?	q
q_prep_inside	Where is the ball that is inside?	q
q_prep_next	Where is the ball that is next to?	q
story_balloon_1	The cat saw a red balloon	story
story_balloon_2	The balloon flew up into the sky	story
story_balloon_3	The cat ran after the balloon	story
story_balloon_q	What colour was the balloon?	story
story_bird_1	Tamim was playing in the garden	story
story_bird_2	He saw a little bird on the ground	story
story_bird_3	The bird flew up into the tree	story
story_bird_q	Where did the bird fly?	story
story_food_1	Mum made some hot food	story
story_food_2	Tamim ate until he was full	story
story_food_3	He washed his hands and got clean	story
story_food_q	What did Tamim do after eating?	story
levelend_4	Well done, Tamim! You finished Level 4	win
levelend_5	Well done, Tamim! You finished Level 5	win
levelend_6	Well done, Tamim! You finished Level 6	win
match_same	Match each thing with the one that looks the same	q
match_shadow	Match each thing with its shadow	q
match_related	Match each thing with what goes with it	q
match_letter	Match each letter with the word that starts with it	q
match_count	Match each number with its group	q
match_done	Well done, Tamim! You finished all the matching	praise
name_w01	تفاحة	skip
name_w02	بطة	skip
name_w03	شمس	skip
name_w04	قمر	skip
name_w05	موزة	skip
name_w06	كتاب	skip
name_w07	جمل	skip
name_w08	سمكة	skip
name_w09	حصان	skip
name_w10	ديك	skip
name_w11	عصفورة	skip
name_w12	نحلة	skip
name_n1	one	q
name_n2	two	q
name_n3	three	q
name_n4	four	q
name_n5	five	q
name_n6	six	q
name_n7	seven	q
name_n8	eight	q
name_n9	nine	q
name_n10	ten	q
menu_meal_breakfast	Breakfast	q
menu_egg	boiled egg	q
menu_omelette	omelette	q
menu_pancake	pancakes	q
menu_white_cheese	white cheese	q
menu_triangle_cheese	triangle cheese	q
menu_toast	toast	q
menu_jam	jam	q
menu_yoghurt	yoghurt	q
menu_honey	honey	q
menu_meal_lunch	Lunch	q
menu_rice	rice	q
menu_molokhia	molokhia	q
menu_peas	peas	q
menu_pasta	pasta	q
menu_koshary	koshary	q
menu_potato	chips	q
menu_chicken	chicken	q
menu_soup	soup	q
menu_meal_dinner	Dinner	q
menu_cheese_sandwich	cheese sandwich	q
menu_milk	milk	q
menu_fruit	fruit	q
menu_biscuit	biscuit	q
menu_cornflakes	cornflakes	q
menu_banana	banana	q
menu_meal_sweets	Sweets	q
menu_cake	cake	q
menu_chocolate	chocolate	q
menu_icecream	ice cream	q
menu_mehalabeya	mehalabeya	q
menu_rice_pudding	rice pudding	q
daily_wudu_title	Wudu (washing before prayer)	story
daily_wudu_1	We say bismillah	story
daily_wudu_2	We wash our hands	story
daily_wudu_3	We rinse our mouth and nose	story
daily_wudu_4	We wash our face	story
daily_wudu_5	We wash our arms to the elbows	story
daily_wudu_6	We wipe our head and ears	story
daily_wudu_7	We wash our feet to the ankles	story
daily_salah_title	Prayer	story
daily_salah_1	We face the qibla	story
daily_salah_2	We say Allahu akbar	story
daily_salah_3	We read al-Fatiha	story
daily_salah_4	We bow and say subhana rabbiyal-azeem	story
daily_salah_5	We prostrate and say subhana rabbiyal-a'la	story
daily_salah_6	Then we finish the prayer	story
daily_bath_in_title	Going into the bathroom	story
daily_bath_in_1	We say the dua before we go in	story
daily_bath_in_2	We step in with the left foot	story
daily_bath_in_3	We sit and finish	story
daily_bath_out_title	Coming out of the bathroom	story
daily_bath_out_1	We step out with the right foot	story
daily_bath_out_2	We say ghufranak	story
daily_bath_out_3	We wash our hands	story
daily_clothes_off_title	We take our clothes off	story
daily_clothes_off_1	We take our shoes off first	story
daily_clothes_off_2	We take our socks off	story
daily_clothes_off_3	We take our t-shirt off	story
daily_clothes_off_4	We take our trousers off	story
daily_clothes_away_title	We put our clothes away	story
daily_clothes_away_1	Clean clothes go in the wardrobe	story
daily_clothes_away_2	Dirty clothes go in the laundry basket	story
daily_clothes_away_3	And we close the wardrobe	story
daily_tidy_mum_title	We tidy up with mum	story
daily_tidy_mum_1	We tidy the toys with mum	story
daily_tidy_mum_2	Every toy in its place	story
daily_tidy_mum_3	We thank mum	story
daily_tidy_dad_title	We tidy up with dad	story
daily_tidy_dad_1	We tidy the toys with dad	story
daily_tidy_dad_2	We put them in the box	story
daily_tidy_dad_3	We thank dad	story
daily_study_dad_title	We study with dad	story
daily_study_dad_1	We get the book	story
daily_study_dad_2	We sit with dad	story
daily_study_dad_3	We read and colour	story
daily_study_dad_4	We close the book and put it back	story
daily_toys_away_title	We tidy the toys	story
daily_toys_away_1	We finished playing	story
daily_toys_away_2	We tidy all the toys	story
daily_toys_away_3	We put them in the box	story
daily_toys_away_4	And the box goes back in its place	story
dua_before_food	بسم الله	skip
dua_after_food	الحمد لله	skip
dua_bath_in	اللهم إني أعوذ بك من الخبث والخبائث	skip
dua_bath_out	غفرانك	skip
dua_sleep	باسمك اللهم أموت وأحيا	skip
dua_wake	الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور	skip
dua_home_in	بسم الله ولجنا وبسم الله خرجنا وعلى الله ربنا توكلنا	skip
dua_home_out	بسم الله توكلت على الله ولا حول ولا قوة إلا بالله	skip
q_job_doctor	Where is the doctor?	q
q_job_firefighter	Where is the firefighter?	q
q_job_police	Where is the police officer?	q
q_job_teacher	Where is the teacher?	q
q_job_chef	Where is the cook?	q
q_job_pilot	Where is the pilot?	q
q_job_engineer	Where is the engineer?	q
q_job_farmer	Where is the farmer?	q
q_job_baker	Where is the baker?	q
q_job_astronaut	Where is the astronaut?	q
q_jobrole_doctor	Who helps us when we're ill?	q
q_jobrole_firefighter	Who puts out fires and rescues people?	q
q_jobrole_police	Who keeps us safe and directs the traffic?	q
q_jobrole_teacher	Who teaches us letters and numbers?	q
q_jobrole_chef	Who cooks tasty food?	q
q_jobrole_pilot	Who flies the plane in the sky?	q
q_jobrole_engineer	Who builds houses and bridges?	q
q_jobrole_farmer	Who grows fruit and vegetables?	q
q_jobrole_baker	Who makes fresh warm bread?	q
q_jobrole_astronaut	Who travels to the moon and stars?	q
job_info_doctor	The doctor helps us when we're ill	q
job_info_firefighter	The firefighter puts out fires and rescues people	q
job_info_police	The police officer keeps us safe and directs the traffic	q
job_info_teacher	The teacher teaches us letters and numbers	q
job_info_chef	The cook cooks tasty food	q
job_info_pilot	The pilot flies the plane in the sky	q
job_info_engineer	The engineer builds houses and bridges	q
job_info_farmer	The farmer grows fruit and vegetables	q
job_info_baker	The baker makes fresh warm bread	q
job_info_astronaut	The astronaut travels to the moon and stars	q
q_weather_sunny	Where is the sun?	q
q_weather_rainy	Where is the rain?	q
q_weather_snowy	Where is the snow?	q
q_weather_rainbow	Where is the rainbow?	q
q_body_hand	What do we use to hold things?	q
q_body_ear	What do we use to hear sounds?	q
q_body_foot	What do we use to walk and run?	q
q_body_face	What do we use to smile at mum and dad?	q
q_enletter_k	Where is the letter K?	q
q_enletter_l	Where is the letter L?	q
q_enletter_m	Where is the letter M?	q
q_enletter_n	Where is the letter N?	q
q_enletter_o	Where is the letter O?	q
q_enletter_p	Where is the letter P?	q
q_enletter_q	Where is the letter Q?	q
q_enletter_r	Where is the letter R?	q
q_enletter_s	Where is the letter S?	q
q_enletter_t	Where is the letter T?	q
q_enletter_u	Where is the letter U?	q
q_enletter_v	Where is the letter V?	q
q_enletter_w	Where is the letter W?	q
q_enletter_x	Where is the letter X?	q
q_enletter_y	Where is the letter Y?	q
q_enletter_z	Where is the letter Z?	q
daily_brush_teeth_title	We brush our teeth	story
daily_brush_teeth_1	We get the brush and toothpaste	story
daily_brush_teeth_2	We brush up and down, gently	story
daily_brush_teeth_3	We rinse and our teeth shine	story
daily_eat_manners_title	Table manners	story
daily_eat_manners_1	We wash our hands before eating	story
daily_eat_manners_2	We sit down and say bismillah	story
daily_eat_manners_3	We eat with our right hand and say alhamdulillah when we finish	story
daily_bedtime_title	Bedtime	story
daily_bedtime_1	We put our pyjamas on	story
daily_bedtime_2	We brush our teeth and hear a story	story
daily_bedtime_3	We say the bedtime dua and sleep calmly	story
daily_sharing_title	We share with our friends	story
daily_sharing_1	When we play with friends we share the toys	story
daily_sharing_2	If we want something we say please	story
daily_sharing_3	And when someone helps us we say thank you	story
check_wake	Well done, Tamim! We woke up and washed our face	win
check_teeth	Well done, Tamim! We brushed our teeth	win
check_breakfast	Nice one, Tamim! We ate a healthy breakfast	win
check_toys	Well done, Tamim! We tidied the toys into the box	win
check_study	Well done, Tamim! We studied with mum and dad	win
check_quran	Well done, Tamim! We listened to Quran and prayed	win
check_help	Lovely, Tamim! We helped mum at home	win
check_sleep	Good night, Tamim! We put pyjamas on and said the dua	win
know_senses_eye	The eye. We see with it.	q
know_senses_ear	The ear. We hear with it.	q
know_senses_nose	The nose. We smell with it.	q
know_senses_tongue	The tongue. We taste with it.	q
know_senses_hand	The hand. We touch with it.	q
know_senses_ask	Which sense tells you this?	q
feel_happy	happy	q
feel_sad	sad	q
feel_angry	angry	q
feel_scared	scared	q
feel_sleepy	sleepy	q
know_weather_sunny	the sun, The sun is out and it's warm	q
know_weather_rainy	the rain, It's raining	q
know_weather_snowy	the snow, It's very cold	q
know_weather_rainbow	the rainbow, Colours in the sky after the rain	q
know_weather_cold	It's cold, what do we wear?	q
know_weather_hot	It's hot, what do we wear?	q
know_season_summer	Summer. Sun, heat and the sea.	q
know_season_winter	Winter. Rain, cold and warm clothes.	q
know_season_spring	Spring. Flowers and green leaves.	q
know_season_autumn	Autumn. Leaves falling and bare trees.	q
know_me_name	My name is Tamim Momen Ellaban	q
know_me_name_en	My name is Tamim Momen Ellaban	q
know_me_age	I am three years old	q
know_me_age_en	I am three years old	q
know_me_baba	My father is Momen	q
know_me_baba_en	My father is Momen	q
know_me_mama	My mother is Nagham	q
know_me_mama_en	My mother is Nagham	q
know_me_home	I live in Sidi Bishr	q
know_me_home_en	I live in Sidi Bishr	q
PLAN
echo "done: $ok ok, $fail failed" >&2
