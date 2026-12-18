import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ANIMALS, COLORS, CONFIG, JOBS, NUM_WORDS, PRAISE } from "./content.js";
import { say, sfx, stopAll, unlockAudio } from "./audio.js";
import { NavIcon } from "./NavIcons.jsx";
import Ill from "./Ill.jsx";
import { t } from "./i18n.js";

const PUZZLE_PICS = [
  { id: "lion", name: "الأسد", src: "./assets/img/animals/lion.jpg" },
  { id: "cat", name: "القطة", src: "./assets/img/animals/cat.jpg" },
  { id: "dog", name: "الكلب", src: "./assets/img/animals/dog.jpg" },
  { id: "elephant", name: "الفيل", src: "./assets/img/animals/elephant.jpg" },
  { id: "duck", name: "البطة", src: "./assets/img/animals/duck.jpg" },
  { id: "car", name: "العربية", src: "./assets/img/objects/car.jpg" },
  { id: "airplane", name: "الطيارة", src: "./assets/img/objects/airplane.jpg" },
  { id: "apple", name: "التفاحة", src: "./assets/img/objects/apple.jpg" },
  { id: "doctor", name: "الدكتور", src: "./assets/img/jobs/doctor.jpg" },
  { id: "firefighter", name: "رجل المطافي", src: "./assets/img/jobs/firefighter.jpg" },
];

function shuffleArr(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i];
    a[i] = a[j];
    a[j] = t;
  }
  return a;
}

function makeShuffledOrder(n) {
  const solved = Array.from({ length: n }, (_, i) => i);
  let res = shuffleArr(solved);
  let tries = 0;
  while (res.every((v, i) => v === i) && tries++ < 15) {
    res = shuffleArr(solved);
  }
  return res;
}

/* ==================== 1. لعبة البازل ==================== */
function PuzzleGame({ onBack }) {
  const [picIdx, setPicIdx] = useState(0);
  const [grid, setGrid] = useState(2); // 2x2 سهل، 3x3 بطل
  const [tiles, setTiles] = useState(() => makeShuffledOrder(4));
  const [selected, setSelected] = useState(null);
  const [peek, setPeek] = useState(false);
  const [solved, setSolved] = useState(false);

  const pic = PUZZLE_PICS[picIdx];

  const reset = (nextGrid = grid, nextPicIdx = picIdx) => {
    setGrid(nextGrid);
    setPicIdx(nextPicIdx);
    setTiles(makeShuffledOrder(nextGrid * nextGrid));
    setSelected(null);
    setSolved(false);
  };

  const tapTile = (idx) => {
    if (solved) return;
    sfx.tap();
    if (selected === null) {
      setSelected(idx);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const next = tiles.slice();
    const tmp = next[selected];
    next[selected] = next[idx];
    next[idx] = tmp;
    setTiles(next);
    setSelected(null);
    if (next.every((v, i) => v === i)) {
      setSolved(true);
      sfx.win();
      const line = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      say("praise_1", t("{line}! ركّبت صورة {x}", { line: t(line), x: t(pic.name) }));
    }
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("لعبة البازل — {x}", { x: t(pic.name) })}</h2>
        <button className="icon" onClick={() => setPeek((v) => !v)} aria-label={t("شوف الصورة")} title={t("شوف الصورة")}>👁️</button>
      </div>

      <div className="puzzle-bar">
        <button className={"mode-pill" + (grid === 2 ? " on" : "")} onClick={() => reset(2, picIdx)}>{t("سهل (٤ قطع)")}</button>
        <button className={"mode-pill" + (grid === 3 ? " on" : "")} onClick={() => reset(3, picIdx)}>{t("بطل (٩ قطع)")}</button>
        <button className="mode-pill" onClick={() => reset(grid, (picIdx + 1) % PUZZLE_PICS.length)}>{t("🔄 صورة تانية")}</button>
      </div>

      {peek && (
        <div className="puzzle-peek">
          <img src={pic.src} alt={t(pic.name)} />
        </div>
      )}

      <p className="hint" style={{ textAlign: "center" }}>
        {solved ? t("برافو يا {x}! خلّصت الصورة 🎉", { x: t(CONFIG.childName) }) : t("دوس على قطعتين عشان تبدّل مكانهم وتركّب الصورة")}
      </p>

      <div className="puzzle-board" style={{ gridTemplateColumns: `repeat(${grid}, 1fr)` }}>
        {tiles.map((pieceId, idx) => {
          const row = Math.floor(pieceId / grid);
          const col = pieceId % grid;
          const bgPosX = grid === 1 ? 0 : (col / (grid - 1)) * 100;
          const bgPosY = grid === 1 ? 0 : (row / (grid - 1)) * 100;
          const isRight = pieceId === idx;
          return (
            <motion.button
              key={idx}
              layout
              whileTap={{ scale: 0.94 }}
              className={"puzzle-tile" + (selected === idx ? " sel" : "") + (solved ? " done" : isRight ? " right-pos" : "")}
              style={{
                backgroundImage: `url("${pic.src}")`,
                backgroundSize: `${grid * 100}% ${grid * 100}%`,
                backgroundPosition: `${bgPosX}% ${bgPosY}%`,
              }}
              onClick={() => tapTile(idx)}
              aria-label={t("قطعة {x}", { x: idx + 1 })}
            />
          );
        })}
      </div>

      {solved && (
        <motion.button
          className="cta"
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          onClick={() => reset(grid, (picIdx + 1) % PUZZLE_PICS.length)}
        >
          {t("الصورة اللي بعدها ➡️")}
        </motion.button>
      )}
    </div>
  );
}

