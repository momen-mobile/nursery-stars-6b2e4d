import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { KG_YEARS, KG_TYPES } from "./kgContent.js";
import { say, speak, sfx, unlockAudio } from "../audio.js";
import Ill from "../Ill.jsx";
import { NavIcon } from "../NavIcons.jsx";
import "./kg.css";

const STORE = "tamim-kg-v1";
const loadStars = () => {
  try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch { return {}; }
};
const saveStars = (o) => { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch {} };
const AR = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
const ar = (n) => String(n).split("").map((c) => (AR[+c] === undefined ? c : AR[+c])).join("");
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
const scored = (s) => ["choice", "match", "multi", "sort", "order"].includes(s.t);

/* ---------- رسمة العنصر: إيموجي من مكتبة التطبيق، أو مربع لون، أو ظِل رمادي ---------- */
const omName = (e) => Array.from(e).filter((c) => c.codePointAt(0) !== 0xfe0f)
  .map((c) => c.codePointAt(0).toString(16).toUpperCase()).join("-");

function Art({ art, shadow, size = 64 }) {
  const [broken, setBroken] = useState(false);
  if (!art) return null;
  if (String(art).startsWith("sw:")) {
    const c = String(art).slice(3);
    return <span className="kg-swatch" style={{ width: size, height: size, background: c }} />;
  }
  if (broken || !art) {
    return <span className="kg-emoji" style={{ fontSize: size * 0.8, filter: shadow ? "brightness(0) opacity(.55)" : "none" }}>{art}</span>;
  }
  return (
    <img
      className="kg-art"
      src={"./om/" + omName(art) + ".svg"}
      alt=""
      draggable="false"
      style={{ width: size, height: size, filter: shadow ? "brightness(0) opacity(.55)" : "none" }}
      onError={() => setBroken(true)}
    />
  );
}

