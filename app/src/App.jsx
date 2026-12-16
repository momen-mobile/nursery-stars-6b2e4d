import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { newQuestion, GENERATORS } from "./game.js";
import { CONFIG, LEVEL_NAMES, LEVEL_HINTS, PRAISE, CORRECTION, MATCH_DONE, SHAPE_SVG } from "./content.js";
import { say, playSequence, stopAll, unlockAudio, probeClips, sfx, clipsInfo, audioState } from "./audio.js";
import { TabBar, MenuTab, DailyTab, QuranTab } from "./tabs.jsx";
import Ill from "./Ill.jsx";

const STORE = "tamim-stars-v2";
const loadStars = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}") || {};
  } catch (e) {
    return {};
  }
};

function OptionFace({ o }) {
  if (o.kind === "emoji") return <Ill e={o.emoji} className="emoji" />;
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
          <Ill key={i} e={o.emoji} />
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

const screenMotion = {
  initial: { opacity: 0, y: 16, scale: 0.985 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -12, scale: 0.99 },
  transition: { duration: 0.26, ease: [0.2, 0.9, 0.3, 1.1] },
};

function TopBar({ onHome, onRepeat, showRepeat }) {
  return (
    <div className="topbar">
      <motion.button className="icon" whileTap={{ scale: 0.9 }} onClick={onHome} aria-label="رجوع">⌂</motion.button>
      {showRepeat ? (
        <motion.button className="icon" whileTap={{ scale: 0.9 }} onClick={onRepeat} aria-label="اسمع تاني">🔊</motion.button>
      ) : (
        <span className="icon ghost" />
      )}
    </div>
  );
}

function Stars({ n }) {
  return <div className="stars">{"⭐".repeat(Math.max(0, n))}</div>;
}

function Balloons() {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: 4 + Math.random() * 92,
        delay: Math.random() * 0.8,
        dur: 2.4 + Math.random() * 1.8,
        color: ["#ff6b6b", "#ffd166", "#6bd6a0", "#6bb7ff", "#c88bff", "#ff9f43"][i % 6],
        size: 34 + Math.random() * 26,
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
    </div>
  );
}

