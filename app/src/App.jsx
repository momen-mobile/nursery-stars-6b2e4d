import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { newQuestion, GENERATORS, TOPIC_MODES } from "./game.js";
import { preloadImages, questionImages } from "./preload.js";
import { BRAND } from "./brand.js";
import { CONFIG, LEVEL_NAMES, LEVEL_HINTS, PRAISE, CORRECTION, MATCH_DONE, SHAPE_SVG, kid, fillName } from "./content.js";
import { say, playSequence, stopSequence, stopAll, unlockAudio, probeClips, sfx, setSfxEnabled, clipsInfo, audioState } from "./audio.js";
import { BottomNav, MenuTab, DailyTab, QuranTab } from "./tabs.jsx";
import { KnowledgeScreen } from "./knowledge.jsx";
import HandsScreen from "./hands.jsx";
import GamesTab from "./GamesTab.jsx";
import MediaTab from "./MediaTab.jsx";
import { NavIcon } from "./NavIcons.jsx";
import Ill, { VisualModeContext } from "./Ill.jsx";
import ParentModal from "./ParentModal.jsx";
import { FullScreenButton } from "./FullScreen.jsx";
import { loadSettings, saveSettings, recordStat } from "./settings.js";
import { t, setLang } from "./i18n.js";

const STORE = "tamim-stars-v2";
const loadStars = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}") || {};
  } catch (e) {
    return {};
  }
};

const FALLBACK_AVATAR =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#ffe7c2"/><circle cx="100" cy="82" r="42" fill="#f7c89b"/><circle cx="85" cy="78" r="5" fill="#4a2c10"/><circle cx="115" cy="78" r="5" fill="#4a2c10"/><path d="M84 96 Q100 112 116 96" stroke="#4a2c10" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 178 C52 140 148 140 148 178" fill="#f0a03c"/></svg>'
  );

function OptionFace({ o, forceIcon = false, showLabel = false }) {
  if (o.kind === "emoji") {
    return (
      <span className="opt-wrap">
        <Ill e={o.emoji} img={o.img} className="emoji" forceIcon={forceIcon} />
        {showLabel && o.label && <span className="opt-label">{o.label}</span>}
      </span>
    );
  }
  if (o.kind === "glyph") return <span className={"glyph" + (o.latin ? " latin" : "")}>{o.text}</span>;
  if (o.kind === "swatch") return <span className="swatch" style={{ background: o.hex }} />;
  if (o.kind === "shape")
    return (
      <svg className="shape" viewBox="0 0 100 100" aria-hidden="true">
        <g dangerouslySetInnerHTML={{ __html: SHAPE_SVG[o.shape] }} />
      </svg>
    );
  if (o.kind === "size")
    return (
      <span className="size-stage">
        <span className="size-box" style={{ width: o.w, height: o.h, background: o.color }} />
      </span>
    );
  if (o.kind === "scene")
    return (
      <span className={"scene s-" + o.pos}>
        <span className="crate" />
        <span className="ball" />
      </span>
    );
  if (o.kind === "sayok") return <span className="sayok">✅ {o.label}</span>;
  if (o.kind === "group")
    return (
      <span className="group">
        {Array.from({ length: o.n }, (_, i) => (
          <Ill key={i} e={o.emoji} forceIcon />
        ))}
      </span>
    );
  return null;
}

const pop = {
  hidden: { opacity: 1, scale: 0.98, y: 10 },
  show: (i) => ({
    opacity: 1, scale: 1, y: 0,
    transition: { delay: 0.04 * i, type: "spring", stiffness: 420, damping: 26 },
  }),
};

function TopBar({ onHome, onRepeat, showRepeat, title }) {
  return (
    <div className="topbar">
      <motion.button className="icon" whileTap={{ scale: 0.9 }} onClick={onHome} aria-label={t("رجوع")}>
        <NavIcon name="back" size={22} />
      </motion.button>
      {title ? <span className="topbar-title">{title}</span> : null}
      {showRepeat ? (
        <motion.button className="icon" whileTap={{ scale: 0.9 }} onClick={onRepeat} aria-label={t("اسمع تاني")}>
          <NavIcon name="speaker" size={24} />
        </motion.button>
      ) : (
        <FullScreenButton className="icon" />
      )}
    </div>
  );
}

