import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MENU_MEALS, DAILY_STORIES, DUAS, QURAN_SURAHS, QURAN_DIR } from "./content.js";
import { say, playSequence, sfx, unlockAudio } from "./audio.js";
import QURAN_TEXT from "./quranText.json";
import Ill from "./Ill.jsx";

const pop = {
  hidden: { opacity: 1, y: 10, scale: 0.98 },
  show: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: 0.03 * i, type: "spring", stiffness: 400, damping: 26 },
  }),
};

export function TabBar({ onPick }) {
  const tabs = [
    { id: "levels", label: "تمارين", icon: "🎯" },
    { id: "menu", label: "منيو", icon: "🍽️" },
    { id: "daily", label: "يومية", icon: "📖" },
    { id: "quran", label: "قرآن", icon: "📕" },
  ];
  return (
    <div className="tabbar">
      {tabs.map((t) => (
        <motion.button
          key={t.id}
          className="tabbtn"
          whileTap={{ scale: 0.93 }}
          onClick={() => {
            sfx.tap();
            unlockAudio();
            onPick(t.id);
          }}
        >
          <span className="tabicon"><Ill e={t.icon} /></span>
          <span className="tablabel">{t.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

export function MenuTab() {
  return (
    <div className="tabpage">
      <h2 className="h2">المنيو</h2>
      {MENU_MEALS.map((meal, mi) => (
        <motion.section
          key={meal.id}
          className="meal"
          custom={mi}
          variants={pop}
          initial="hidden"
          animate="show"
        >
          <button
            className="meal-head"
            onClick={() => {
              sfx.tap();
              say("menu_meal_" + meal.id, meal.name);
            }}
          >
            <span className="meal-emoji"><Ill e={meal.emoji} /></span>
            <span>{meal.name}</span>
          </button>
          <div className="meal-items">
            {meal.items.map((it) => (
              <motion.button
                key={it.id}
                className="food"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.tap();
                  say("menu_" + it.id, it.name);
                }}
              >
                <span className="food-emoji"><Ill e={it.emoji} /></span>
                <span className="food-name">{it.name}</span>
              </motion.button>
            ))}
          </div>
        </motion.section>
      ))}
    </div>
  );
}

function StoryReader({ story, onBack }) {
  const [page, setPage] = useState(0);
  const line = story.lines[page];
  useEffect(() => {
    say(`daily_${story.id}_${page + 1}`, line.t);
  }, [page, story.id, line.t]);
  return (
    <div className="tabpage reader">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label="رجوع">⌂</button>
        <h2 className="h2">{story.title}</h2>
        <button
          className="icon"
          aria-label="اسمع تاني"
          onClick={() => say(`daily_${story.id}_${page + 1}`, line.t)}
        >
          🔊
        </button>
      </div>
      <motion.div
        key={page}
        className="reader-card"
        initial={{ x: 30 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }}
      >
        <div className="reader-pic"><Ill e={line.e} /></div>
        <p className="reader-text">{line.t}</p>
      </motion.div>
      <div className="reader-actions">
        <button
          className="cta ghost-cta"
          disabled={page === 0}
          onClick={() => {
            sfx.tap();
            setPage((p) => Math.max(0, p - 1));
          }}
        >
          اللي قبل
        </button>
        <span className="reader-dots" aria-label={`صفحة ${page + 1} من ${story.lines.length}`}>
          {story.lines.map((_, i) => (
            <span key={i} className={"rdot" + (i === page ? " on" : "")} />
          ))}
        </span>
        {page < story.lines.length - 1 ? (
          <button
            className="cta"
            onClick={() => {
              sfx.tap();
              setPage((p) => Math.min(story.lines.length - 1, p + 1));
            }}
          >
            اللي بعد
          </button>
        ) : (
          <button className="cta" onClick={onBack}>
            خلصت
          </button>
        )}
      </div>
    </div>
  );
}

export function DailyTab() {
  const [open, setOpen] = useState(null);
  if (open) return <StoryReader story={open} onBack={() => setOpen(null)} />;
  return (
    <div className="tabpage">
      <h2 className="h2">اليومية</h2>
      <div className="cards">
        {DAILY_STORIES.map((st, i) => (
          <motion.button
            key={st.id}
            custom={i}
            variants={pop}
            initial="hidden"
            animate="show"
            whileTap={{ scale: 0.96 }}
            className="story-card"
            onClick={() => {
              sfx.tap();
              say("daily_" + st.id + "_title", st.title);
              setOpen(st);
            }}
          >
            <span className="story-card-pic"><Ill e={st.lines[0].e} /></span>
            <span className="story-card-title">{st.title}</span>
          </motion.button>
        ))}
      </div>
      <h3 className="h3">أدعية</h3>
      <div className="cards">
        {DUAS.map((d) => (
          <motion.button
            key={d.id}
            whileTap={{ scale: 0.96 }}
            className="dua-card"
            onClick={() => {
              sfx.tap();
              say("dua_" + d.id, d.text);
            }}
          >
            <span className="story-card-pic"><Ill e={d.e} /></span>
            <span className="dua-title">{d.title}</span>
            <span className="dua-text">{d.text}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export function QuranTab() {
  const [open, setOpen] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState({});
  const [progress, setProgress] = useState(0);
  const audioRef = useRef(null);

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    audioRef.current = a;
    const onEnd = () => {
      setPlaying(false);
      setProgress(1);
    };
    const onTime = () => {
      if (a.duration) setProgress(a.currentTime / a.duration);
    };
    const onErr = () => {
      if (!a.error) return; // مانغيرش الرسالة غير لو الملف نفسه فشل
      setMissing((m) => ({ ...m, [a.dataset.n]: true }));
      setPlaying(false);
    };
    a.addEventListener("ended", onEnd);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("error", onErr);
    return () => {
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("error", onErr);
      a.pause();
    };
  }, []);

  const openSurah = (s) => {
    sfx.tap();
    setOpen(s);
    setProgress(0);
    setPlaying(false);
  };

  const play = () => {
    const a = audioRef.current;
    if (!a || !open) return;
    a.dataset.n = String(open.n);
    const src = `${QURAN_DIR}${open.n}.mp3`;
    if (a.getAttribute("src") !== src) {
      a.setAttribute("src", src);
      a.load();
    }
    const attempt = (retry) =>
      a.play()
        .then(() => {
          setPlaying(true);
          setMissing((m) => ({ ...m, [open.n]: false }));
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return; // اتقاطعت، مش مشكلة في الملف
          if (retry) {
            setTimeout(() => attempt(false), 450);
            return;
          }
          setMissing((m) => ({ ...m, [open.n]: true }));
          setPlaying(false);
        });
    attempt(true);
  };

  const pause = () => {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    setPlaying(false);
  };

  const replay = () => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = 0;
    play();
  };

  if (open) {
    const text = QURAN_TEXT[String(open.n)] || { ayahs: [] };
    return (
      <div className="tabpage reader">
        <div className="reader-top">
          <button className="icon" onClick={() => { pause(); setOpen(null); }} aria-label="رجوع">⌂</button>
          <h2 className="h2">{open.name}</h2>
          <span className="icon ghost" />
        </div>
        <div className="quran-card">
          {text.ayahs.map((ay, i) => (
            <p key={i} className="ayah">{ay}</p>
          ))}
        </div>
        <div className="quran-controls">
          <motion.button className="cta" whileTap={{ scale: 0.95 }} onClick={playing ? pause : play}>
            {playing ? "⏸ وقف" : "▶ اسمع"}
          </motion.button>
          <motion.button className="cta ghost-cta" whileTap={{ scale: 0.95 }} onClick={replay}>
            🔁 من الأول
          </motion.button>
        </div>
        <div className="progress">
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        {missing[open.n] && <p className="hint">التلاوة لسه مش موجودة على الجهاز</p>}
      </div>
    );
  }

  return (
    <div className="tabpage">
      <h2 className="h2">القرآن</h2>
      <p className="hint">تلاوة الشيخ محمود علي البنا</p>
      <div className="cards">
        {QURAN_SURAHS.map((s, i) => (
          <motion.button
            key={s.n}
            custom={i}
            variants={pop}
            initial="hidden"
            animate="show"
            whileTap={{ scale: 0.96 }}
            className="surah-card"
            onClick={() => openSurah(s)}
          >
            <span className="surah-num">{s.n}</span>
            <span className="surah-name">{s.name}</span>
            <span className="surah-icon">▶</span>
            {missing[s.n] && <span className="surah-missing">التلاوة لسه بتتحمل</span>}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
