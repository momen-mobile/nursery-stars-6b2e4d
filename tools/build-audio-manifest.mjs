/* Builds audio.js (the app's speech manifest) and tools/audio-plan.tsv
   from content.js, so spoken text and clip files cannot drift.
   Run: node tools/build-audio-manifest.mjs   (from the repo root) */
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync("content.js", "utf8");
const ctx = { console };
vm.createContext(ctx);
vm.runInContext(src, ctx, { filename: "content.js" });
const {
  CONFIG, LEVEL_NAMES, PRAISE, CORRECTION, COLORS, SHAPES, ANIMALS, RELATED,
  OPPOSITE_PAIRS, COUNT_ITEMS, ARABIC_LETTERS, ENGLISH_LETTERS,
  FIRST_LETTER_WORDS, NUM_WORDS, EN_COLORS, EN_NUMBERS, EN_OBJECTS, FACES,
  USE_OBJECTS, PERSONAL, SAY_IT, PREPOSITIONS, STORIES, SAME_POOL, CATEGORIES,
  MATCH_ASKS, MATCH_DONE, MENU_MEALS, DAILY_STORIES, DUAS,
} = ctx;

const pad = (n) => String(n).padStart(2, "0");
const rows = [];
const add = (key, text, style) => rows.push({ key, text: String(text).trim(), style });

// greeting
add("greet", CONFIG.greeting, "greet");
// questions — one per distinct spoken string the question builders can produce
COLORS.forEach((c) => add(`q_color_${c.id}`, "دوس على اللون " + c.name, "q"));
SHAPES.forEach((s) => add(`q_shape_${s.id}`, "دوس على ال" + s.name, "q"));
ANIMALS.forEach((a) => add(`q_asound_${a.id}`, "مين اللي بيقول " + a.sound, "q"));
ANIMALS.forEach((a) => add(`q_aname_${a.id}`, "فين " + a.name, "q"));
add("q_same", "دوس على الحاجة اللي زي دي", "q");
add("q_odd", "مين اللي مش زي التانيين", "q");
RELATED.forEach((p, i) => add(`q_related_${pad(i + 1)}`, "إيه اللي بيروح مع " + p.a.name, "q"));
add("q_hot", "مين السخن", "q");
add("q_cold", "مين البارد", "q");
OPPOSITE_PAIRS.forEach((p) => add(`q_opp_${p.id}`, "مين " + p.ask, "q"));
COUNT_ITEMS.forEach((it, i) => add(`q_count_${pad(i + 1)}`, "كام " + it.one, "q"));
for (let n = 1; n <= 10; n++) add(`q_num_${n}`, "دوس على رقم " + NUM_WORDS[n], "q");
ARABIC_LETTERS.forEach((l, i) => add(`q_arletter_${pad(i + 1)}`, "فين حرف " + l.n, "q"));
ENGLISH_LETTERS.forEach((l) => add(`q_enletter_${l.l.toLowerCase()}`, "فين حرف " + l.n, "q"));
FIRST_LETTER_WORDS.forEach((w, i) => add(`q_firstletter_${pad(i + 1)}`, "إيه أول حرف في كلمة " + w.w, "q"));
add("q_more", "مين فيهم أكتر", "q");
add("q_less", "مين فيهم أقل", "q");
// feedback + level end
PRAISE.forEach((t, i) => add(`praise_${i + 1}`, t, "praise"));
CORRECTION.forEach((t, i) => add(`corr_${i + 1}`, t, "corr"));
[1, 2, 3].forEach((n) => add(`levelend_${n}`, "شاطر يا " + CONFIG.childName + "! خلصت " + LEVEL_NAMES[n], "win"));
add("soundtest", "الصوت شغال يا " + CONFIG.childName, "praise");

// ===== المستويات ٤ و٥ و٦ =====
EN_COLORS.forEach((c) => add(`en_color_${c.id}`, "Touch the " + c.en + " one", "en"));
ANIMALS.forEach((a) => add(`en_animal_${a.id}`, "Where is the " + a.en + "?", "en"));
EN_OBJECTS.forEach((o) => add(`en_object_${o.id}`, "Where is the " + o.en + "?", "en"));
EN_NUMBERS.forEach((n) => add(`en_number_${n.n}`, "Touch number " + n.en, "en"));
COUNT_ITEMS.forEach((it, i) => add(`en_count_${pad(i + 1)}`, "How many " + it.enPl + "?", "en"));
FACES.forEach((f) => add(`q_face_${f.id}`, "مين " + f.name + "؟", "q"));
SAME_POOL.forEach((it, i) => add(`q_yn_${pad(i + 1)}`, "ده " + it.name + "؟", "q"));
USE_OBJECTS.forEach((u) => add(`q_use_${u.id}`, "إيه اللي " + u.use + "؟", "q"));
CATEGORIES.forEach((c) => add(`q_cat_${c.id}`, "دوس على حاجة من " + c.label, "q"));
PERSONAL.forEach((p) => add(p.key, p.prompt, "q"));
SAY_IT.forEach((it) => add(it.key, it.prompt, "q"));
PREPOSITIONS.forEach((p) => add(`q_prep_${p.id}`, "فين الكورة اللي " + p.name + "؟", "q"));
STORIES.forEach((st) => {
  st.lines.forEach((ln, i) => add(`story_${st.id}_${i + 1}`, ln, "story"));
  add(`story_${st.id}_q`, st.question, "q");
});
[4, 5, 6].forEach((n) =>
  add(`levelend_${n}`, "شاطر يا " + CONFIG.childName + "! خلصت " + LEVEL_NAMES[n], "win")
);

