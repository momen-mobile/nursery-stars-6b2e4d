import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { speak, sfx, unlockAudio } from "../audio.js";
import { NavIcon } from "../NavIcons.jsx";
import "./kg.css";

/* ---------- الأساسيات ---------- */
const STORE = "tamim-kg-v2";
const loadStars = () => { try { return JSON.parse(localStorage.getItem(STORE) || "{}") || {}; } catch { return {}; } };
const saveStars = (o) => { try { localStorage.setItem(STORE, JSON.stringify(o)); } catch {} };
const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (n) => String(n).split("").map((c) => (AR[+c] === undefined ? c : AR[+c])).join("");
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

/* كل مسار من مسارات المحتوى بيتحسب على أساس مكان التطبيق نفسه،
   لأن الموقع بيتقدّم من تحت مسار (…/nursery-stars-6b2e4d/) مش من جذر الدومين. */
const mirror = (p) => {
  if (!p) return p;
  const s = String(p);
  if (/^(https?:|data:|blob:)/i.test(s)) return s;
  try { return new URL(s.replace(/^\/+/, ""), document.baseURI).href; } catch { return s; }
};
const isImg = (v) => typeof v === "string" && /\.(jpe?g|png|webp|svg|gif|avif)$/i.test(v);

const YEARS = [
  { id: "kg1", label: "KG1", sub: "حضانة ١", units: [
    { path: "/kg1", id: "u1", title: "الوحدة الأولى: التهيئة", color: "#e0662b" },
    { path: "/kg1/u2", id: "u2", title: "الوحدة الثانية: أنا وأسرتي", color: "#3a7bd5" },
    { path: "/kg1/u3", id: "u3", title: "الوحدة الثالثة: الطبيعة من حولي", color: "#3aa6a6" },
  ] },
  { id: "kg2", label: "KG2", sub: "حضانة ٢", units: [
    { path: "/kg2", id: "u1", title: "الوحدة الأولى: التهيئة", color: "#8a54d6" },
    { path: "/kg2/u1", id: "u2", title: "الوحدة الثانية: غذائي", color: "#e0662b" },
    { path: "/kg2/u2", id: "u3", title: "الوحدة الثالثة: أدواتي وألعابي", color: "#3a7bd5" },
    { path: "/kg2/u3", id: "u4", title: "الوحدة الرابعة: وسائل المواصلات", color: "#2a9d8f" },
  ] },
];

const KIND = {
  story: "قصة", vocab: "كلمات وصور", mcq: "اختيار", multi: "بحث وتأكيد",
  match: "توصيل", sort: "تصنيف", order: "ترتيب", draw: "تلوين ورسم",
  open: "كلام مفتوح", rate: "تقييم",
};
const SCORED = ["mcq", "multi", "match", "sort", "order"];
const PER_ITEM = ["mcq", "order", "open", "rate"];

const CACHE = new Map();
async function getJSON(url) {
  const full = mirror(url);
  if (CACHE.has(full)) return CACHE.get(full);
  const r = await fetch(full, { cache: "force-cache" });
  if (!r.ok) throw new Error("HTTP " + r.status + " " + full);
  const j = await r.json();
  CACHE.set(full, j);
  return j;
}

let AUD = null;
function playUrl(url, fallback) {
  if (!url) { if (fallback) speak(fallback); return; }
  try {
    if (!AUD) AUD = new Audio();
    AUD.pause(); AUD.src = mirror(url); AUD.currentTime = 0;
    const pr = AUD.play();
    if (pr && pr.catch) pr.catch(() => { if (fallback) speak(fallback); });
  } catch { if (fallback) speak(fallback); }
}

/* شاشة لكل عنصر في الأنواع اللي فيها أسئلة، وشاشة لكل بلوك في الباقي */
function screensOf(lesson) {
  const out = [];
  (lesson.blocks || []).forEach((b) => {
    if (PER_ITEM.includes(b.type) && Array.isArray(b.items) && b.items.length) {
      b.items.forEach((it, i) => out.push({ b, it, i }));
    } else {
      out.push({ b, it: (Array.isArray(b.items) && b.items[0]) || null, i: 0 });
    }
  });
  return out;
}

