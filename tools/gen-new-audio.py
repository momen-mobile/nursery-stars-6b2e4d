import asyncio
import json
import os
import re
from pathlib import Path
import edge_tts

REPO = Path(__file__).resolve().parent.parent
AUDIO_DIR = REPO / "app" / "public" / "assets" / "audio"
MANIFEST_PATH = REPO / "app" / "src" / "audioManifest.js"
INDEX_PATH = AUDIO_DIR / "index.json"

VOICE = "ar-EG-SalmaNeural"

NEW_CLIPS = [
    # الوظائف والمهن
    ("q_job_doctor", "فين الدكتور؟"),
    ("q_job_firefighter", "فين رجل المطافي؟"),
    ("q_job_police", "فين ظابط الشرطة؟"),
    ("q_job_teacher", "فين المدرّس؟"),
    ("q_job_chef", "فين الطبّاخ؟"),
    ("q_job_pilot", "فين الطيّار؟"),
    ("q_job_engineer", "فين المهندس؟"),
    ("q_job_farmer", "فين الفلاح؟"),
    ("q_job_baker", "فين الخبّاز؟"),
    ("q_job_astronaut", "فين رائد الفضاء؟"),

    ("q_jobrole_doctor", "مين اللي بيعالجنا لما نتعب؟"),
    ("q_jobrole_firefighter", "مين اللي بيطفي النار وينقذ الناس؟"),
    ("q_jobrole_police", "مين اللي بيحمينا وينظم المرور؟"),
    ("q_jobrole_teacher", "مين اللي بيعلمنا الحروف والأرقام؟"),
    ("q_jobrole_chef", "مين اللي بيطبخ أكل لذيذ؟"),
    ("q_jobrole_pilot", "مين اللي بيسوق الطيارة في السما؟"),
    ("q_jobrole_engineer", "مين اللي بيبني البيوت والكباري؟"),
    ("q_jobrole_farmer", "مين اللي بيزرع الفواكه والخضار؟"),
    ("q_jobrole_baker", "مين اللي بيعمل العيش السخن؟"),
    ("q_jobrole_astronaut", "مين اللي بيطلع القمر والنجوم؟"),

    ("job_info_doctor", "الدكتور، بيعالجنا لما نتعب"),
    ("job_info_firefighter", "رجل المطافي، بيطفي النار وينقذ الناس"),
    ("job_info_police", "ظابط الشرطة، بيحمينا وينظم المرور"),
    ("job_info_teacher", "المدرّس، بيعلمنا الحروف والأرقام"),
    ("job_info_chef", "الطبّاخ، بيطبخ أكل لذيذ"),
    ("job_info_pilot", "الطيّار، بيسوق الطيارة في السما"),
    ("job_info_engineer", "المهندس، بيبني البيوت والكباري"),
    ("job_info_farmer", "الفلاح، بيزرع الفواكه والخضار"),
    ("job_info_baker", "الخبّاز، بيعمل العيش السخن"),
    ("job_info_astronaut", "رائد الفضاء، بيطلع القمر والنجوم"),

    # الطقس
    ("q_weather_sunny", "فين الشمس؟"),
    ("q_weather_rainy", "فين المطر؟"),
    ("q_weather_snowy", "فين التلج؟"),
    ("q_weather_rainbow", "فين قوس قزح؟"),

    # أجزاء الجسم
    ("q_body_hand", "إيه اللي بنمسك بيها الحاجات؟"),
    ("q_body_ear", "إيه اللي بنسمع بيها الأصوات؟"),
    ("q_body_foot", "إيه اللي بنمشي ونجري بيها؟"),
    ("q_body_face", "إيه اللي بنضحك بيه لماما وبابا؟"),

    # باقي حروف الإنجليزي K-Z
    ("q_enletter_k", "فين حرف كيه؟"),
    ("q_enletter_l", "فين حرف إل؟"),
    ("q_enletter_m", "فين حرف إم؟"),
    ("q_enletter_n", "فين حرف إن؟"),
    ("q_enletter_o", "فين حرف أو؟"),
    ("q_enletter_p", "فين حرف بي؟"),
    ("q_enletter_q", "فين حرف كيو؟"),
    ("q_enletter_r", "فين حرف آر؟"),
    ("q_enletter_s", "فين حرف إس؟"),
    ("q_enletter_t", "فين حرف تي؟"),
    ("q_enletter_u", "فين حرف يو؟"),
    ("q_enletter_v", "فين حرف في؟"),
    ("q_enletter_w", "فين حرف دبليو؟"),
    ("q_enletter_x", "فين حرف إكس؟"),
    ("q_enletter_y", "فين حرف واي؟"),
    ("q_enletter_z", "فين حرف زيد؟"),

    # قصص الحياة اليومية الجديدة
    ("daily_brush_teeth_title", "بنغسل سناننا"),
    ("daily_brush_teeth_1", "بنجيب الفرشاة والمعجون"),
    ("daily_brush_teeth_2", "بنغسل سناننا فوق وتحت بشويش"),
    ("daily_brush_teeth_3", "بنتمضمض بالمية وسناننا بتلمع"),

    ("daily_eat_manners_title", "آداب الأكل"),
    ("daily_eat_manners_1", "بنغسل إيدينا قبل الأكل"),
    ("daily_eat_manners_2", "بنقعد ونقول بسم الله"),
    ("daily_eat_manners_3", "بناكل بإيدنا اليمين ولما نخلص نقول الحمد لله"),

    ("daily_bedtime_title", "وقت النوم"),
    ("daily_bedtime_1", "بنلبس البيجاما الحلوة"),
    ("daily_bedtime_2", "بنغسل سناننا ونسمع حدوتة"),
    ("daily_bedtime_3", "بنقول دعاء النوم وننام هاديين"),

    ("daily_sharing_title", "بنشارك أصحابنا"),
    ("daily_sharing_1", "لما نلعب مع أصحابنا بنشارك اللعب"),
    ("daily_sharing_2", "لو عايز حاجة بقول لو سمحت"),
    ("daily_sharing_3", "ولما حد يساعدني بقول شكراً"),

    # جدول يوم تميم
    ("check_wake", "شاطر يا تميم! صحينا وغسلنا وشنا"),
    ("check_teeth", "برافو يا تميم! غسلنا سناننا بالفرشاة"),
    ("check_breakfast", "عاش يا تميم! فطرنا أكل صحي"),
    ("check_toys", "شاطر يا تميم! لمّينا اللعب في الصندوق"),
    ("check_study", "برافو يا تميم! ذاكرنا مع بابا وماما"),
    ("check_quran", "ما شاء الله يا تميم! سمعنا قرآن وصلّينا"),
    ("check_help", "أحلى تميم! ساعدنا ماما في البيت"),
    ("check_sleep", "تصبح على خير يا تميم! لبسنا البيجاما وقلنا الدعاء"),
]