/* ---------- خطوط التتبّع (SVG بنعملها هنا) ---------- */
function Guide({ kind }) {
  const stroke = { stroke: "#c9b79a", strokeWidth: 14, fill: "none", strokeLinecap: "round", strokeDasharray: "2 22" };
  const map = {
    "line-v": <g><path d="M60 30 V 270" {...stroke} /><path d="M140 30 V 270" {...stroke} /><path d="M220 30 V 270" {...stroke} /></g>,
    "line-h": <g><path d="M40 60 H 260" {...stroke} /><path d="M40 140 H 260" {...stroke} /><path d="M40 220 H 260" {...stroke} /></g>,
    "zigzag": <g><path d="M30 240 L 90 60 L 150 240 L 210 60 L 270 240" {...stroke} /></g>,
    "arc": <g><path d="M40 220 A 110 110 0 0 1 260 220" {...stroke} /><path d="M60 220 A 90 90 0 0 1 240 220" {...stroke} /></g>,
    "path": <g><path d="M60 240 C 90 120, 200 220, 250 70" {...stroke} /><circle cx="250" cy="70" r="16" fill="#ffe08a" /></g>,
    "egg": <g><ellipse cx="150" cy="150" rx="85" ry="115" fill="#fff7e6" stroke="#c9b79a" strokeWidth="8" strokeDasharray="10 14" /></g>,
    "dots-star": <g><polyline points="150,40 176,120 260,120 192,170 218,250 150,200 82,250 108,170 40,120 124,120 150,40" {...stroke} /></g>,
    "dots-house": <g><polyline points="60,250 60,130 150,60 240,130 240,250 60,250" {...stroke} /></g>,
    "half-butterfly": <g><path d="M150 60 C 60 20, 30 140, 150 240 C 270 140, 240 20, 150 60" {...stroke} /></g>,
    "copy-line": <g><path d="M40 90 C 90 30, 210 30, 260 90" {...stroke} /><path d="M40 210 C 90 150, 210 150, 260 210" {...stroke} opacity=".35" /></g>,
    "dots-line": <g><circle cx="50" cy="150" r="10" fill="#c9b79a" /><circle cx="110" cy="110" r="10" fill="#c9b79a" /><circle cx="170" cy="170" r="10" fill="#c9b79a" /><circle cx="250" cy="120" r="10" fill="#c9b79a" /></g>,
    "free": null,
    "medal": <g><circle cx="150" cy="150" r="70" {...stroke} /><path d="M120 60 L150 110 L180 60" {...stroke} /></g>,
    "family": <g><circle cx="95" cy="110" r="26" {...stroke} /><circle cx="205" cy="110" r="26" {...stroke} /><path d="M60 235 Q95 165 130 235" {...stroke} /><path d="M170 235 Q205 165 240 235" {...stroke} /></g>,
    "tree": <g><path d="M150 250 L150 150" {...stroke} /><path d="M150 175 L95 120" {...stroke} /><path d="M150 175 L205 120" {...stroke} /><circle cx="95" cy="110" r="24" {...stroke} /><circle cx="205" cy="110" r="24" {...stroke} /></g>,
    "face": <g><circle cx="150" cy="150" r="90" {...stroke} /><circle cx="120" cy="130" r="8" fill="#c9b79a" /><circle cx="180" cy="130" r="8" fill="#c9b79a" /><path d="M115 185 Q150 215 185 185" {...stroke} /></g>,
    "gift": <g><rect x="70" y="130" width="160" height="110" rx="10" {...stroke} /><path d="M150 130 V 240" {...stroke} /><path d="M150 130 Q110 80 90 110" {...stroke} /><path d="M150 130 Q190 80 210 110" {...stroke} /></g>,
    "toy": <g><circle cx="150" cy="150" r="70" {...stroke} /><path d="M80 150 H220" {...stroke} /><path d="M150 80 V220" {...stroke} /></g>,
    "box": <g><path d="M70 120 L150 80 L230 120 L150 160 Z" {...stroke} /><path d="M70 120 V 220 L150 260 V 160" {...stroke} /><path d="M230 120 V 220 L150 260" {...stroke} /></g>,
    "house": <g><path d="M60 140 L150 70 L240 140" {...stroke} /><path d="M85 140 V 240 H215 V 140" {...stroke} /><rect x="135" y="185" width="30" height="55" {...stroke} /></g>,
    "room": <g><rect x="60" y="100" width="180" height="140" rx="10" {...stroke} /><path d="M60 170 H240" {...stroke} /></g>,
    "letters-row": <g><path d="M40 160 V 90" {...stroke} /><path d="M85 150 Q100 180 115 150" {...stroke} /><path d="M140 150 V 90 M140 120 H170 V 150" {...stroke} /><path d="M200 150 Q215 180 230 150" {...stroke} /><path d="M255 90 Q275 90 255 150" {...stroke} /></g>,
    "letter-alef": <g><path d="M150 90 V 230" {...stroke} /><path d="M132 72 Q150 58 168 72" {...stroke} /></g>,
    "letter-beh": <g><path d="M60 150 Q150 230 240 150" {...stroke} /><circle cx="150" cy="205" r="9" fill="#c9b79a" /></g>,
    "letter-meem": <g><circle cx="150" cy="150" r="46" {...stroke} /><path d="M196 150 Q215 200 175 225" {...stroke} /></g>,
    "letter-hah": <g><path d="M70 140 Q150 215 230 140" {...stroke} /></g>,
    "letter-jeem": <g><path d="M70 130 Q150 205 230 130" {...stroke} /><circle cx="150" cy="205" r="9" fill="#c9b79a" /></g>,
    "letter-dal": <g><path d="M95 110 Q120 190 200 190" {...stroke} /></g>,
    "letter-kha": <g><circle cx="150" cy="130" r="40" {...stroke} /><path d="M110 175 Q150 205 190 175" {...stroke} /><circle cx="150" cy="210" r="8" fill="#c9b79a" /></g>,
    "letter-teh": <g><path d="M70 140 Q150 215 230 140" {...stroke} /><path d="M135 120 H 165" {...stroke} /><circle cx="150" cy="100" r="8" fill="#c9b79a" /></g>,
    "letter-lam": <g><path d="M150 70 V 200 Q150 235 115 235" {...stroke} /></g>,
    "letter-seen": <g><path d="M60 165 Q80 135 100 165 Q120 195 140 165 Q160 135 180 165 Q200 195 220 165" {...stroke} /></g>,
    "letter-noon": <g><circle cx="150" cy="140" r="40" {...stroke} /><circle cx="150" cy="205" r="8" fill="#c9b79a" /></g>,
    "flower": <g><circle cx="150" cy="120" r="34" {...stroke} /><path d="M150 154 V 240" {...stroke} /><path d="M150 200 Q110 190 100 160" {...stroke} /><path d="M150 215 Q190 205 200 175" {...stroke} /></g>,
    "leaf": <g><path d="M90 200 Q150 60 220 110 Q170 230 90 200" {...stroke} /><path d="M100 195 Q150 150 205 120" {...stroke} /></g>,
    "seed": <g><path d="M110 240 V 150" {...stroke} /><path d="M110 150 Q150 110 190 150" {...stroke} /><path d="M60 240 H 240" {...stroke} /></g>,
    "sunmoon": <g><circle cx="105" cy="120" r="42" {...stroke} /><path d="M200 90 A 40 40 0 1 0 200 170 A 30 30 0 1 1 200 90" {...stroke} /></g>,
    "sea": <g><path d="M40 150 Q80 120 120 150 Q160 180 200 150 Q240 120 280 150" {...stroke} /><path d="M40 200 Q80 170 120 200 Q160 230 200 200 Q240 170 280 200" {...stroke} /></g>,
    "fish": <g><ellipse cx="150" cy="150" rx="70" ry="40" {...stroke} /><path d="M220 150 L 265 115 V 185 Z" {...stroke} /></g>,
  };
  return (
    <svg className="kg-guide" viewBox="0 0 300 300" aria-hidden="true">
      {map[kind] || null}
    </svg>
  );
}

