import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MENU_MEALS, DAILY_STORIES, DUAS, QURAN_SURAHS, CONFIG, DAILY_CHECKLIST } from "./content.js";
import { say, playSequence, stopAll, sfx, unlockAudio } from "./audio.js";
import QURAN_TEXT from "./quranText.json";
import Ill from "./Ill.jsx";
import { NavIcon } from "./NavIcons.jsx";
import { t } from "./i18n.js";

const pop = {
  hidden: { opacity: 1, y: 10, scale: 0.98 },
  show: (i) => ({
    opacity: 1, y: 0, scale: 1,
    transition: { delay: 0.03 * i, type: "spring", stiffness: 400, damping: 26 },
  }),
};

function fmtTime(sec) {
  if (!sec || !isFinite(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function BottomNav({ active, onPick }) {
  const tabs = [
    { id: "home", label: "الرئيسية", icon: "home" },
    { id: "levels", label: "تمارين", icon: "levels" },
    { id: "games", label: "ألعاب", icon: "games" },
    { id: "daily", label: "يومية", icon: "daily" },
    { id: "menu", label: "منيو", icon: "menu" },
    { id: "quran", label: "قرآن", icon: "quran" },
    { id: "social", label: "سوشيال", icon: "media" },
    { id: "clay", label: "صلصال", icon: "clay" },
  ];
  return (
    <nav className="bottom-nav" aria-label={t("التنقل الرئيسي")}>
      {tabs.map((tb) => {
        const isOn = active === tb.id;
        return (
          <motion.button
            key={tb.id}
            className={"bnav-btn" + (isOn ? " on" : "")}
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              sfx.tap();
              unlockAudio();
              onPick(tb.id);
            }}
          >
            <span className="bnav-icon"><NavIcon name={tb.icon} size={26} /></span>
            <span className="bnav-label">{t(tb.label)}</span>
          </motion.button>
        );
      })}
    </nav>
  );
}

export function MenuTab() {
  const [plate, setPlate] = useState([]);
  const [pickMode, setPickMode] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const togglePlate = (it) => {
    setPlate((prev) =>
      prev.some((x) => x.id === it.id)
        ? prev.filter((x) => x.id !== it.id)
        : [...prev, it]
    );
  };

  return (
    <div className={"tabpage menu-page" + (plate.length > 0 ? " has-plate" : "")}>
      <div className="tab-head-row">
        <h2 className="h2">{t("منيو {x}", { x: t(CONFIG.childName) })}</h2>
        <button
          className={"mode-pill" + (pickMode ? " on" : "")}
          onClick={() => {
            sfx.tap();
            setPickMode((v) => !v);
          }}
        >
          {t(pickMode ? "🍽️ وضع اختيار الأكل: شغّال" : "🍽️ اختار أكلتك النهاردة")}
        </button>
      </div>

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
            <span className="meal-emoji"><Ill e={meal.emoji} forceIcon /></span>
            <span>{t(meal.name)}</span>
          </button>
          <div className="meal-items">
            {meal.items.map((it) => {
              const inPlate = plate.some((x) => x.id === it.id);
              const isAct = activeId === it.id;
              return (
                <motion.button
                  key={it.id}
                  className={"food" + (inPlate ? " picked" : "") + (isAct ? " active-tap" : "")}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    sfx.tap();
                    say("menu_" + it.id, it.name);
                    setActiveId(it.id);
                    setTimeout(() => setActiveId((cur) => (cur === it.id ? null : cur)), 650);
                    if (pickMode) togglePlate(it);
                  }}
                >
                  {inPlate && <span className="food-check" aria-hidden="true">✓</span>}
                  <span className="food-emoji"><Ill e={it.emoji} img={`food/${it.id}`} /></span>
                  <span className="food-name">{t(it.name)}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      ))}

      <AnimatePresence>
        {plate.length > 0 && (
          <motion.div
            className="plate-tray"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
          >
            <div className="plate-info">
              <span className="plate-title">{t("طبق {x} ({n}):", { x: t(CONFIG.childName), n: plate.length })}</span>
              <span className="plate-list">{plate.map((p) => t(p.name)).join(" • ")}</span>
            </div>
            <button
              className="mini-btn danger"
              onClick={() => {
                sfx.tap();
                setPlate([]);
              }}
            >
              {t("مسح")}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StoryReader({ story, onBack }) {
  const [page, setPage] = useState(0);
  const enteredRef = useRef(false);
  const line = story.lines[page];

  useEffect(() => {
    if (page === 0 && !enteredRef.current) {
      enteredRef.current = true;
      playSequence([`daily_${story.id}_title`, `daily_${story.id}_1`]);
    } else {
      say(`daily_${story.id}_${page + 1}`, line.t);
    }
  }, [page, story.id, line.t]);

  useEffect(() => () => stopAll(), []);

  const goBack = () => {
    stopAll();
    sfx.tap();
    onBack();
  };

  return (
    <div className="tabpage reader">
      <div className="reader-top">
        <button className="icon" onClick={goBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t(story.title)}</h2>
        <button
          className="icon"
          aria-label={t("اسمع تاني")}
          onClick={() => say(`daily_${story.id}_${page + 1}`, line.t)}
        >
          <NavIcon name="speaker" size={24} />
        </button>
      </div>
      <motion.div
        key={page}
        className="reader-card"
        initial={{ x: 30, opacity: 0.7 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -30 }}
      >
        <div className="reader-pic">
          <Ill
            e={line.e}
            img={`daily/${story.id}_${page + 1}`}
          />
        </div>
        <p className="reader-text">{t(line.t)}</p>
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
          {t("اللي قبل")}
        </button>
        <span className="reader-dots" aria-label={t("صفحة {a} من {b}", { a: page + 1, b: story.lines.length })}>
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
            {t("اللي بعد")}
          </button>
        ) : (
          <button className="cta" onClick={goBack}>
            {t("خلصت")}
          </button>
        )}
      </div>
    </div>
  );
}

function todayKey() {
  const d = new Date();
  return `tamim-day-${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export function DailyTab() {
  const [open, setOpen] = useState(null);
  const [activeDua, setActiveDua] = useState(null);
  const [checked, setChecked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(todayKey()) || "{}") || {};
    } catch (e) {
      return {};
    }
  });

  const toggleHabit = (h) => {
    const next = { ...checked, [h.id]: !checked[h.id] };
    setChecked(next);
    try {
      localStorage.setItem(todayKey(), JSON.stringify(next));
    } catch (e) {}
    if (next[h.id]) {
      sfx.correct();
      const doneCount = Object.values(next).filter(Boolean).length;
      if (doneCount === DAILY_CHECKLIST.length) {
        sfx.win();
        say("praise_5", t("شاطر يا {x}! خلصت كل عادات اليوم", { x: t(CONFIG.childName) }));
      } else {
        say("check_" + h.id, h.title);
      }
    } else {
      sfx.tap();
    }
  };

  if (open) return <StoryReader story={open} onBack={() => setOpen(null)} />;

  const doneCount = DAILY_CHECKLIST.filter((h) => checked[h.id]).length;

  return (
    <div className="tabpage daily-page">
      <h2 className="h2">{t("حياة {x} اليومية", { x: t(CONFIG.childName) })}</h2>

      <section className="meal checklist-box">
        <div className="tab-head-row">
          <h3 className="h3">{t("جدول يومي النهاردة")} <span dir="ltr">{doneCount} / {DAILY_CHECKLIST.length}</span> ⭐</h3>
        </div>
        <div className="checklist-grid">
          {DAILY_CHECKLIST.map((h) => {
            const isDone = !!checked[h.id];
            const habitImgMap = {
              wake: "duas/wake",
              teeth: "daily/brush_teeth",
              breakfast: "food/egg",
              toys: "daily/toys_away",
              study: "daily/study_dad",
              quran: "daily/salah",
              help: "daily/clothes_away_2",
              sleep: "daily/bedtime",
            };
            return (
              <motion.button
                key={h.id}
                whileTap={{ scale: 0.95 }}
                className={"habit-card" + (isDone ? " done" : "")}
                onClick={() => toggleHabit(h)}
              >
                <span className="habit-icon"><Ill e={h.emoji} img={habitImgMap[h.id]} /></span>
                <span className="habit-title">{t(h.title)}</span>
                <span className="habit-badge">{isDone ? "⭐" : "○"}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      <h3 className="h3">{t("قصص وعادات اليوم (الوضوء، الصلاة، الترتيب، والمذاكرة)")}</h3>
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
              setOpen(st);
            }}
          >
            <span className="story-card-pic">
              <Ill e={st.lines[0].e} img={`daily/${st.id}`} />
            </span>
            <span className="story-card-title">{t(st.title)}</span>
          </motion.button>
        ))}
      </div>

      <h3 className="h3">{t("أدعية اليوم")}</h3>
      <div className="cards">
        {DUAS.map((d) => (
          <motion.button
            key={d.id}
            whileTap={{ scale: 0.96 }}
            className={"dua-card" + (activeDua === d.id ? " active-tap" : "")}
            onClick={() => {
              sfx.tap();
              say("dua_" + d.id, d.text);
              setActiveDua(d.id);
              setTimeout(() => setActiveDua((cur) => (cur === d.id ? null : cur)), 800);
            }}
          >
            <span className="story-card-pic"><Ill e={d.e} img={`duas/${d.id}`} /></span>
            <span className="dua-title">{t(d.title)}</span>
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
  const [ytPlay, setYtPlay] = useState(false);
  const [loop, setLoop] = useState(false);
  const [missing, setMissing] = useState({});
  const [blocked, setBlocked] = useState({});
  const [progress, setProgress] = useState(0);
  const [timeInfo, setTimeInfo] = useState({ cur: 0, dur: 0 });
  const audioRef = useRef(null);
  const loopRef = useRef(false);

  useEffect(() => {
    loopRef.current = loop;
  }, [loop]);

  useEffect(() => {
    const a = new Audio();
    a.preload = "metadata";
    audioRef.current = a;
    const onEnd = () => {
      if (loopRef.current) {
        a.currentTime = 0;
        a.play().catch(() => setPlaying(false));
        return;
      }
      setPlaying(false);
      setProgress(1);
    };
    const onTime = () => {
      if (a.duration) {
        setProgress(a.currentTime / a.duration);
        setTimeInfo({ cur: a.currentTime, dur: a.duration });
      }
    };
    const onErr = () => {
      if (!a.error) return;
      const n = a.dataset.n;
      setPlaying(false);
      if (!n) return;
      const src = a.currentSrc || a.src || "";
      // ملف ناقص بيرد 404. أي حاجة تانية دي مشكلة تشغيل مش ملف ناقص.
      fetch(src, { method: "HEAD" })
        .then((r) => {
          if (r && !r.ok) setMissing((m) => ({ ...m, [n]: true }));
          else setBlocked((m) => ({ ...m, [n]: true }));
        })
        .catch(() => setBlocked((m) => ({ ...m, [n]: true })));
    };
    a.addEventListener("ended", onEnd);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onTime);
    a.addEventListener("error", onErr);
    return () => {
      a.removeEventListener("ended", onEnd);
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onTime);
      a.removeEventListener("error", onErr);
      a.pause();
    };
  }, []);

  const openSurah = (s) => {
    sfx.tap();
    setOpen(s);
    setMissing((m) => ({ ...m, [s.n]: false }));
    setBlocked((m) => ({ ...m, [s.n]: false }));
    setProgress(0);
    setTimeInfo({ cur: 0, dur: 0 });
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
          setBlocked((m) => ({ ...m, [open.n]: false }));
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return;
          if (retry) {
            setTimeout(() => attempt(false), 450);
            return;
          }
          setBlocked((m) => ({ ...m, [open.n]: true }));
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

  const seek = (e) => {
    const a = audioRef.current;
    if (!a || !a.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    a.currentTime = ratio * a.duration;
    setProgress(ratio);
  };

  if (open) {
    const text = QURAN_TEXT[String(open.n)] || { ayahs: [] };
    // لو السورة لها فيديو على قناة داوود، بنعرض الفيديو مكان مشغل الملف المحلي.
    const videoId = open.yt || open.comp;
    return (
      <div className="tabpage reader">
        <div className="reader-top">
          <button className="icon" onClick={() => { pause(); setOpen(null); }} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{open.name}</h2>
          <span className="icon ghost" />
        </div>
        <div className={"quran-card" + (videoId ? " has-video" : "")}>
          {text.ayahs.map((ay, i) => (
            <p key={i} className="ayah">{ay.replace(/[ۭ۟۠]/g, "")}</p>
          ))}
          {!open.yt && open.comp && (
            <p className="hint quran-video-note">{t("السورة جوه الفيديو ده")}</p>
          )}
          {videoId && (
            <div className="quran-video">
              {ytPlay ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&playsinline=1&autoplay=1`}
                  title={open.name}
                  allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <button className="yt-poster" onClick={() => setYtPlay(true)} aria-label={t("شغّل الفيديو")}>
                  <img src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
                  <span className="yt-play" aria-hidden="true">▶</span>
                </button>
              )}
            </div>
          )}
        </div>
        {!videoId && (
          <>
            <div className="quran-controls">
              <motion.button className="cta" whileTap={{ scale: 0.95 }} onClick={playing ? pause : play}>
                {t(playing ? "⏸ وقف" : "▶ اسمع")}
              </motion.button>
              <motion.button className="cta ghost-cta" whileTap={{ scale: 0.95 }} onClick={replay}>
                {t("🔁 من الأول")}
              </motion.button>
              <motion.button
                className={"cta ghost-cta" + (loop ? " loop-on" : "")}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.tap();
                  setLoop((v) => !v);
                }}
              >
                {t(loop ? "♾️ التكرار شغّال" : "♾️ كرّر السورة")}
              </motion.button>
            </div>
            <div className="progress-wrap">
              <div className="progress interactive" onClick={seek} role="slider" aria-label={t("تقدم التلاوة")} aria-valuenow={Math.round(progress * 100)}>
                <span style={{ width: `${Math.round(progress * 100)}%` }} />
              </div>
              {timeInfo.dur > 0 && (
                <span className="time-label">
                  {fmtTime(timeInfo.cur)} / {fmtTime(timeInfo.dur)}
                </span>
              )}
            </div>
            {missing[open.n] && <p className="hint">{t("التلاوة لسه مش موجودة على الجهاز")}</p>}
            {!missing[open.n] && blocked[open.n] && <p className="hint">{t("الصوت مش شغال دلوقتي، دوس على اسمع تاني")}</p>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="tabpage">
      <h2 className="h2">{t("القرآن الكريم")}</h2>
      <p className="hint">{t("تلاوة من قناة داوود للأطفال")}</p>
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
            {missing[s.n] && <span className="surah-missing">{t("التلاوة لسه بتتحمل")}</span>}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