function MatchBoard({ q, onComplete, onWrong }) {
  const [selected, setSelected] = useState(null);
  const [done, setDone] = useState({});
  const [wrongIds, setWrongIds] = useState([]);
  const [lines, setLines] = useState([]);
  const areaRef = useRef(null);
  const dragRef = useRef(null);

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

  const chip = (side, id) =>
    areaRef.current && areaRef.current.querySelector(`.match-card[data-side="${side}"][data-pair="${id}"]`);

  const draw = (ids) => {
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
  };

  const attempt = (sideA, idA, sideB, idB) => {
    if (done[idA] || done[idB]) return;
    if (idA === idB) {
      const next = { ...done, [idA]: true };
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
  };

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
    const up = (e) => {
      const d = dragRef.current;
      dragRef.current = null;
      if (!d) return;
      const el = e.target && e.target.closest ? e.target.closest(".match-card") : null;
      if (!el) return;
      const side = el.getAttribute("data-side");
      const id = el.getAttribute("data-pair");
      if (side === d.side) return;
      attempt(d.side, d.id, side, id);
    };
    window.addEventListener("pointerup", up);
    return () => window.removeEventListener("pointerup", up);
  });

  return (
    <div className="match-area" ref={areaRef}>
      <svg className="match-svg" aria-hidden="true">
        {lines.map((l) => (
          <motion.line
            key={l.id}
            x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.9 }}
            transition={{ duration: 0.25 }}
          />
        ))}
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
            onPointerDown={() => (dragRef.current = { side: "left", id: p.id })}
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
            onPointerDown={() => (dragRef.current = { side: "right", id: p.id })}
            onClick={() => tap("right", p.id)}
          >
            <OptionFace o={p.right} />
          </motion.button>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [level, setLevel] = useState(1);
  const [q, setQ] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [lastType, setLastType] = useState("");
  const [stars, setStars] = useState(loadStars);
  const [picked, setPicked] = useState(null);
  const [toast, setToast] = useState("");
  const [tab, setTab] = useState(null);
  const timer = useRef(null);

  // اختصارات للاختبار والمراجعة: ?tab=menu / ?level=2
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get("tab");
    const lv = parseInt(params.get("level") || "0", 10);
    if (t) {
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
        say(qq.key, qq.prompt);
      }
    }
    // أدوات للمراجعة والاختبار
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

  const goal = CONFIG.levels[level] ? CONFIG.levels[level].goal : 8;
  const totalStars = Object.values(stars).reduce((a, b) => a + b, 0);

  const askQuestion = useCallback((lvl, prevType, correctSoFar) => {
    const next = newQuestion(lvl, prevType, correctSoFar);
    setQ(next);
    setLastType(next.type);
    setPicked(null);
    setToast("");
    if (next.storyKeys) playSequence(next.storyKeys, () => say(next.key, next.prompt));
    else say(next.key, next.prompt);
    return next;
  }, []);

  const startLevel = useCallback(
    (n) => {
      stopAll();
      unlockAudio();
      setLevel(n);
      setCorrect(0);
      setScreen("game");
      askQuestion(n, "", 0);
    },
    [askQuestion]
  );

  const winLevel = useCallback(() => {
    const next = { ...stars, [level]: (stars[level] || 0) + 1 };
    setStars(next);
    try {
      localStorage.setItem(STORE, JSON.stringify(next));
    } catch (e) {}
    setScreen("win");
    say("levelend_" + level, `شاطر يا ${CONFIG.childName}! خلصت ${LEVEL_NAMES[level]}`);
    sfx.win();
  }, [level, stars]);

  const onCorrect = useCallback(() => {
    sfx.correct();
    const line = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    setToast(line);
    say("praise_" + (PRAISE.indexOf(line) + 1), line);
    const c = correct + 1;
    setCorrect(c);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (c >= goal) winLevel();
      else askQuestion(level, lastType, c);
    }, 1700);
  }, [askQuestion, correct, goal, lastType, level, winLevel]);

  const onWrong = useCallback(() => {
    sfx.wrong();
    const line = CORRECTION[0];
    setToast(line);
    say("corr_1", line);
  }, []);

  const pickOption = (i) => {
    if (!q || picked) return;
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
    setToast(MATCH_DONE);
    say("match_done", MATCH_DONE);
    const c = correct + 1;
    setCorrect(c);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (c >= goal) winLevel();
      else askQuestion(level, lastType, c);
    }, 1900);
  }, [askQuestion, correct, goal, lastType, level, winLevel]);

  return (
    <div className="app">
      <div className="bg-blobs" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
      </div>
      <AnimatePresence mode="wait">
        {screen === "home" && (
          <motion.section key="home" className="screen home screen-in" >
            <h1 className="title">يلا نتعلم</h1>
            <motion.button
              className="photo"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                unlockAudio();
                say("greet", CONFIG.greeting);
                setScreen("levels");
              }}
              aria-label="صورة"
            >
              <img src="./assets/photo.jpg" alt="" />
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
              {CONFIG.greeting}
            </motion.button>
            <Stars n={totalStars} />
            <TabBar
              onPick={(id) => {
                if (id === "levels") setScreen("levels");
                else {
                  setTab(id);
                  setScreen("tab");
                }
              }}
            />
          </motion.section>
        )}

        {screen === "levels" && (
          <motion.section key="levels" className="screen screen-in" >
            <TopBar onHome={() => setScreen("home")} />
            <h2 className="h2">اختار المستوى</h2>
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
                  <span className="level-stars">{stars[n] ? "⭐".repeat(stars[n]) : "لسه"}</span>
                </motion.button>
              ))}
            </div>
          </motion.section>
        )}

        {screen === "game" && q && (
          <motion.section key="game" className="screen game screen-in" >
            <TopBar
              onHome={() => {
                stopAll();
                setScreen("levels");
              }}
              showRepeat
              onRepeat={() => say(q.key, q.prompt)}
            />
            <div className="dots">
              {Array.from({ length: goal }, (_, i) => (
                <span key={i} className={"dot" + (i < correct ? " done" : "")} />
              ))}
            </div>
            <p className="prompt">{q.prompt}</p>
            {q.board && q.board.kind === "items" && (
              <div className="board">
                {Array.from({ length: q.board.n }, (_, i) => (
                  <span key={i} className={q.board.big ? "board-item big" : "board-item"}>
                    <Ill e={q.board.emoji} />
                  </span>
                ))}
              </div>
            )}
            {q.board && q.board.kind === "story" && (
              <div className="story">
                {q.board.lines.map((l, i) => (
                  <span key={i} className="story-line">{l}</span>
                ))}
                <motion.button className="story-btn" whileTap={{ scale: 0.95 }} onClick={() => playSequence(q.storyKeys)}>
                  🔊 اسمع القصة
                </motion.button>
              </div>
            )}
            {q.match ? (
              <MatchBoard q={q} onComplete={matchComplete} onWrong={onWrong} />
            ) : (
              <div className={"options cols-" + Math.min(4, q.options.length)}>
                {q.options.map((o, i) => {
                  const st = picked && picked.i === i ? (picked.ok ? " right" : " wrong") : "";
                  return (
                    <motion.button
                      key={o.id}
                      custom={i}
                      variants={pop}
                      initial="hidden"
                      animate="show"
                      whileTap={{ scale: 0.955 }}
                      className={"card" + st}
                      onClick={() => pickOption(i)}
                    >
                      <OptionFace o={o} />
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
          <motion.section key="tab" className="screen tabpage-wrap screen-in" >
            <div className="topbar">
              <motion.button className="icon" whileTap={{ scale: 0.9 }} onClick={() => setScreen("home")} aria-label="رجوع">
                ⌂
              </motion.button>
              <span className="icon ghost" />
            </div>
            {tab === "menu" && <MenuTab />}
            {tab === "daily" && <DailyTab />}
            {tab === "quran" && <QuranTab />}
          </motion.section>
        )}

        {screen === "win" && (
          <motion.section key="win" className="screen win screen-in" >
            <Balloons />
            <motion.div
              className="win-card"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 320, damping: 22 }}
            >
              <div className="win-star"><Ill e="⭐" /></div>
              <h2 className="h2">شاطر يا {CONFIG.childName}!</h2>
              <p className="win-sub">
                خلصت {LEVEL_NAMES[level]} وخدت نجمة. عندك {totalStars} نجمة
              </p>
              <div className="win-actions">
                {level < 6 && (
                  <motion.button className="cta" whileTap={{ scale: 0.95 }} onClick={() => startLevel(level + 1)}>
                    المستوى اللي بعده
                  </motion.button>
                )}
                <motion.button className="cta ghost-cta" whileTap={{ scale: 0.95 }} onClick={() => startLevel(level)}>
                  تاني
                </motion.button>
                <motion.button className="cta ghost-cta" whileTap={{ scale: 0.95 }} onClick={() => setScreen("levels")}>
                  المستويات
                </motion.button>
              </div>
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