async def gen_one(sem, key, text):
    out = AUDIO_DIR / f"{key}.mp3"
    if out.exists() and out.stat().st_size > 1000:
        return (key, "SKIP")
    async with sem:
        comm = edge_tts.Communicate(text, VOICE, rate="-6%", pitch="+4Hz")
        await comm.save(str(out))
        return (key, "OK")

async def main():
    sem = asyncio.Semaphore(5)
    tasks = [gen_one(sem, k, t) for k, t in NEW_CLIPS]
    results = await asyncio.gather(*tasks, return_exceptions=True)
    ok = sum(1 for r in results if isinstance(r, tuple) and r[1] in ("OK", "SKIP"))
    errs = [r for r in results if not isinstance(r, tuple)]
    print(f"Generated/verified {ok}/{len(NEW_CLIPS)} Egyptian Arabic neural clips. Errors: {len(errs)}")
    for e in errs[:5]:
        print("ERR:", e)

    # Update audioManifest.js
    manifest = MANIFEST_PATH.read_text(encoding="utf-8")
    additions = []
    for key, text in NEW_CLIPS:
        if f'"{key}":' not in manifest and (AUDIO_DIR / f"{key}.mp3").exists():
            safe_text = text.replace('"', '\\"')
            additions.append(f'  "{key}": {{ t: "{safe_text}", f: "{key}.mp3" }},')
    if additions:
        manifest = re.sub(r"\n\};\s*$", "\n" + "\n".join(additions) + "\n};\n", manifest)
        MANIFEST_PATH.write_text(manifest, encoding="utf-8")
        print(f"Added {len(additions)} entries to app/src/audioManifest.js")

    # Update index.json
    mp3s = sorted([p.stem for p in AUDIO_DIR.glob("*.mp3")])
    INDEX_PATH.write_text(json.dumps(mp3s, ensure_ascii=False), encoding="utf-8")
    print(f"Updated index.json with {len(mp3s)} total audio clips.")

if __name__ == "__main__":
    asyncio.run(main())