/* ==================== 2. لعبة الذاكرة ==================== */
function MemoryGame({ onBack }) {
  const [pairCount, setPairCount] = useState(3); // 3 أزواج (6 كروت) أو 6 أزواج (12 كارت)
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState({});
  const [won, setWon] = useState(false);

  const setup = (cnt = pairCount) => {
    setPairCount(cnt);
    const pool = shuffleArr(ANIMALS).slice(0, cnt);
    const deck = shuffleArr(
      pool.flatMap((a) => [
        { uid: a.id + "-1", id: a.id, name: a.name, emoji: a.emoji },
        { uid: a.id + "-2", id: a.id, name: a.name, emoji: a.emoji },
      ])
    );
    setCards(deck);
    setFlipped([]);
    setMatched({});
    setWon(false);
  };

  useEffect(() => {
    setup(3);
  }, []);

  const tapCard = (idx) => {
    const c = cards[idx];
    if (!c || matched[c.id] || flipped.includes(idx) || flipped.length >= 2) return;
    sfx.tap();
    const nextFlip = [...flipped, idx];
    setFlipped(nextFlip);
    if (nextFlip.length === 2) {
      const [i1, i2] = nextFlip;
      const a = cards[i1];
      const b = cards[i2];
      if (a.id === b.id) {
        const nextM = { ...matched, [a.id]: true };
        setMatched(nextM);
        setFlipped([]);
        sfx.correct();
        say("q_aname_" + a.id, a.name);
        if (Object.keys(nextM).length === pairCount) {
          setWon(true);
          setTimeout(() => {
            sfx.win();
            say("praise_5", t("شاطر يا {x}! لقيت كل الكروت", { x: t(CONFIG.childName) }));
          }, 450);
        }
      } else {
        setTimeout(() => setFlipped([]), 800);
      }
    }
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("لعبة الذاكرة")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="puzzle-bar">
        <button className={"mode-pill" + (pairCount === 3 ? " on" : "")} onClick={() => setup(3)}>{t("سهل (٦ كروت)")}</button>
        <button className={"mode-pill" + (pairCount === 6 ? " on" : "")} onClick={() => setup(6)}>{t("بطل (١٢ كارت)")}</button>
      </div>
      <p className="hint" style={{ textAlign: "center" }}>
        {won ? t("برافو يا {x}! ذاكرتك قوية ⭐", { x: t(CONFIG.childName) }) : t("اقلب الكروت ولاقي كل اتنين شبه بعض")}
      </p>
      <div className={"mem-grid " + (pairCount === 6 ? "g4" : "g3")}>
        {cards.map((c, idx) => {
          const open = matched[c.id] || flipped.includes(idx);
          return (
            <motion.button
              key={c.uid}
              whileTap={{ scale: 0.94 }}
              className={"mem-card" + (open ? " open" : "") + (matched[c.id] ? " done" : "")}
              onClick={() => tapCard(idx)}
            >
              {open ? <Ill e={c.emoji} /> : <span className="mem-q">؟</span>}
            </motion.button>
          );
        })}
      </div>
      {won && (
        <button className="cta" onClick={() => setup(pairCount)}>{t("العب تاني 🔁")}</button>
      )}
    </div>
  );
}