function Stars({ n }) {
  if (n <= 0) return null;
  const shown = Math.min(n, 12);
  return (
    <div className="stars" aria-label={t("{x} نجمة", { x: n })}>
      {"⭐".repeat(shown)}
      {n > shown ? <span className="stars-more"> +{n - shown}</span> : null}
    </div>
  );
}

function Balloons() {
  const items = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: 4 + Math.random() * 92,
        delay: Math.random() * 0.8,
        dur: 2.4 + Math.random() * 1.8,
        color: ["#ff6b6b", "#ffd166", "#6bd6a0", "#6bb7ff", "#c88bff", "#ff9f43"][i % 6],
        size: 32 + Math.random() * 26,
      })),
    []
  );
  const confetti = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: 5 + Math.random() * 90,
        delay: Math.random() * 0.5,
        dur: 1.8 + Math.random() * 1.2,
        color: ["#ff6b6b", "#ffd166", "#3aa64b", "#2f7fd6", "#ef6ea8", "#f47b20"][i % 6],
        rot: Math.random() * 360,
      })),
    []
  );
  return (
    <div className="balloons" aria-hidden="true">
      {items.map((b) => (
        <motion.span
          key={b.id}
          className="balloon"
          style={{ left: `${b.left}%`, width: b.size, height: b.size * 1.2, background: b.color }}
          initial={{ y: "110vh" }}
          animate={{ y: "-40vh", rotate: [0, 8, -8, 0] }}
          transition={{ duration: b.dur, delay: b.delay, ease: "easeOut" }}
        />
      ))}
      {confetti.map((c) => (
        <motion.span
          key={"c" + c.id}
          className="confetti"
          style={{ left: `${c.left}%`, background: c.color }}
          initial={{ y: "-10vh", rotate: c.rot, opacity: 1 }}
          animate={{ y: "105vh", rotate: c.rot + 540, opacity: [1, 1, 0] }}
          transition={{ duration: c.dur, delay: c.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

function MatchBoard({ q, onComplete, onWrong }) {
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState({});
  const [wrongIds, setWrongIds] = useState([]);
  const [lines, setLines] = useState([]);
  const [dragLine, setDragLine] = useState(null);
  const areaRef = useRef(null);
  const dragRef = useRef(null);
  const doneRef = useRef(done);

  useEffect(() => {
    doneRef.current = done;
  }, [done]);

  const rights = useMemo(() => {
    const a = q.pairs.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }, [q]);

  const chip = useCallback(
    (side, id) =>
      areaRef.current && areaRef.current.querySelector(`.match-card[data-side="${side}"][data-pair="${id}"]`),
    []
  );

  const draw = useCallback(
    (ids) => {
      if (!areaRef.current) return;
      const ar = areaRef.current.getBoundingClientRect();
      const next = ids
        .map((id) => {
          const l = chip("left", id);
          const r = chip("right", id);
          if (!l || !r) return null;
          const lr = l.getBoundingClientRect();
          const rr = r.getBoundingClientRect();
          const lFirst = lr.left <= rr.left;
          return {
            id,
            x1: (lFirst ? lr.right : lr.left) - ar.left,
            y1: lr.top + lr.height / 2 - ar.top,
            x2: (lFirst ? rr.left : rr.right) - ar.left,
            y2: rr.top + rr.height / 2 - ar.top,
          };
        })
        .filter(Boolean);
      setLines(next);
    },
    [chip]
  );

  const attempt = useCallback(
    (sideA, idA, sideB, idB) => {
      if (doneRef.current[idA] || doneRef.current[idB]) return;
      if (idA === idB) {
        const next = { ...doneRef.current, [idA]: true };
        doneRef.current = next;
        setDone(next);
        setSelected(null);
        sfx.correct();
        const pair = q.pairs.find((p) => p.id === idA);
        if (pair && pair.speakKey) say(pair.speakKey, pair.speakText);
        requestAnimationFrame(() => draw(Object.keys(next)));
        if (Object.keys(next).length === q.pairs.length) onComplete();
      } else {
        sfx.wrong();
        setWrongIds([idA, idB]);
        setTimeout(() => setWrongIds([]), 420);
        setSelected(null);
        onWrong();
      }
    },
    [draw, onComplete, onWrong, q.pairs]
  );

  const tap = (side, id) => {
    if (done[id]) return;
    if (!selected) {
      setSelected({ side, id });
      sfx.tap();
      const pair = q.pairs.find((p) => p.id === id);
      if (pair && pair.speakKey) say(pair.speakKey, pair.speakText);
      return;
    }
    if (selected.side === side) {
      setSelected(selected.id === id ? null : { side, id });
      return;
    }
    attempt(selected.side, selected.id, side, id);
  };

  useEffect(() => {
    const move = (e) => {
      const d = dragRef.current;
      if (!d || !areaRef.current) return;
      const ar = areaRef.current.getBoundingClientRect();
      setDragLine({
        x1: d.x1,
        y1: d.y1,
        x2: e.clientX - ar.left,
        y2: e.clientY - ar.top,
      });
    };
    const up = (e) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDragLine(null);
      if (!d) return;
      // elementFromPoint مهم لشاشات اللمس لأن e.target يفضل على الكارت الأول
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const el = hit && hit.closest ? hit.closest(".match-card") : null;
      if (!el) return;
      const side = el.getAttribute("data-side");
      const id = el.getAttribute("data-pair");
      if (!side || !id || side === d.side) return;
      attempt(d.side, d.id, side, id);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [attempt]);

  useEffect(() => {
    if (!areaRef.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => draw(Object.keys(doneRef.current)));
    ro.observe(areaRef.current);
    return () => ro.disconnect();
  }, [draw]);

  const startDrag = (side, id, e) => {
    if (done[id] || !areaRef.current) return;
    const ar = areaRef.current.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      side,
      id,
      x1: r.left + r.width / 2 - ar.left,
      y1: r.top + r.height / 2 - ar.top,
    };
  };

  return (
    <div className="match-area" ref={areaRef}>
      <svg className="match-svg" aria-hidden="true">
        {lines.map((l) => (
          <motion.line
            key={l.id}
            x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.92 }}
            transition={{ duration: 0.25 }}
          />
        ))}
        {dragLine && (
          <line
            className="drag-line"
            x1={dragLine.x1}
            y1={dragLine.y1}
            x2={dragLine.x2}
            y2={dragLine.y2}
          />
        )}
      </svg>
      <div className="match-col">
        {q.pairs.map((p) => (
          <motion.button
            key={"l" + p.id}
            className={
              "match-card" +
              (done[p.id] ? " done" : "") +
              (selected && selected.side === "left" && selected.id === p.id ? " sel" : "") +
              (wrongIds.indexOf(p.id) > -1 ? " wrong" : "")
            }
            data-side="left"
            data-pair={p.id}
            whileTap={{ scale: 0.94 }}
            onPointerDown={(e) => startDrag("left", p.id, e)}
            onClick={() => tap("left", p.id)}
          >
            <OptionFace o={p.left} />
          </motion.button>
        ))}
      </div>
      <div className="match-col">
        {rights.map((p) => (
          <motion.button
            key={"r" + p.id}
            className={
              "match-card" +
              (done[p.id] ? " done" : "") +
              (selected && selected.side === "right" && selected.id === p.id ? " sel" : "") +
              (wrongIds.indexOf(p.id) > -1 ? " wrong" : "") +
              (p.right.shadow ? " shadow" : "")
            }
            data-side="right"
            data-pair={p.id}
            whileTap={{ scale: 0.94 }}
            onPointerDown={(e) => startDrag("right", p.id, e)}
            onClick={() => tap("right", p.id)}
          >
            <OptionFace o={p.right} forceIcon={!!p.right.shadow} />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [level, setLevel] = useState(1);
  const [topic, setTopic] = useState(null);
  const [levelsView, setLevelsView] = useState("levels"); // "levels" | "topics"
  const [q, setQ] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [lastType, setLastType] = useState("");
  const [stars, setStars] = useState(loadStars);
  const [settings, setSettings] = useState(loadSettings);
  const [parentOpen, setParentOpen] = useState(false);
  const [picked, setPicked] = useState(null);
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    setSfxEnabled(settings.sfxEnabled);
  }, [settings.sfxEnabled]);

  // نفس فتحة الاختبار اللي كانت موجودة (window.__app)، بقت بتشوف السؤال الحالي واللغة
  useEffect(() => {
    window.__app = { clipsInfo, audioState, q, screen, language: settings.language };
  }, [q, screen, settings.language]);

  // اللغة: بتتظبط على الصفحة نفسها (dir/lang) وبتسري على الشجرة كلها
  useEffect(() => {
    setLang(settings.language);
  }, [settings.language]);

  const updateSettings = (next) => {
    setSettings(next);
    saveSettings(next);
  };

  // اختصارات للاختبار والمراجعة: ?tab=menu / ?level=2
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get("tab");
    const lv = parseInt(params.get("level") || "0", 10);
    if (t === "levels") {
      setScreen("levels");
    } else if (t) {
      setTab(t);
      setScreen("tab");
    } else if (lv >= 1 && lv <= 6) {
      startLevel(lv);
      const forced = params.get("type");
      if (forced && GENERATORS[forced]) {
        const qq = GENERATORS[forced](lv);
        if (!qq.match) {
          qq.options = qq.options.slice();
          qq.answerIndex = qq.options.findIndex((o) => o.id === qq.answerId);
        }
        setQ(qq);
        setPicked(null);
        setWrongCount(0);
        say(qq.key, fillName(qq.prompt));
      }
    }
    window.__app = { clipsInfo, audioState };
  }, []);

  useEffect(() => {
    probeClips();
    const unlock = () => unlockAudio();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("touchstart", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true });
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const goal = topic ? 8 : CONFIG.levels[level] ? CONFIG.levels[level].goal : 8;
  const totalStars = Object.values(stars).reduce((a, b) => a + b, 0);

  const askQuestion = useCallback((lvl, prevType, correctSoFar, activeTopicId = null) => {
    const next = newQuestion(lvl, prevType, correctSoFar, activeTopicId);
    setQ(next);

    /* حمّل صور السؤال الجاى وإحنا لسه على الحالى */
    try {
      const peek = newQuestion(lvl, next.type, correctSoFar, activeTopicId);
      preloadImages(questionImages(peek));
    } catch (e) {}
    setLastType(next.type);
    setPicked(null);
    setWrongCount(0);
    setToast("");
    if (next.storyKeys) playSequence(next.storyKeys, () => say(next.key, fillName(next.prompt)));
    else say(next.key, fillName(next.prompt));
    return next;
  }, []);

  const startLevel = useCallback(
    (n) => {
      clearTimeout(timer.current);
      stopAll();
      unlockAudio();
      setTopic(null);
      setLevel(n);
      setCorrect(0);
      setWrongCount(0);
      setScreen("game");
      askQuestion(n, "", 0, null);
    },
    [askQuestion]
  );

  const startTopic = useCallback(
    (t) => {
      clearTimeout(timer.current);
      stopAll();
      unlockAudio();
      setTopic(t);
      setLevel(3);
      setCorrect(0);
      setWrongCount(0);
      setScreen("game");
      askQuestion(3, "", 0, t.id);
    },
    [askQuestion]
  );

  const winLevel = useCallback(() => {
    const key = topic ? `topic_${topic.id}` : level;
    const next = { ...stars, [key]: (stars[key] || 0) + 1 };
    setStars(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch (e) {}
    setScreen("win");
    if (topic) {
      say("praise_5", t("شاطر يا {x}! خلصت تمرين {y}", { x: t(CONFIG.childName), y: t(topic.label) }));
    } else {
      say("levelend_" + level, t("شاطر يا {x}! خلصت {y}", { x: t(CONFIG.childName), y: t(LEVEL_NAMES[level]) }));
    }
    sfx.win();
  }, [level, stars, topic]);

  const onCorrect = useCallback(() => {
    sfx.correct();
    if (q) recordStat(q.type, true);
    const idx = Math.floor(Math.random() * PRAISE.length);
    const line = fillName(PRAISE[idx]);
    setToast(line);
    say("praise_" + (idx + 1), line);
    const c = correct + 1;
    setCorrect(c);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (c >= goal) winLevel();
      else askQuestion(level, lastType, c, topic ? topic.id : null);
    }, 1700);
  }, [askQuestion, correct, goal, lastType, level, q, topic, winLevel]);

  const onWrong = useCallback(() => {
    sfx.wrong();
    if (q) recordStat(q.type, false);
    const idx = Math.floor(Math.random() * CORRECTION.length);
    const line = fillName(CORRECTION[idx]);
    setToast(line);
    say("corr_" + (idx + 1), line);
    setWrongCount((w) => w + 1);
  }, [q]);

  const pickOption = (i) => {
    if (!q || picked) return;
    stopSequence();
    sfx.tap();
    if (i === q.answerIndex) {
      setPicked({ i, ok: true });
      onCorrect();
    } else {
      setPicked({ i, ok: false });
      onWrong();
      setTimeout(() => setPicked(null), 520);
    }
  };

  const matchComplete = useCallback(() => {
    if (q) recordStat(q.type, true);
    setToast(fillName(MATCH_DONE));
    say("match_done", fillName(MATCH_DONE));
    const c = correct + 1;
    setCorrect(c);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (c >= goal) winLevel();
      else askQuestion(level, lastType, c, topic ? topic.id : null);
    }, 1900);
  }, [askQuestion, correct, goal, lastType, level, q, topic, winLevel]);

  const photoSrc = settings.customPhoto || "./assets/photo.jpg";
  const showDock = screen !== "game" && screen !== "win";
  const activeDock = screen === "home" ? "home" : screen === "levels" ? "levels" : tab || "home";

  const navigateDock = (id) => {
    clearTimeout(timer.current);
    stopAll();
    if (id === "home") {
      setScreen("home");
    } else if (id === "levels") {
      setScreen("levels");
    } else {
      setTab(id);
      setScreen("tab");
    }
  };

  return (
    <VisualModeContext.Provider value={{ realistic: settings.realisticImages }}>
      <div className={"app" + (showDock ? " has-dock" : "")}>
        <div className="bg-blobs" aria-hidden="true">
          <span className="blob b1" />
          <span className="blob b2" />
        </div>
        <AnimatePresence mode="wait">
          {screen === "home" && (
            <motion.section key="home" className="screen home screen-in">
              <button
                className="parent-btn"
                onClick={() => {
                  sfx.tap();
                  setParentOpen(true);
                }}
                aria-label={t("ركن ولي الأمر")}
                title={t("ركن ولي الأمر")}
              >
                <NavIcon name="settings" size={24} />
              </button>
              <FullScreenButton />
              <h1 className="title">{BRAND}</h1>
              <motion.button
                className="photo"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  unlockAudio();
                  say("greet", CONFIG.greeting);
                  setScreen("levels");
                }}
                aria-label={t("صورة")}
              >
                <img
                  src={photoSrc}
                  alt=""
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_AVATAR) e.currentTarget.src = FALLBACK_AVATAR;
                  }}
                />
              </motion.button>
              <motion.button
                className="cta"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  unlockAudio();
                  sfx.tap();
                  say("greet", CONFIG.greeting);
                  setScreen("levels");
                }}
              >
                {t(CONFIG.greeting)}
              </motion.button>
              <Stars n={totalStars} />
              <div className="home-grid">
                {[
                  { id: "levels", label: "التمارين", sub: "٦ مستويات ومواضيع", icon: "levels", color: "#ff6b6b" },
                  { id: "hands", label: "شغل بإيدك", sub: t("١٢ نشاط بإيد {x}", { x: kid() }), icon: "sorting", color: "#7a9e3a" },
                  { id: "games", label: "الألعاب والبازل", sub: "بازل وذاكرة وتلوين", icon: "games", color: "#8a54d6" },
                  { id: "daily", label: t("حياة {x}", { x: kid() }), sub: "وضوء وصلاة وترتيب", icon: "daily", color: "#f08c2b" },
                  { id: "menu", label: "المنيو", sub: "فطار وغدا وعشا وحلو", icon: "menu", color: "#3aa64b" },
                  { id: "quran", label: "القرآن", sub: "تلاوة من قناة داوود", icon: "quran", color: "#2a9d8f" },
                  { id: "know", label: "معرفة", sub: "موضوعات الحضانة", icon: "levels", color: "#8a54d6" },
                ].map((c) => (
                  <motion.button
                    key={c.id}
                    className="home-tile"
                    style={{ "--tile-color": c.color }}
                    whileTap={{ scale: 0.94 }}
                    onClick={() => {
                      sfx.tap();
                      unlockAudio();
                      if (c.id === "know") setScreen("know");
                      else if (c.id === "hands") setScreen("hands");
                      else navigateDock(c.id);
                    }}
                  >
                    <span className="home-tile-icon"><NavIcon name={c.icon} size={34} /></span>
                    <span className="home-tile-title">{t(c.label)}</span>
                    <span className="home-tile-sub">{t(c.sub)}</span>
                  </motion.button>
                ))}
              </div>
            </motion.section>
          )}

          {screen === "know" && (
            <KnowledgeScreen key="know" onExit={() => setScreen("home")} />
          )}
          {screen === "hands" && (
            <HandsScreen key="hands" onExit={() => setScreen("home")} />
          )}
          {screen === "levels" && (
            <motion.section key="levels" className="screen screen-in">
              <TopBar onHome={() => setScreen("home")} />
              <div className="seg-tabs" role="tablist">
                <button
                  role="tab"
                  aria-selected={levelsView === "levels"}
                  className={"seg-btn" + (levelsView === "levels" ? " on" : "")}
                  onClick={() => {
                    sfx.tap();
                    setLevelsView("levels");
                  }}
                >
                  {t("المستويات (١–٦)")}
                </button>
                <button
                  role="tab"
                  aria-selected={levelsView === "topics"}
                  className={"seg-btn" + (levelsView === "topics" ? " on" : "")}
                  onClick={() => {
                    sfx.tap();
                    setLevelsView("topics");
                  }}
                >
                  {t("تمرين حسب الموضوع")}
                </button>
              </div>

              {levelsView === "levels" ? (
                <div className="levels">
                  {[1, 2, 3, 4, 5, 6].map((n, i) => (
                    <motion.button
                      key={n}
                      custom={i}
                      variants={pop}
                      initial="hidden"
                      animate="show"
                      whileTap={{ scale: 0.96 }}
                      className={"level l" + n}
                      onClick={() => {
                        sfx.tap();
                        startLevel(n);
                      }}
                    >
                      <span className="badge">{n}</span>
                      <span className="level-text">
                        <span className="level-name">{LEVEL_NAMES[n]}</span>
                        <span className="level-hint">{LEVEL_HINTS[n]}</span>
                      </span>
                      <span className="level-stars">
                        {stars[n] ? "⭐".repeat(Math.min(stars[n], 5)) : t("لسه")}
                      </span>
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="topics-grid">
                  {TOPIC_MODES.map((tp, i) => (
                    <motion.button
                      key={tp.id}
                      custom={i}
                      variants={pop}
                      initial="hidden"
                      animate="show"
                      whileTap={{ scale: 0.95 }}
                      className="topic-card"
                      style={{ "--topic-color": tp.color }}
                      onClick={() => {
                        sfx.tap();
                        startTopic(tp);
                      }}
                    >
                      <span className="topic-pic">
                        <Ill e={tp.icon} img={tp.img} />
                      </span>
                      <span className="topic-label">{t(tp.label)}</span>
                      {stars[`topic_${tp.id}`] ? (
                        <span className="topic-stars">{"⭐".repeat(Math.min(stars[`topic_${tp.id}`], 5))}</span>
                      ) : null}
                    </motion.button>
                  ))}
                </div>
              )}
            </motion.section>
          )}

          {screen === "game" && q && (
            <motion.section key="game" className="screen game screen-in">
              <TopBar
                onHome={() => {
                  clearTimeout(timer.current);
                  stopAll();
                  setScreen("levels");
                }}
                title={t(topic ? topic.label : LEVEL_NAMES[level])}
                showRepeat
                onRepeat={() => {
                  if (q.storyKeys) playSequence(q.storyKeys, () => say(q.key, fillName(q.prompt)));
                  else say(q.key, fillName(q.prompt));
                }}
              />
              <div className="dots">
                {Array.from({ length: goal }, (_, i) => (
                  <span key={i} className={"dot" + (i < correct ? " done" : "")} />
                ))}
              </div>
              <p className="prompt">{fillName(q.prompt)}</p>
              {q.board && q.board.kind === "items" && (
                <div className="board">
                  {Array.from({ length: q.board.n }, (_, i) => (
                    <span key={i} className={q.board.big ? "board-item big" : "board-item"}>
                      <Ill e={q.board.emoji} forceIcon={!q.board.big} />
                    </span>
                  ))}
                </div>
              )}
              {q.board && q.board.kind === "say" && (
                <div className="board">
                  <span className="board-item big say-pulse">
                    <Ill e={q.board.emoji} forceIcon />
                  </span>
                </div>
              )}
              {q.board && q.board.kind === "story" && (
                <div className="story">
                  {q.board.lines.map((l, i) => (
                    <span key={i} className="story-line">{l}</span>
                  ))}
                  <motion.button className="story-btn" whileTap={{ scale: 0.95 }} onClick={() => playSequence(q.storyKeys)}>
                    {t("🔊 اسمع القصة")}
                  </motion.button>
                </div>
              )}
              {q.match ? (
                <MatchBoard q={q} onComplete={matchComplete} onWrong={onWrong} />
              ) : (
                <div className={"options cols-" + Math.min(4, q.options.length)}>
                  {q.options.map((o, i) => {
                    const st = picked && picked.i === i ? (picked.ok ? " right" : " wrong") : "";
                    const hintGlow = !picked && wrongCount >= 2 && i === q.answerIndex ? " hint-glow" : "";
                    const showLabel = settings.showLabelsAfterAnswer && picked && picked.ok && picked.i === i;
                    return (
                      <motion.button
                        key={o.id}
                        custom={i}
                        variants={pop}
                        initial="hidden"
                        animate="show"
                        whileTap={{ scale: 0.955 }}
                        className={"card" + st + hintGlow}
                        onClick={() => pickOption(i)}
                      >
                        <OptionFace o={o} showLabel={showLabel} />
                      </motion.button>
                    );
                  })}
                </div>
              )}
              <AnimatePresence>
                {toast && (
                  <motion.div
                    className="toast"
                    initial={{ opacity: 0, y: 14, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8 }}
                  >
                    {toast}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.section>
          )}

          {screen === "tab" && (
            <motion.section key="tab" className="screen tabpage-wrap screen-in">
              {tab === "menu" && <MenuTab />}
              {tab === "daily" && <DailyTab />}
              {tab === "quran" && <QuranTab />}
              {tab === "games" && <GamesTab />}
              {tab === "social" && <MediaTab kind="social" onExit={() => setScreen("home")} />}
              {tab === "clay" && <MediaTab kind="clay" onExit={() => setScreen("home")} />}
            </motion.section>
          )}

          {screen === "win" && (
            <motion.section key="win" className="screen win screen-in">
              <Balloons />
              <motion.div
                className="win-card"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 320, damping: 22 }}
              >
                <div className="win-star"><Ill e="⭐" forceIcon /></div>
                <h2 className="h2">{t("شاطر يا {x}!", { x: kid() })}</h2>
                <p className="win-sub">
                  {t("خلصت {x} وخدت نجمة. عندك {n} نجمة", {
                    x: topic ? t("تمرين {x}", { x: t(topic.label) }) : t(LEVEL_NAMES[level]),
                    n: totalStars,
                  })}
                </p>
                <div className="win-actions">
                  {!topic && level < 6 && (
                    <motion.button className="cta" whileTap={{ scale: 0.95 }} onClick={() => startLevel(level + 1)}>
                      {t("المستوى اللي بعده")}
                    </motion.button>
                  )}
                  <motion.button
                    className="cta ghost-cta"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => (topic ? startTopic(topic) : startLevel(level))}
                  >
                    {t("تاني")}
                  </motion.button>
                  <motion.button className="cta ghost-cta" whileTap={{ scale: 0.95 }} onClick={() => setScreen("levels")}>
                    {t(topic ? "المواضيع" : "المستويات")}
                  </motion.button>
                </div>
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        {showDock && <BottomNav active={activeDock} onPick={navigateDock} />}

        <AnimatePresence>
          {parentOpen && (
            <ParentModal
              settings={settings}
              onUpdateSettings={updateSettings}
              totalStars={totalStars}
              onResetStars={() => {
                setStars({});
                try {
                  localStorage.removeItem(STORE);
                } catch (e) {}
              }}
              onClose={() => setParentOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </VisualModeContext.Provider>
  );
}