function Img({ src, className = "", alt = "" }) {
  const [bad, setBad] = useState(false);
  if (!src) return null;
  if (bad) return <span className={"kg-photo ph " + className} aria-label={alt}>🖼</span>;
  return <img className={"kg-photo " + className} src={mirror(src)} alt={alt} loading="lazy" draggable="false" onError={() => setBad(true)} />;
}

/* الخانة: صورة من المحتوى، أو نص (حرف/مقطع) لما المحتوى نص */
function Cell({ v, className = "" }) {
  if (v === undefined || v === null || v === "") return null;
  if (isImg(v)) return <Img src={v} className={className} />;
  return <span className={"kg-celltext " + className}>{v}</span>;
}

/* ---------- قصة ---------- */
function StoryView({ sc, base, onDone, has }) {
  const scenes = sc.b.scenes || [];
  const [i, setI] = useState(0);
  const cur = scenes[i] || { img: "", text: "" };
  const play = (k = i) => {
    const nm = "S" + (k + 1);
    const ok = sc.b.audio || (has && has(nm));
    playUrl(ok ? (sc.b.audio || `${base}${nm}.m4a`) : "", (scenes[k] || {}).text);
  };
  useEffect(() => { play(0); }, [sc.b.id]);
  return (
    <div className="kg-screen-body">
      <h3 className="kg-h3">{sc.b.heading}</h3>
      <div className="kg-story">
        <Img src={cur.img} className="big" />
        <p className="kg-text">{cur.text}</p>
        <button className="kg-audio" onClick={() => play()}>
          <NavIcon name="speaker" size={20} /> اسمع
        </button>
      </div>
      <div className="kg-row">
        <button className="kg-btn ghost" disabled={i === 0} onClick={() => { sfx.tap(); setI(i - 1); play(i - 1); }}>→ اللي فات</button>
        <span className="kg-count">{ar(i + 1)} من {ar(scenes.length)}</span>
        {i < scenes.length - 1
          ? <button className="kg-btn" onClick={() => { sfx.tap(); setI(i + 1); play(i + 1); }}>اللي بعده ←</button>
          : <button className="kg-btn go" onClick={() => { sfx.tap(); onDone(); }}>خلصت ✓</button>}
      </div>
    </div>
  );
}

/* ---------- كلمات وصور ---------- */
function VocabView({ sc, base, onDone, has }) {
  const [seen, setSeen] = useState({});
  const items = sc.b.items || [];
  const all = items.every((_, i) => seen[i]);
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{sc.b.heading}</p>
      <div className="kg-grid">
        {items.map((it, i) => (
          <button key={i} className={"kg-card img" + (seen[i] ? " on" : "")}
            onClick={() => { sfx.tap(); setSeen((p) => ({ ...p, [i]: true })); const nm = `${sc.b.id}-${i + 1}`; if (!has || has(nm)) playUrl(`${base}${nm}.m4a`, it.word); }}>
            <Cell v={it.img} />
            {it.word && <span className="kg-word">{it.word}</span>}
          </button>
        ))}
      </div>
      <button className="kg-btn go" disabled={!all} onClick={() => { sfx.tap(); onDone(); }}>
        {all ? "يلا نكمل ✓" : (sc.b.tapText || "دوس على كل صورة الأول")}
      </button>
    </div>
  );
}

