/* يبني النصوص الإنجليزية للمقاطع الصوتية من القاموس، ويكتب:
   - app/src/audioManifest.js      (AUDIO عربي زي ما هو + AUDIO_EN إنجليزي)
   - tools/audio-plan-en.tsv       (key / English text / style)
   - tools/gen-audio-en-toolsbox.sh (سكربت التوليد بالكلام الإنجليزي)
   التشغيل من جذر الريبو:  node tools/build-audio-en.mjs
*/
import fs from "node:fs";
import { AUDIO } from "../app/src/audioManifest.js";
import EN from "../app/src/i18n.dict.js";
import { COUNT_ITEMS, ARABIC_LETTERS, ENGLISH_LETTERS, NUM_WORDS } from "../app/src/content.js";

const en = (s) => {
  if (!s) return null;
  const raw = String(s).trim();
  if (typeof EN[raw] === "string") return EN[raw];
  const k = raw.replace(/[\u061F\s]+$/u, "").trim();
  if (typeof EN[k] === "string") return EN[k];
  if (typeof EN[k + "\u061F"] === "string") return EN[k + "\u061F"];
  return null;
};
const AR = /[\u0600-\u06FF]/;

const countPlural = (arOne) => {
  const it = COUNT_ITEMS.find((x) => x.one === arOne);
  return it ? it.enPl : null;
};

/* النصوص اللي بتتقال في «قسم معرفة» واللي ملهاش قالب في القاموس */
const MANUAL = {
  check_wake: "Well done, Tamim! We woke up and washed our face",
  check_teeth: "Well done, Tamim! We brushed our teeth",
  check_breakfast: "Nice one, Tamim! We ate a healthy breakfast",
  check_toys: "Well done, Tamim! We tidied the toys into the box",
  check_study: "Well done, Tamim! We studied with mum and dad",
  check_quran: "Well done, Tamim! We listened to Quran and prayed",
  check_help: "Lovely, Tamim! We helped mum at home",
  check_sleep: "Good night, Tamim! We put pyjamas on and said the dua",
  know_me_name: "My name is Tamim Momen Ellaban",
  know_me_age: "I am three years old",
  know_me_baba: "My father is Momen",
  know_me_mama: "My mother is Nagham",
  know_me_home: "I live in Sidi Bishr",
  know_senses_ask: "Which sense tells you this?",
  know_weather_cold: "It's cold, what do we wear?",
  know_weather_hot: "It's hot, what do we wear?",
  soundtest: "The sound is working, Tamim",
};

const RULES = [
  [/^دوس على اللون (.+)$/, (m) => `Touch the ${en(m[1])} color`],
  [/^دوس على ال(.+)$/, (m) => `Touch the ${en(m[1])}`],
  [/^مين اللي بيقول "(.+)"$/, (m) => `Who says "${en(m[1])}"?`],
  [/^مين اللي بيقول (.+)$/, (m) => `Who says "${en(m[1])}"?`],
  [/^فين الكورة اللي (.+)$/, (m) => `Where is the ball that is ${en(m[1])}?`],
  [/^فين حرف (.+)$/, (m) => `Where is the letter ${en(m[1])}?`],
  [/^فين (.+)$/, (m) => `Where is ${en(m[1])}?`],
  [/^إيه أول حرف في كلمة (.+)$/, (m) => `What is the first letter of the word ${m[1]}?`],
  [/^إيه اللي بيروح مع (.+)$/, (m) => `What goes with ${en(m[1])}?`],
  [/^إيه اللي (.+)$/, (m) => `What do we use to ${en(m[1])}?`],
  [/^دوس على رقم (.+)$/, (m) => `Touch number ${en(m[1])}`],
  [/^دوس على حاجة من (.+)$/, (m) => `Touch one of the ${en(m[1])}`],
  [/^كام (.+)$/, (m) => `How many ${countPlural(m[1])}?`],
  [/^ده (.+)$/, (m) => `Is this a ${en(m[1])}?`],
  [/^مين اللي (.+)$/, (m) => `Who ${en(m[1])}?`],
  [/^مين (.+)$/, (m) => `Which one is ${en(m[1])}?`],
  [/^شاطر يا تميم! خلصت (.+)$/, (m) => `Well done, Tamim! You finished ${en(m[1])}`],
  [/^شاطر يا تميم! (.+)$/, (m) => `Well done, Tamim! ${en(m[1])}`],
  [/^(.+)، (.+)$/, (m) => `${en(m[1])}, ${en(m[2])}`],
];

/* مفاتيح بتفضل عربي في الوضع الإنجليزي: الأدعية، وكلمات درس أول حرف */
const KEEP_ARABIC = /^(dua_|name_w)/;

const style = (key) => {
  if (KEEP_ARABIC.test(key)) return "skip";
  if (/^praise_|^match_done$/.test(key)) return "praise";
  if (/^corr_/.test(key)) return "corr";
  if (/^levelend_|^check_/.test(key)) return "win";
  if (/^greet$/.test(key)) return "greet";
  if (/^story_|^daily_/.test(key)) return "story";
  return "q";
};