// ===== التوصيل =====
add("match_same", MATCH_ASKS.same, "q");
add("match_shadow", MATCH_ASKS.shadow, "q");
add("match_related", MATCH_ASKS.related, "q");
add("match_letter", MATCH_ASKS.letter, "q");
add("match_count", MATCH_ASKS.count, "q");
add("match_done", MATCH_DONE, "praise");
FIRST_LETTER_WORDS.forEach((w, i) => add(`name_w${pad(i + 1)}`, w.w, "q"));
for (let n = 1; n <= 10; n++) add(`name_n${n}`, NUM_WORDS[n], "q");

// ===== المنيو =====
MENU_MEALS.forEach((meal) => {
  add(`menu_meal_${meal.id}`, meal.name, "q");
  meal.items.forEach((it) => add(`menu_${it.id}`, it.name, "q"));
});

// ===== اليومية =====
DAILY_STORIES.forEach((st) => {
  add(`daily_${st.id}_title`, st.title, "story");
  st.lines.forEach((ln, i) => add(`daily_${st.id}_${i + 1}`, ln.t, "story"));
});
DUAS.forEach((d) => add(`dua_${d.id}`, d.text, "q"));

// duplicate spoken text would mean two clips saying the same thing: keep the first key only
const seenText = new Map();
const entries = [];
const aliases = {};
for (const r of rows) {
  if (!r.text) throw new Error("empty text for " + r.key);
  // كل مفتاح بياخد مقطعه، حتى لو النص زي مفتاح تاني (زي "موزة" في المنيو والحروف)
  seenText.set(r.text, r.key);
  entries.push(r);
}

const js = [
  "/* audio.js — generated by tools/build-audio-manifest.mjs from content.js. Do not edit by hand. */",
  'window.AUDIO_DIR = "assets/audio/";',
  "window.AUDIO_ALIAS = " + JSON.stringify(aliases, null, 2) + ";",
  "window.AUDIO = {",
  ...entries.map((e) => `  ${JSON.stringify(e.key)}: { t: ${JSON.stringify(e.text)}, f: ${JSON.stringify(e.key + ".mp3")} },`),
  "};",
  "",
].join("\n");
fs.writeFileSync("audio.js", js);

const tsv = entries.map((e) => `${e.key}\t${e.text}\t${e.style}`).join("\n") + "\n";
fs.writeFileSync("tools/audio-plan.tsv", tsv);
// ---- the self-contained generation script for the tools box (plan inlined) ----
const STYLE_INSTRUCTIONS = {
  q: "Egyptian colloquial Arabic. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.",
  en: "Speak in clear simple English. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging.",
  story: "Egyptian colloquial Arabic storytelling for a three-year-old: warm, gentle, animated, slow, with a smile in the voice.",
  praise: "Egyptian colloquial Arabic. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.",
  corr: "Egyptian colloquial Arabic. Gentle and kind, correcting a three-year-old without scolding. Encouraging, calm, warm.",
  greet: "Egyptian colloquial Arabic. Bright and welcoming, warm smile, inviting a three-year-old to come and learn with you.",
  win: "Egyptian colloquial Arabic. Celebratory and proud, warm, congratulating a three-year-old on finishing a level.",
};

function scriptFor(rows) {
  const plan = rows.map((e) => `${e.key}\t${e.text}\t${e.style}`).join("\n");
  return `#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call \`tools speak\`).
# One clip per spoken line of the Tamim app. Self-contained: the plan is inlined.
#
#   bash ${rows === entries ? "gen-audio-toolsbox.sh" : "gen-audio-new-toolsbox.sh"}            # all ${rows.length} clips
#   bash ${rows === entries ? "gen-audio-toolsbox.sh" : "gen-audio-new-toolsbox.sh"} 1 40       # a range, if a call runs long
#
# For each clip it prints:  key<TAB>path-of-the-wav
set -u
START="\${1:-1}"
END="\${2:-9999}"
mkdir -p /tmp/audio
IQ='${STYLE_INSTRUCTIONS.q}'
IE='${STYLE_INSTRUCTIONS.en}'
IS='${STYLE_INSTRUCTIONS.story}'
IP='${STYLE_INSTRUCTIONS.praise}'
IC='${STYLE_INSTRUCTIONS.corr}'
IG='${STYLE_INSTRUCTIONS.greet}'
IW='${STYLE_INSTRUCTIONS.win}'

i=0
ok=0
fail=0
while IFS=$'\t' read -r key text style; do
  [ -z "\${key:-}" ] && continue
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
${plan}
PLAN
echo "done: $ok ok, $fail failed" >&2
`;
}
fs.writeFileSync("tools/gen-audio-toolsbox.sh", scriptFor(entries));

console.log(`wrote audio.js, tools/audio-plan.tsv and tools/gen-audio-toolsbox.sh with ${entries.length} entries`);
const byStyle = {};
for (const e of entries) byStyle[e.style] = (byStyle[e.style] || 0) + 1;
console.log(JSON.stringify(byStyle));