/* ---------- شاشة القصة ---------- */
function StoryView({ s, onDone }) {
  const [i, setI] = useState(0);
  const sc = s.scenes[i];
  useEffect(() => { say("kg-story-" + i, sc.text); }, [i, sc.text]);
  return (
    <div className="kg-screen-body">
      <h3 className="kg-h3">{s.title}</h3>
      <div className="kg-story">
        <Art art={sc.art} size={110} />
        <p className="kg-text">{sc.text}</p>
        <button className="kg-audio" onClick={() => say("kg-story-" + i, sc.text)} aria-label="اسمع">
          <NavIcon name="speaker" size={20} /> اسمع
        </button>
      </div>
      <div className="kg-row">
        <button className="kg-btn ghost" disabled={i === 0} onClick={() => { sfx.tap(); setI(i - 1); }}>→ اللي فات</button>
        <span className="kg-count">{ar(i + 1)} من {ar(s.scenes.length)}</span>
        {i < s.scenes.length - 1 ? (
          <button className="kg-btn" onClick={() => { sfx.tap(); setI(i + 1); }}>اللي بعده ←</button>
        ) : (
          <button className="kg-btn go" onClick={() => { sfx.tap(); onDone(); }}>خلصت ✓</button>
        )}
      </div>
    </div>
  );
}

/* ---------- كلمات وصور ---------- */
function VocabView({ s, onDone }) {
  const [seen, setSeen] = useState({});
  const all = s.items.every((_, i) => seen[i]);
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-grid">
        {s.items.map((it, i) => (
          <button key={i} className={"kg-card" + (seen[i] ? " on" : "")}
            onClick={() => { sfx.tap(); setSeen((p) => ({ ...p, [i]: true })); say("kg-w-" + it.word, it.word); }}>
            <Art art={it.art} size={70} />
            <span className="kg-word">{it.word}</span>
          </button>
        ))}
      </div>
      <button className="kg-btn go" disabled={!all} onClick={() => { sfx.tap(); onDone(); }}>
        {all ? "يلا نكمل ✓" : "دوس على كل صورة الأول"}
      </button>
    </div>
  );
}