/* ==================== 3. لعبة فرقعة البالونات ==================== */
function BalloonPopGame({ onBack }) {
  const [score, setScore] = useState(0);
  const [target, setTarget] = useState(1);
  const [balloons, setBalloons] = useState([]);
  const [poppedId, setPoppedId] = useState(null);

  const nextRound = () => {
    const nums = shuffleArr([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 6);
    const want = nums[Math.floor(Math.random() * nums.length)];
    const cols = ["#ff6b6b", "#4cc9f0", "#ffd166", "#6bd6a0", "#b98ef0", "#ff9f43"];
    setTarget(want);
    setBalloons(nums.map((n, i) => ({ id: `${want}-${n}-${i}`, n, color: cols[i % cols.length] })));
    setPoppedId(null);
    say("q_num_" + want, t("دوس على رقم {x}", { x: t(NUM_WORDS[want]) }));
  };

  useEffect(() => {
    nextRound();
  }, []);

  const popBalloon = (b) => {
    if (poppedId) return;
    if (b.n === target) {
      setPoppedId(b.id);
      sfx.correct();
      setScore((s) => s + 1);
      say("praise_" + (1 + (score % PRAISE.length)), PRAISE[score % PRAISE.length]);
      setTimeout(nextRound, 1100);
    } else {
      sfx.wrong();
    }
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("فرقع البالونة (⭐ {x})", { x: score })}</h2>
        <button className="icon" onClick={() => say("q_num_" + target, t("دوس على رقم {x}", { x: t(NUM_WORDS[target]) }))} aria-label={t("اسمع تاني")}>
          <NavIcon name="speaker" size={24} />
        </button>
      </div>
      <p className="prompt">{t("فرقع البالونة اللي عليها رقم {x}!", { x: t(NUM_WORDS[target]) })}</p>
      <div className="balloon-stage">
        {balloons.map((b, i) => (
          <motion.button
            key={b.id}
            className={"pop-balloon" + (poppedId === b.id ? " burst" : "")}
            style={{ background: b.color }}
            animate={poppedId === b.id ? { scale: [1, 1.35, 0], opacity: [1, 1, 0] } : { y: [0, -10, 0] }}
            transition={poppedId === b.id ? { duration: 0.35 } : { duration: 2 + (i % 3) * 0.4, repeat: Infinity, ease: "easeInOut" }}
            whileTap={{ scale: 0.9 }}
            onClick={() => popBalloon(b)}
          >
            <span>{b.n}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 4. سبورة التلوين والرسم ==================== */
const DRAW_COLORS = ["#e23b3b", "#f47b20", "#f7c31c", "#3aa64b", "#2f7fd6", "#8a54d6", "#ef6ea8", "#4a2c10"];

function DrawingGame({ onBack }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const [color, setColor] = useState(DRAW_COLORS[0]);
  const [size, setSize] = useState(12);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    c.width = Math.max(300, Math.floor(rect.width));
    c.height = Math.max(280, Math.floor(rect.height));
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
  }, []);

  const getPos = (e) => {
    const c = canvasRef.current;
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  const onDown = (e) => {
    drawingRef.current = true;
    const ctx = canvasRef.current.getContext("2d");
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = size;
    ctx.lineTo(p.x + 0.1, p.y + 0.1);
    ctx.stroke();
  };

  const onMove = (e) => {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const p = getPos(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const onUp = () => {
    drawingRef.current = false;
  };

  const clearBoard = () => {
    sfx.tap();
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("سبورة الرسم والتلوين")}</h2>
        <button className="mini-btn danger" onClick={clearBoard}>{t("مسح 🧹")}</button>
      </div>
      <div className="draw-tools">
        <div className="draw-colors">
          {DRAW_COLORS.map((c) => (
            <button
              key={c}
              className={"swatch-dot" + (color === c ? " on" : "")}
              style={{ background: c }}
              onClick={() => {
                sfx.tap();
                setColor(c);
              }}
              aria-label={t("لون")}
            />
          ))}
        </div>
        <div className="draw-sizes">
          {[8, 16, 26].map((s) => (
            <button
              key={s}
              className={"mode-pill" + (size === s ? " on" : "")}
              onClick={() => setSize(s)}
            >
              {t(s === 8 ? "رفيع" : s === 16 ? "وسط" : "تخين")}
            </button>
          ))}
        </div>
      </div>
      <canvas
        ref={canvasRef}
        className="draw-canvas"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerLeave={onUp}
      />
    </div>
  );
}

/* ==================== 5. بيانو الموسيقى وأصوات الحيوانات ==================== */
const NOTES = [
  { name: "دو", freq: 261.63, color: "#ff6b6b" },
  { name: "ري", freq: 293.66, color: "#ff9f43" },
  { name: "مي", freq: 329.63, color: "#ffd166" },
  { name: "فا", freq: 349.23, color: "#6bd6a0" },
  { name: "صول", freq: 392.0, color: "#4cc9f0" },
  { name: "لا", freq: 440.0, color: "#5e7ce2" },
  { name: "سي", freq: 493.88, color: "#a569bd" },
  { name: "دو", freq: 523.25, color: "#ef6ea8" },
];

function PianoGame({ onBack }) {
  const ctxRef = useRef(null);
  const playNote = (freq) => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!ctxRef.current && AC) ctxRef.current = new AC();
      const ctx = ctxRef.current;
      if (!ctx) return;
      if (ctx.state === "suspended") ctx.resume();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      g.gain.setValueAtTime(0.001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
      osc.connect(g).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.58);
    } catch (e) {}
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("بيانو وأصوات الحيوانات")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="piano-keys">
        {NOTES.map((n, i) => (
          <motion.button
            key={i}
            className="piano-key"
            style={{ background: n.color }}
            whileTap={{ scale: 0.92, y: 4 }}
            onPointerDown={() => playNote(n.freq)}
          >
            <span>{t(n.name)}</span>
          </motion.button>
        ))}
      </div>
      <h3 className="h3">{t("اسمع الحيوانات")}</h3>
      <div className="soundboard-grid">
        {ANIMALS.slice(0, 12).map((a) => (
          <motion.button
            key={a.id}
            className="sound-card"
            whileTap={{ scale: 0.94 }}
            onClick={() => {
              unlockAudio();
              say("q_asound_" + a.id, t("{x} بتقول {y}", { x: t(a.name), y: t(a.sound) }));
            }}
          >
            <span className="sound-pic"><Ill e={a.emoji} /></span>
            <span className="sound-name">{t(a.name)}</span>
            <span className="sound-sub">{t(a.sound)}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ==================== 6. لعبة الترتيب من الصغير للكبير ==================== */
function SizeSortGame({ onBack }) {
  const itemsPool = [
    { emoji: "🍎", name: "التفاح" },
    { emoji: "🐱", name: "القطط" },
    { emoji: "🚗", name: "العربيات" },
    { emoji: "🦁", name: "الأسود" },
  ];
  const [round, setRound] = useState(0);
  const [order, setOrder] = useState(() => shuffleArr([1, 2, 3, 4]));
  const [picked, setPicked] = useState([]);

  const curItem = itemsPool[round % itemsPool.length];
  const done = picked.length === 4;

  const tapSize = (sz) => {
    if (picked.includes(sz)) return;
    const expected = picked.length + 1;
    if (sz === expected) {
      sfx.correct();
      const next = [...picked, sz];
      setPicked(next);
      if (next.length === 4) {
        sfx.win();
        say("praise_3", t("شاطر يا {x}! رتّبتهم من الصغير للكبير", { x: t(CONFIG.childName) }));
      }
    } else {
      sfx.wrong();
      say("corr_2", t("اختار الأصغر الأول يا تميم"));
    }
  };

  const nextRound = () => {
    setRound((r) => r + 1);
    setOrder(shuffleArr([1, 2, 3, 4]));
    setPicked([]);
  };

  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("رتّب من الصغير للكبير")}</h2>
        <span className="icon ghost" />
      </div>
      <p className="prompt">{done ? t("برافو يا {x}! ⭐", { x: t(CONFIG.childName) }) : t("دوس على أصغر واحد الأول")}</p>
      <div className="sort-row">
        {order.map((sz) => {
          const isPicked = picked.includes(sz);
          const px = 46 + sz * 22;
          return (
            <motion.button
              key={sz}
              whileTap={{ scale: 0.92 }}
              className={"sort-card" + (isPicked ? " done" : "")}
              onClick={() => tapSize(sz)}
            >
              <span style={{ width: px, height: px, display: "grid", placeItems: "center" }}>
                <Ill e={curItem.emoji} />
              </span>
              {isPicked && <span className="sort-num">{sz}</span>}
            </motion.button>
          );
        })}
      </div>
      {done && <button className="cta" onClick={nextRound}>{t("جولة تانية ➡️")}</button>}
    </div>
  );
}

/* ==================== 7. استكشاف الوظائف والمهن ==================== */
function JobsExplorer({ onBack }) {
  const [active, setActive] = useState(null);
  return (
    <div className="tabpage game-sub">
      <div className="reader-top">
        <button className="icon" onClick={onBack} aria-label={t("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{t("الوظائف والمهن")}</h2>
        <span className="icon ghost" />
      </div>
      <p className="hint" style={{ textAlign: "center" }}>{t("دوس على أي مهنة عشان تسمع بيعمل إيه")}</p>
      <div className="jobs-grid">
        {JOBS.map((j) => (
          <motion.button
            key={j.id}
            className={"job-card" + (active === j.id ? " active-tap" : "")}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              sfx.tap();
              setActive(j.id);
              say("job_info_" + j.id, t("{x}، {y}", { x: t(j.name), y: t(j.role) }));
            }}
          >
            <span className="job-pic"><Ill e={j.fallbackEmoji} img={j.img} /></span>
            <span className="job-name">{t(j.name)}</span>
            <span className="job-role">{t(j.role)}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ==================== شاشة الألعاب الرئيسية ==================== */
export default function GamesTab() {
  const [activeGame, setActiveGame] = useState(null);

  const goBack = () => {
    stopAll();
    sfx.tap();
    setActiveGame(null);
  };

  if (activeGame === "puzzle") return <PuzzleGame onBack={goBack} />;
  if (activeGame === "memory") return <MemoryGame onBack={goBack} />;
  if (activeGame === "balloons") return <BalloonPopGame onBack={goBack} />;
  if (activeGame === "draw") return <DrawingGame onBack={goBack} />;
  if (activeGame === "piano") return <PianoGame onBack={goBack} />;
  if (activeGame === "sort") return <SizeSortGame onBack={goBack} />;
  if (activeGame === "jobs") return <JobsExplorer onBack={goBack} />;

  const games = [
    { id: "puzzle", title: "لعبة البازل", desc: "ركّب صور الحيوانات والعربيات", icon: "puzzle", color: "#ff9f43" },
    { id: "memory", title: "لعبة الذاكرة", desc: "اقلب الكروت ولاقي التوأم", icon: "memory", color: "#ff6b6b" },
    { id: "balloons", title: "فرقع البالونات", desc: "اسمع الرقم وفرقع البالونة", icon: "balloons", color: "#4cc9f0" },
    { id: "draw", title: "سبورة التلوين", desc: "ارسم ولّون بألوانك الحلوة", icon: "draw", color: "#3aa64b" },
    { id: "piano", title: "بيانو وحيوانات", desc: "اعزف موسيقى واسمع الحيوانات", icon: "piano", color: "#8a54d6" },
    { id: "sort", title: "صغير وكبير", desc: "رتّب الحاجات حسب حجمها", icon: "sort", color: "#20b2aa" },
    { id: "jobs", title: "الوظائف والمهن", desc: "اتعرف على الدكتور والمطافي والطيار", icon: "jobs", color: "#2f7fd6" },
  ];

  return (
    <div className="tabpage">
      <h2 className="h2">{t("ألعاب {x}", { x: t(CONFIG.childName) })}</h2>
      <p className="hint">{t("اختار اللعبة اللي تحب تلعبها دلوقتي")}</p>
      <div className="games-hub-grid">
        {games.map((g, i) => (
          <motion.button
            key={g.id}
            className="game-hub-card"
            style={{ "--g-color": g.color }}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              sfx.tap();
              unlockAudio();
              setActiveGame(g.id);
            }}
          >
            <span className="game-hub-icon"><NavIcon name={g.icon} size={42} /></span>
            <span className="game-hub-title">{t(g.title)}</span>
            <span className="game-hub-desc">{t(g.desc)}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