/* ---------- اختيار من متعدد ---------- */
function ChoiceView({ sc, onDone }) {
  const it = sc.it || {};
  const [picked, setPicked] = useState(null);
  const tap = (o) => {
    if (picked === o) return;
    if (o === it.answer) { sfx.correct(); setPicked(o); setTimeout(onDone, 800); }
    else { sfx.wrong(); playUrl("/arabic/v/retry.m4a"); setPicked(o); setTimeout(() => setPicked(null), 700); }
  };
  const opts = it.options || [];
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{it.prompt || sc.b.heading}</p>
      {it.img && <div className="kg-stage"><Cell v={it.img} className="q" /></div>}
      <div className={"kg-options " + (opts.length > 2 ? "cols-3" : "cols-2")}>
        {opts.map((o) => (
          <button key={o} className={"kg-opt img" + (picked === o ? (o === it.answer ? " right" : " wrong") : "")} onClick={() => tap(o)}>
            <Cell v={o} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- بحث وتأكيد ---------- */
function MultiView({ sc, onDone }) {
  const items = sc.b.items || [];
  const [on, setOn] = useState({});
  const [res, setRes] = useState(null);
  const check = () => {
    const good = items.every((it, i) => !!it.ok === !!on[i]);
    if (good) { sfx.correct(); playUrl("/arabic/v/bravo1.m4a"); setRes("ok"); setTimeout(onDone, 800); }
    else { sfx.wrong(); playUrl("/arabic/v/retry.m4a"); setRes("no"); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{sc.b.heading}</p>
      {sc.b.image && <div className="kg-stage"><Img src={sc.b.image} className="scene" /></div>}
      <div className="kg-grid small">
        {items.map((it, i) => (
          <button key={i} className={"kg-card img" + (on[i] ? " on" : "") + (res === "no" && it.ok ? " hint" : "")}
            onClick={() => { sfx.tap(); setOn((p) => ({ ...p, [i]: !p[i] })); }}>
            <Cell v={it.img} />
          </button>
        ))}
      </div>
      <button className="kg-btn go" onClick={check}>تأكّد ✓</button>
      {res === "no" && <p className="kg-hint">{sc.b.hint || "بص على اللي بإطار أصفر وجرّب تاني."}</p>}
    </div>
  );
}

/* ---------- توصيل ---------- */
function MatchView({ sc, onDone }) {
  const pairs = sc.b.pairs || [];
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ v: p[1], i }))), [sc.b.id]);
  const [sel, setSel] = useState(null);
  const [done, setDone] = useState([]);
  const [wrong, setWrong] = useState(null);
  const tapR = (i) => {
    if (sel === null || done.includes(i)) return;
    if (i === sel) {
      sfx.correct(); const nd = [...done, i]; setDone(nd); setSel(null);
      if (nd.length === pairs.length) { playUrl("/arabic/v/bravo1.m4a"); setTimeout(onDone, 800); }
    } else { sfx.wrong(); playUrl("/arabic/v/retry.m4a"); setWrong(i); setTimeout(() => setWrong(null), 600); }
  };
  const hues = ["#ffe08a", "#bde6ff", "#c8ebc1", "#f9c9e0", "#e2d4ff"];
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{sc.b.heading}</p>
      <div className="kg-match">
        <div className="kg-col">
          {pairs.map((p, i) => (
            <button key={i} className={"kg-opt img" + (sel === i ? " sel" : "") + (done.includes(i) ? " right" : "")}
              style={done.includes(i) ? { background: hues[done.indexOf(i) % hues.length] } : null}
              onClick={() => { sfx.tap(); setSel(i); }}>
              <Cell v={p[0]} />
            </button>
          ))}
        </div>
        <div className="kg-col">
          {right.map((r) => (
            <button key={r.i} className={"kg-opt img" + (done.includes(r.i) ? " right" : "") + (wrong === r.i ? " wrong" : "")}
              style={done.includes(r.i) ? { background: hues[done.indexOf(r.i) % hues.length] } : null}
              onClick={() => tapR(r.i)}>
              <Cell v={r.v} />
            </button>
          ))}
        </div>
      </div>
      <p className="kg-hint">{sc.b.hint || "دوس على صورة من الشمال، وبعدين على اللي يطابقها من اليمين."}</p>
    </div>
  );
}