/* ---------- اختيار من متعدد ---------- */
function ChoiceView({ s, onDone }) {
  const [picked, setPicked] = useState(null);
  const [wrongs, setWrongs] = useState(0);
  const opts = useMemo(() => shuffle(s.options.map((o, i) => ({ ...o, i }))), [s]);
  const pick = (o) => {
    if (picked === "ok") return;
    if (o.ok) { sfx.correct(); setPicked("ok"); say("kg-praise", "برافو!"); setTimeout(onDone, 700); }
    else { sfx.wrong(); setWrongs((w) => w + 1); setPicked(o.i); setTimeout(() => setPicked(null), 600); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      {s.art && <div className="kg-stage"><Art art={s.art} size={96} /></div>}
      <div className={"kg-options cols-" + Math.min(3, opts.length)}>
        {opts.map((o) => {
          const state = picked === "ok" && o.ok ? " right" : picked === o.i ? " wrong" : (wrongs >= 2 && o.ok ? " hint" : "");
          return (
            <button key={o.i} className={"kg-opt" + state} onClick={() => pick(o)}>
              {o.art && <Art art={o.art} size={62} />}
              {o.label && <span className="kg-word">{o.label}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- توصيل ---------- */
function MatchView({ s, onDone }) {
  const right = useMemo(() => shuffle(s.pairs.map((p, i) => ({ art: p[1], i }))), [s]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const tapL = (i) => { sfx.tap(); setSel(i); };
  const tapR = (i) => {
    if (sel === null || done.includes(i)) return;
    if (i === sel) {
      sfx.correct(); const nd = [...done, i]; setDone(nd); setSel(null);
      if (nd.length === s.pairs.length) { say("kg-praise", "برافو!"); setTimeout(onDone, 700); }
    } else { sfx.wrong(); setWrong(i); setTimeout(() => setWrong(null), 600); }
  };
  const hues = ["#ffe08a", "#bde6ff", "#c8ebc1", "#f9c9e0", "#e2d4ff"];
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-match">
        <div className="kg-col">
          {s.pairs.map((p, i) => (
            <button key={i} className={"kg-opt sm" + (sel === i ? " sel" : "") + (done.includes(i) ? " right" : "")}
              style={done.includes(i) ? { background: hues[done.indexOf(i) % hues.length] } : null}
              onClick={() => tapL(i)}>
              <Art art={p[0]} size={54} />
            </button>
          ))}
        </div>
        <div className="kg-col">
          {right.map((r) => (
            <button key={r.i} className={"kg-opt sm" + (done.includes(r.i) ? " right" : "") + (wrong === r.i ? " wrong" : "")}
              style={done.includes(r.i) ? { background: hues[done.indexOf(r.i) % hues.length] } : null}
              onClick={() => tapR(r.i)}>
              <Art art={r.art} size={54} shadow={!!s.shadowSecond} />
            </button>
          ))}
        </div>
      </div>
      <p className="kg-hint">دوس على صورة من الشمال، وبعدين على اللي يطابقها من اليمين.</p>
    </div>
  );
}

/* ---------- بحث وتأكيد ---------- */
function MultiView({ s, onDone }) {
  const [on, setOn] = useState({});
  const [res, setRes] = useState(null);
  const check = () => {
    const good = s.items.every((it, i) => !!it.ok === !!on[i]);
    if (good) { sfx.correct(); setRes("ok"); say("kg-praise", "برافو!"); setTimeout(onDone, 800); }
    else { sfx.wrong(); setRes("no"); setOn((p) => ({ ...p, _show: true })); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-stage"><Art art={s.art} size={90} /></div>
      <div className="kg-grid small">
        {s.items.map((it, i) => (
          <button key={i} className={"kg-card" + (on[i] ? " on" : "") + (res === "no" && it.ok ? " hint" : "")}
            onClick={() => { sfx.tap(); setOn((p) => ({ ...p, [i]: !p[i] })); }}>
            <Art art={it.art} size={48} />
          </button>
        ))}
      </div>
      <button className="kg-btn go" onClick={check}>تأكّد ✓</button>
      {res === "no" && <p className="kg-hint">مش كلهم صح — بص على اللي بإطار أصفر وجرّب تاني.</p>}
    </div>
  );
}

/* ---------- تصنيف ---------- */
function SortView({ s, onDone }) {
  const [pool, setPool] = useState(() => shuffle(s.items.map((it, i) => ({ ...it, i }))));
  const [sel, setSel] = useState(null);
  const [inBin, setInBin] = useState({});
  const put = (bin) => {
    if (sel === null) return;
    const it = pool.find((p) => p.i === sel);
    if (!it) return;
    if (it.bin === bin) {
      sfx.correct();
      setInBin((p) => ({ ...p, [bin]: [...(p[bin] || []), it] }));
      const np = pool.filter((p) => p.i !== sel); setPool(np); setSel(null);
      if (np.length === 0) { say("kg-praise", "برافو!"); setTimeout(onDone, 700); }
    } else { sfx.wrong(); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-pool">
        {pool.map((it) => (
          <button key={it.i} className={"kg-card tiny" + (sel === it.i ? " sel" : "")}
            onClick={() => { sfx.tap(); setSel(it.i); }}>
            <Art art={it.art} size={44} />
            {it.label && <span className="kg-word xs">{it.label}</span>}
          </button>
        ))}
      </div>
      <div className="kg-bins">
        {s.bins.map((b) => (
          <button key={b} className={"kg-bin" + (sel !== null ? " ready" : "")} onClick={() => put(b)}>
            <b>{b}</b>
            <span className="kg-bin-in">{(inBin[b] || []).map((x, k) => <Art key={k} art={x.art} size={30} />)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- ترتيب ---------- */
function OrderView({ s, onDone }) {
  const [pool, setPool] = useState(() => shuffle(s.items.map((it, i) => ({ art: it, i }))));
  const [slots, setSlots] = useState([]);
  const tap = (it) => {
    if (it.i === slots.length) {
      sfx.correct(); const ns = [...slots, it]; setSlots(ns);
      setPool(pool.filter((p) => p.i !== it.i));
      if (ns.length === s.items.length) { say("kg-praise", "برافو!"); setTimeout(onDone, 700); }
    } else { sfx.wrong(); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-slots">
        {s.items.map((_, i) => (
          <div key={i} className={"kg-slot" + (slots[i] ? " full" : "")}>
            {slots[i] ? <Art art={slots[i].art} size={44} /> : <span className="kg-num">{ar(i + 1)}</span>}
          </div>
        ))}
      </div>
      <div className="kg-pool">
        {pool.map((it) => (
          <button key={it.i} className="kg-card tiny" onClick={() => tap(it)}>
            <Art art={it.art} size={44} />
            {s.labels && s.labels[it.i] && <span className="kg-word xs">{s.labels[it.i]}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- تلوين ورسم ---------- */
function DrawView({ s, onDone }) {
  const cv = useRef(null);
  const [col, setCol] = useState("#e53935");
  const [inked, setInked] = useState(0);
  const drawing = useRef(false);
  const last = useRef(null);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2; c.height = r.height * 2;
    const g = c.getContext("2d"); g.lineCap = g.lineJoin = "round"; g.lineWidth = 10;
  }, []);
  const pos = (e) => {
    const c = cv.current, r = c.getBoundingClientRect();
    return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2];
  };
  const down = (e) => { drawing.current = true; last.current = null; move(e); };
  const move = (e) => {
    if (!drawing.current) return;
    const c = cv.current, g = c.getContext("2d"), [x, y] = pos(e);
    g.strokeStyle = col; g.beginPath();
    const l = last.current || [x + 0.1, y];
    g.moveTo(l[0], l[1]); g.lineTo(x, y); g.stroke();
    last.current = [x, y]; setInked((n) => n + 1);
  };
  const up = () => { drawing.current = false; last.current = null; };
  const wipe = () => { const c = cv.current; c.getContext("2d").clearRect(0, 0, c.width, c.height); setInked(0); };
  const colours = ["#e53935", "#1e88e5", "#43a047", "#fb8c00", "#8e24aa", "#2b2118"];
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      <div className="kg-drawwrap">
        {s.art && <div className="kg-drawart"><Art art={s.art} size={80} /></div>}
        <Guide kind={s.guide} />
        <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} />
      </div>
      <div className="kg-palette">
        {colours.map((c) => (
          <button key={c} style={{ background: c }} className={c === col ? "on" : ""} onClick={() => { sfx.tap(); setCol(c); }} aria-label="لون" />
        ))}
        <button className="kg-wipe" onClick={wipe}>امسح</button>
      </div>
      <button className="kg-btn go" disabled={inked < 8} onClick={() => { sfx.correct(); say("kg-praise", "برافو!"); onDone(); }}>
        {inked < 8 ? "ارسم بصباعك الأول ✍️" : "خلصت ✓"}
      </button>
    </div>
  );
}

/* ---------- كلام مفتوح ---------- */
function OpenView({ s, onDone }) {
  const [txt, setTxt] = useState("");
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{s.ask}</p>
      {s.art && <div className="kg-stage"><Art art={s.art} size={96} /></div>}
      <textarea className="kg-ta" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="اكتب اللي عايز تقوله… أو قوله بصوتك للي جانبك" />
      <div className="kg-row">
        <button className="kg-btn ghost" onClick={() => say("kg-open", s.ask)}>🔊 اسمع السؤال</button>
        <button className="kg-btn go" onClick={() => { sfx.tap(); onDone(); }}>
          {txt.trim().length > 3 ? "تمام ✓" : "قلت إجابتي ✓"}
        </button>
      </div>
    </div>
  );
}

/* ---------- مشغّل الدرس ---------- */
function Player({ lesson, onExit, onFinish }) {
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState({});
  const s = lesson.screens[i];
  const total = lesson.screens.filter(scored).length;
  const got = lesson.screens.filter((sc, k) => scored(sc) && solved[k]).length;
  const count = (sv) => lesson.screens.filter((sc, k) => scored(sc) && sv[k]).length;

  const goNext = (sv) => {
    if (i + 1 >= lesson.screens.length) onFinish(count(sv));
    else setI(i + 1);
  };
  const done = () => {
    if (solved[i]) return;
    const sv = { ...solved, [i]: true };
    setSolved(sv);
    setTimeout(() => goNext(sv), 850);
  };
  const manualNext = () => { sfx.tap(); goNext(solved); };

  const View = { story: StoryView, vocab: VocabView, choice: ChoiceView, match: MatchView, multi: MultiView, sort: SortView, order: OrderView, draw: DrawView, open: OpenView }[s.t];
  const selfNext = false;
  return (
    <div className="kg-player">
      <div className="kg-pbar"><i style={{ width: ((i + (solved[i] ? 1 : 0)) / lesson.screens.length) * 100 + "%" }} /></div>
      <div className="kg-pmeta">
        <button className="kg-mini" onClick={onExit}>→ الدروس</button>
        <span className="kg-type">{KG_TYPES[s.t]}</span>
        {total > 0 && <span className="kg-stars"><i>⭐</i><span>{ar(got)} من {ar(total)}</span></span>}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          {View && <View s={s} onDone={done} />}
        </motion.div>
      </AnimatePresence>
      {selfNext && (
        <button className="kg-btn go wide" onClick={manualNext}>
          {i + 1 >= lesson.screens.length ? "خلص الدرس ✓" : "اللي بعده ←"}
        </button>
      )}
    </div>
  );
}

/* ---------- الشاشة الرئيسية للروضة ---------- */
export default function KgScreen({ onExit }) {
  const [view, setView] = useState({ name: "years" });
  const [stars, setStars] = useState(loadStars);
  useEffect(() => { unlockAudio(); }, []);

  const finish = (key, n, max) => {
    const best = Math.max(stars[key] || 0, n);
    const next = { ...stars, [key]: best };
    setStars(next); saveStars(next);
    sfx.win();
    setView({ ...view, name: "done", got: n, max });
  };

  const top = (title) => (
    <div className="kg-top">
      <button className="kg-mini" onClick={() => { sfx.tap(); onExit(); }} aria-label="رجوع"><NavIcon name="back" size={20} /></button>
      <span className="kg-title">{title}</span>
      <span className="kg-stars"><i>⭐</i><span>{ar(Object.values(stars).reduce((a, b) => a + b, 0))}</span></span>
    </div>
  );

  if (view.name === "years") {
    return (
      <div className="kg-wrap">
        {top("الروضة")}
        <p className="kg-lead">منهج اللغة العربية — نفس ترتيب الوحدات والدروس، وألعاب على الشاشة.</p>
        <div className="kg-years">
          {KG_YEARS.map((y) => {
            const lessons = y.units.reduce((a, u) => a + u.lessons.length, 0);
            const done = y.units.reduce((a, u) => a + u.lessons.filter((l) => stars[y.id + "/" + u.id + "/" + l.id]).length, 0);
            return (
              <motion.button key={y.id} whileTap={{ scale: 0.96 }} className="kg-year"
                onClick={() => { sfx.tap(); setView({ name: "units", year: y }); }}>
                <span className="kg-year-badge">{y.label}</span>
                <span className="kg-year-name">{y.sub}</span>
                <span className="kg-year-sub">{ar(y.units.length)} وحدات</span><span className="kg-year-sub">{lessons ? ar(lessons) + " دروس" : "لسه بنجهزه"}</span>
                {done > 0 && <span className="kg-year-sub">خلصت {ar(done)}</span>}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  if (view.name === "units") {
    const y = view.year;
    return (
      <div className="kg-wrap">
        {top(y.sub)}
        <div className="kg-units">
          {y.units.map((u) => (
            <button key={u.id} className={"kg-unit" + (u.soon ? " soon" : "")}
              style={{ "--u": u.color }}
              onClick={() => { if (u.soon) return; sfx.tap(); setView({ name: "lessons", year: y, unit: u }); }}>
              <span className="kg-unit-title">{u.title}</span>
              <span className="kg-unit-sub">{u.book}</span><span className="kg-unit-sub">{u.soon ? "لسه بنجهزه" : ar(u.lessons.length) + " دروس"}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view.name === "lessons") {
    const { year, unit } = view;
    return (
      <div className="kg-wrap">
        {top(unit.title)}
        <div className="kg-lessons">
          {unit.lessons.map((l, k) => {
            const key = year.id + "/" + unit.id + "/" + l.id;
            return (
              <button key={l.id} className="kg-lesson" onClick={() => { sfx.tap(); setView({ name: "play", year, unit, lesson: l }); }}>
                <span className="kg-lesson-num">{ar(k + 1)}</span>
                <span className="kg-lesson-body">
                  <b>{l.title}</b>
                  <small>{l.book}</small><small>{ar(l.screens.length)} شاشة</small>
                </span>
                <span className="kg-lesson-star">{stars[key] ? "⭐".repeat(Math.min(stars[key], 3)) : ""}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (view.name === "play") {
    const { year, unit, lesson } = view;
    return (
      <div className="kg-wrap play">
        {top(lesson.title)}
        <Player lesson={lesson}
          onExit={() => setView({ name: "lessons", year, unit })}
          onFinish={(n) => finish(year.id + "/" + unit.id + "/" + lesson.id, n, lesson.screens.filter(scored).length)} />
      </div>
    );
  }

  // done
  const { year, unit, lesson, got, max } = view;
  return (
    <div className="kg-wrap">
      {top(lesson.title)}
      <div className="kg-done">
        <div className="kg-trophy">🏆</div>
        <h2>برافو عليك!</h2>
        <p className="kg-lead">{max > 0 ? `خلصت «${lesson.title}» وخدت ${ar(got)} نجمة من ${ar(max)}.` : `خلصت «${lesson.title}» كله.`}</p>
        <div className="kg-row">
          <button className="kg-btn" onClick={() => setView({ name: "play", year, unit, lesson })}>تاني</button>
          <button className="kg-btn go" onClick={() => setView({ name: "lessons", year, unit })}>الدروس</button>
        </div>
      </div>
    </div>
  );
}