const rows = [];
const unknown = [];
for (const [key, entry] of Object.entries(AUDIO)) {
  const ar = entry.t;
  let text = null;
  if (/^q_enletter_/.test(key)) {
    text = `Where is the letter ${key.split("_").pop().toUpperCase()}?`;
  } else if (KEEP_ARABIC.test(key)) {
    text = ar;
  } else if (!AR.test(ar)) {
    text = ar; // أصلاً إنجليزي (زي مقاطع الإنجليزي ومعرفة)
  } else if (MANUAL[key]) {
    text = MANUAL[key];
  } else if (en(ar)) {
    text = en(ar);
  } else if (/^(job_info_|know_senses_|know_season_)/.test(key)) {
    const m = ar.match(/^(.+)\u060C\s*(.+)$/);
    if (m) {
      const a = en(m[1]);
      const b = en(m[2]);
      if (a && b) {
        const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
        if (/^job_info_/.test(key)) text = `${cap(a)} ${b}`;
        else if (/^know_senses_/.test(key)) text = `${cap(a)}. We ${b}.`;
        else text = `${cap(a)}. ${cap(b)}.`;
      }
    }
  }
  if (!text && !/^(job_info_|know_senses_|know_season_)/.test(key)) {
    const arN = ar.replace(/\u061F$/, "").trim();
    for (const [re, fn] of RULES) {
      const m = arN.match(re);
      if (m) {
        text = fn(m);
        if (text && text.includes("null")) text = null;
        if (text) break;
      }
    }
  }
  if (!text) {
    unknown.push(`${key}\t${ar}`);
    continue;
  }
  rows.push({ key, ar, text });
}

if (unknown.length) {
  console.log(`مش لاقي ترجمة لـ ${unknown.length} مفتاح:`);
  for (const u of unknown) console.log("  " + u);
}

/* ---- إعادة كتابة المانيفست: العربي زي ما هو + الإنجليزي جنبه ---- */
const byKey = new Map(rows.map((r) => [r.key, r]));
const lines = [
  "/* audio.js — generated by tools/build-audio-manifest.mjs from content.js. Do not edit by hand. */",
  'export const AUDIO_DIR = "./assets/audio/";',
  "/* الأصوات الإنجليزية في مجلد لوحده، وبتشتغل لو الملفات موجودة */",
  'export const AUDIO_DIR_EN = "./assets/audio/en/";',
  "export const AUDIO_ALIAS = {};",
  "export const AUDIO = {",
];
for (const [key, e] of Object.entries(AUDIO)) {
  lines.push(`  ${JSON.stringify(key)}: { t: ${JSON.stringify(e.t)}, f: ${JSON.stringify(e.f)} },`);
}
lines.push("};", "", "/* نفس المفاتيح بالنص الإنجليزي. الملف اسمه نفس اسم المفتاح في assets/audio/en */", "export const AUDIO_EN = {");
for (const [key, e] of Object.entries(AUDIO)) {
  const r = byKey.get(key);
  // المفاتيح العربي بحتًا (الأدعية وكلمات درس أول حرف) مش هنا، فبتفضل بمقطعها العربي
  if (!r || style(key) === "skip") continue;
  lines.push(`  ${JSON.stringify(key)}: { t: ${JSON.stringify(r.text)}, f: ${JSON.stringify(e.f)} },`);
}
lines.push("};", "");
fs.writeFileSync("app/src/audioManifest.js", lines.join("\n"));

/* ---- خطة الصوت الإنجليزي + سكربت التوليد ---- */
const plan = rows.map((r) => `${r.key}\t${r.text}\t${style(r.key)}`).join("\n") + "\n";
fs.writeFileSync("tools/audio-plan-en.tsv", plan);

const IE = "Speak in clear simple English. Warm playful nursery teacher talking to a three-year-old: slow, clear, cheerful, encouraging, with a smile in the voice.";
const script = `#!/usr/bin/env bash
# RUN THIS IN THE TOOLS BOX (only the main agent can call \`tools speak\`).
# The English voice pack for the Tamim app: one clip per key, same keys as the Arabic pack.
#
#   bash gen-audio-en-toolsbox.sh            # all ${rows.length} clips
#   bash gen-audio-en-toolsbox.sh 1 40       # a range, if a call runs long
#
# For each clip it prints:  key<TAB>path-of-the-wav
# Then in the workspace box:  bash tools/encode-audio.sh <dir> --en
set -u
START="\${1:-1}"
END="\${2:-9999}"
mkdir -p /tmp/audio-en
IE='${IE}'
IP='Speak in clear simple English. Delighted and celebratory, like a proud teacher praising a three-year-old. Warm, energetic, short.'
IC='Speak in clear simple English. Gentle and kind, correcting a three-year-old without scolding. Encouraging, calm, warm.'
IG='Speak in clear simple English. Bright and welcoming, warm smile, inviting a three-year-old to come and learn with you.'
IW='Speak in clear simple English. Celebratory and proud, warm, congratulating a three-year-old on finishing a level.'
IS='Speak in clear simple English, telling a story to a three-year-old: warm, gentle, animated, slow.'

i=0
ok=0
fail=0
while IFS=$'\\t' read -r key text style; do
  [ -z "\${key:-}" ] && continue
  i=$((i+1))
  [ "$i" -lt "$START" ] && continue
  [ "$i" -gt "$END" ] && break
  case "$style" in
    skip) echo "SKIP\t$key" >&2; continue ;;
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
    echo "FAIL\t$key\t$(printf '%s' "$out" | head -c 200)" >&2
    fail=$((fail+1))
    continue
  fi
  cp -f "$path" "/tmp/audio-en/$key.wav" 2>/dev/null || true
  echo "$key\t$path"
  ok=$((ok+1))
done <<'PLAN'
${plan}PLAN
echo "done: $ok ok, $fail failed" >&2
`;
fs.writeFileSync("tools/gen-audio-en-toolsbox.sh", script);
fs.chmodSync("tools/gen-audio-en-toolsbox.sh", 0o755);

console.log(`\nكتبت ${rows.length} نص إنجليزي (${unknown.length} ناقص).`);