/* ---------- تصنيف ---------- */
function SortView({ sc, onDone }) {
  const items = sc.b.items || [];
  const bins = sc.b.bins || [];
  const [pool, setPool] = useState(() => shuffle(items.map((it, i) => ({ ...it, i }))));
  const [sel, setSel] = useState(null);
  const [inBin, setInBin] = useState({});
  const put = (bin) => {
    if (sel === null) return;
    const it = pool.find((p) => p.i === sel);
    if (it && it.bin === bin) {
      sfx.correct();
      setInBin((p) => ({ ...p, [bin]: [...(p[bin] || []), it] }));
      const np = pool.filter((p) => p.i !== sel);
      setPool(np); setSel(null);
      if (np.length === 0) { playUrl("/arabic/v/bravo1.m4a"); setTimeout(onDone, 700); }
    } else { sfx.wrong(); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{sc.b.heading}</p>
      <div className="kg-pool">
        {pool.map((it) => (
          <button key={it.i} className={"kg-card img tiny" + (sel === it.i ? " sel" : "")} onClick={() => { sfx.tap(); setSel(it.i); }}>
            <Cell v={it.text || it.img} />
          </button>
        ))}
      </div>
      <div className="kg-bins">
        {bins.map((b) => (
          <button key={b} className={"kg-bin" + (sel !== null ? " ready" : "")} onClick={() => put(b)}>
            {isImg(b) ? <Img src={b} className="binbg" /> : <b className="kg-bin-name">{b}</b>}
            <span className="kg-bin-in">{(inBin[b] || []).map((x, k) => <Cell key={k} v={x.text || x.img} className="inchip" />)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- ترتيب ---------- */
function OrderView({ sc, onDone }) {
  const parts = (sc.it && sc.it.parts) || [];
  const [pool, setPool] = useState(() => shuffle(parts.map((p, i) => ({ v: p, i }))));
  const [slots, setSlots] = useState([]);
  const tap = (it) => {
    if (it.i === slots.length) {
      sfx.correct();
      const ns = [...slots, it]; setSlots(ns);
      setPool(pool.filter((p) => p.i !== it.i));
      if (ns.length === parts.length) { playUrl("/arabic/v/bravo1.m4a"); setTimeout(onDone, 700); }
    } else { sfx.wrong(); }
  };
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{(sc.it && sc.it.prompt) || sc.b.heading}</p>
      <div className="kg-slots">
        {parts.map((_, i) => (
          <div key={i} className={"kg-slot" + (slots[i] ? " full" : "")}>
            {slots[i] ? <Cell v={slots[i].v} /> : <span className="kg-num">{ar(i + 1)}</span>}
          </div>
        ))}
      </div>
      <div className="kg-pool">
        {pool.map((it) => (
          <button key={it.i} className="kg-card img tiny" onClick={() => tap(it)}>
            <Cell v={it.v} />
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------- تلوين وتتبّع على صورة النشاط ---------- */
function DrawView({ sc, onDone }) {
  const cv = useRef(null);
  const [col, setCol] = useState("#e53935");
  const [inked, setInked] = useState(0);
  const drawing = useRef(false);
  const last = useRef(null);
  useEffect(() => {
    const c = cv.current; if (!c) return;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2; c.height = r.height * 2;
    const g = c.getContext("2d"); g.lineCap = g.lineJoin = "round"; g.lineWidth = 8;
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
    <div className="kg-screen-body kg-drawbody">
      <p className="kg-ask">{sc.b.heading}</p>
      <div className="kg-drawwrap">
        <Img src={sc.b.image} className="drawbg" />
        <canvas ref={cv} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} />
      </div>
      <div className="kg-palette">
        {colours.map((c) => (
          <button key={c} style={{ background: c }} className={c === col ? "on" : ""} onClick={() => { sfx.tap(); setCol(c); }} aria-label="لون" />
        ))}
        <button className="kg-wipe" onClick={wipe}>امسح</button>
      </div>
      <button className="kg-btn go" disabled={inked < 8} onClick={() => { sfx.correct(); playUrl("/arabic/v/bravo1.m4a"); onDone(); }}>
        {inked < 8 ? "ارسم بصباعك الأول ✍️" : "خلصت ✓"}
      </button>
    </div>
  );
}

/* ---------- كلام مفتوح ---------- */
function OpenView({ sc, base, onDone, has }) {
  const it = sc.it || {};
  const [txt, setTxt] = useState("");
  const qName = `${sc.b.id}-${sc.i + 1}`;
  const qAudio = (!has || has(qName)) ? `${base}${qName}.m4a` : "";
  return (
    <div className="kg-screen-body">
      <p className="kg-ask">{it.prompt || sc.b.heading}</p>
      {it.img && <div className="kg-stage"><Img src={it.img} className="scene" /></div>}
      <textarea className="kg-ta" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="اكتب اللي عايز تقوله… أو قوله بصوتك للي جانبك" />
      {(it.ideas || []).length > 0 && (
        <div className="kg-ideas">
          {it.ideas.map((idea, k) => (
            <button key={k} className="kg-idea" onClick={() => playUrl(qAudio, idea)}>{idea}</button>
          ))}
        </div>
      )}
      <div className="kg-row">
        <button className="kg-btn ghost" onClick={() => playUrl(qAudio, it.prompt || sc.b.heading)}>🔊 اسمع السؤال</button>
        <button className="kg-btn go" onClick={() => { sfx.tap(); onDone(); }}>
          {txt.trim().length > 3 ? "تمام ✓" : "قلت إجابتي ✓"}
        </button>
      </div>
    </div>
  );
}

/* ---------- المشغّل ---------- */
function Player({ lesson, unitPath, onExit, onFinish }) {
  const slug = lesson.slug;
  const base = `${unitPath}/${slug}/v/`;
  const clips = useMemo(() => new Set(lesson.clips || []), [lesson]);
  const has = (name) => clips.has(name);
  const clipName = (b, n) => b.id + (PER_ITEM.includes(b.type) && (b.items || []).length > 1 ? "-" + (n + 1) : "");
  const screens = useMemo(() => screensOf(lesson), [lesson]);
  const total = screens.filter((s) => SCORED.includes(s.b.type)).length;
  const [i, setI] = useState(0);
  const [solved, setSolved] = useState({});
  const sc = screens[i];
  const got = screens.filter((s, k) => SCORED.includes(s.b.type) && solved[k]).length;
  const lastUrl = useRef("");
  const done = () => {
    if (solved[i]) return;
    const sv = { ...solved, [i]: true };
    setSolved(sv);
    setTimeout(() => {
      if (i + 1 >= screens.length) onFinish(screens.filter((s, k) => SCORED.includes(s.b.type) && sv[k]).length, total);
      else setI(i + 1);
    }, 700);
  };
  useEffect(() => {
    if (!sc) return;
    const name = clipName(sc.b, sc.i);
    lastUrl.current = has(name) ? `${base}${name}.m4a` : "";
    playUrl(lastUrl.current, has(name) ? sc.b.concept : "");
  }, [i]);
  const replay = () => { sfx.tap(); if (lastUrl.current) playUrl(lastUrl.current, sc.b.concept); };
  const V = { story: StoryView, vocab: VocabView, mcq: ChoiceView, multi: MultiView, match: MatchView, sort: SortView, order: OrderView, draw: DrawView, open: OpenView, rate: OpenView }[sc.b.type] || OpenView;
  return (
    <div className="kg-player">
      <div className="kg-pbar"><i style={{ width: ((i + (solved[i] ? 1 : 0)) / screens.length) * 100 + "%" }} /></div>
      <div className="kg-pmeta">
        <button className="kg-mini" onClick={onExit}>→ الدروس</button>
        <button className="kg-mini" onClick={replay} aria-label="اسمع تاني">🔊</button>
        <span className="kg-type">{KIND[sc.b.type] || sc.b.type}</span>
        {total > 0 && <span className="kg-stars"><i>⭐</i><span>{ar(got)} من {ar(total)}</span></span>}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>
          <V sc={sc} base={base} onDone={done} has={has} />
        </motion.div>
      </AnimatePresence>
      <p className="kg-hint kg-concept">{sc.b.concept}</p>
    </div>
  );
}

/* ---------- الشاشة الرئيسية للحضانة ---------- */
export default function KgScreen({ onExit }) {
  const [view, setView] = useState({ name: "years" });
  const [stars, setStars] = useState(loadStars);
  const [lessons, setLessons] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { unlockAudio(); }, []);

  const openUnit = async (year, unit) => {
    setView({ name: "lessons", year, unit });
    setLessons(null); setErr("");
    try {
      const list = await getJSON(unit.path + "/lessons.json");
      setLessons(list);
    } catch (e) { setErr("مش قادر أحمّل دروس الوحدة"); setLessons([]); }
  };
  const openLesson = async (year, unit, row) => {
    setErr("");
    try {
      const l = await getJSON(`${unit.path}/${row.slug}/lesson.json`);
      setLesson({ ...l, slug: row.slug, unitPath: unit.path, unitId: unit.id, yearId: year.id });
      setView({ name: "play", year, unit, row });
    } catch (e) { setErr("مش قادر أحمّل الدرس"); }
  };

  const finish = (got, max) => {
    const key = `${lesson.yearId}/${lesson.unitId}/${lesson.slug}`;
    const best = Math.max(stars[key] || 0, got);
    const next = { ...stars, [key]: best };
    setStars(next); saveStars(next);
    sfx.win();
    setView({ name: "done", got, max, year: view.year, unit: view.unit });
  };

  const top = (title, back) => (
    <div className="kg-top">
      <button className="kg-mini" onClick={() => { sfx.tap(); back ? back() : onExit(); }} aria-label="رجوع"><NavIcon name="back" size={20} /></button>
      <span className="kg-title">{title}</span>
      <span className="kg-stars"><i>⭐</i><span>{ar(Object.values(stars).reduce((a, b) => a + b, 0))}</span></span>
    </div>
  );

  if (view.name === "years") {
    return (
      <div className="kg-wrap">
        {top("الحضانة")}
        <p className="kg-lead">منهج اللغة العربية — نفس ترتيب الوحدات والدروس، بالصور والصوت.</p>
        <div className="kg-years">
          {YEARS.map((y) => (
            <motion.button key={y.id} whileTap={{ scale: 0.96 }} className="kg-year"
              onClick={() => { sfx.tap(); setView({ name: "units", year: y }); }}>
              <span className="kg-year-badge">{y.label}</span>
              <span className="kg-year-name">{y.sub}</span>
              <span className="kg-year-sub">{ar(y.units.length)} وحدات</span>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  if (view.name === "units") {
    const y = view.year;
    return (
      <div className="kg-wrap">
        {top(y.sub, () => setView({ name: "years" }))}
        <div className="kg-units">
          {y.units.map((u) => (
            <button key={u.id} className="kg-unit" style={{ "--u": u.color }} onClick={() => { sfx.tap(); openUnit(y, u); }}>
              <span className="kg-unit-title">{u.title}</span>
              <span className="kg-unit-sub">{y.label}</span>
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
        {top(unit.title, () => setView({ name: "units", year }))}
        {err && <p className="kg-hint">{err}</p>}
        {!lessons && <p className="kg-lead">بجيب الدروس…</p>}
        <div className="kg-lessons">
          {(lessons || []).map((row, k) => {
            const key = `${year.id}/${unit.id}/${row.slug}`;
            return (
              <button key={row.slug} className="kg-lesson" onClick={() => { sfx.tap(); openLesson(year, unit, row); }}>
                <span className="kg-lesson-num">{ar(k + 1)}</span>
                <Img src={row.cover} className="thumb" />
                <span className="kg-lesson-body"><b>{row.title}</b></span>
                {stars[key] > 0 && <span className="kg-lesson-star">⭐ {ar(stars[key])}</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (view.name === "play" && lesson) {
    return (
      <div className="kg-wrap">
        {top(lesson.title, () => setView({ name: "lessons", year: view.year, unit: view.unit }))}
        {err && <p className="kg-hint">{err}</p>}
        <Player lesson={lesson} unitPath={lesson.unitPath} onExit={() => setView({ name: "lessons", year: view.year, unit: view.unit })} onFinish={finish} />
      </div>
    );
  }

  const { got = 0, max = 0 } = view;
  return (
    <div className="kg-wrap">
      {top(lesson ? lesson.title : "الحضانة", () => setView({ name: "lessons", year: view.year, unit: view.unit }))}
      <div className="kg-screen-body kg-done">
        <div className="kg-trophy">{got >= max && max > 0 ? "🏆" : "👏"}</div>
        <h3 className="kg-h3">خلصت الدرس!</h3>
        <p className="kg-text">جبت {ar(got)} من {ar(max)}</p>
        <button className="kg-btn go" onClick={() => setView({ name: "lessons", year: view.year, unit: view.unit })}>رجوع للدروس</button>
      </div>
    </div>
  );
}
