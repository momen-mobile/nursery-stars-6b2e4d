import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SOCIAL_SECTIONS, CLAY_SECTIONS, PLATFORMS } from "./media.js";
import { sfx, unlockAudio } from "./audio.js";
import { NavIcon } from "./NavIcons.jsx";
import { FullScreenButton } from "./FullScreen.jsx";

const clean = (v) => String(v || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 4);

/* كل فيديو بيتفتح جوه التطبيق نفسه — مفيش أي حاجة بتطلع برة ولا بتفتح تطبيق يوتيوب */
function ytId(url) {
  const m = String(url).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : "";
}

function ttId(url) {
  const m = String(url).match(/\/video\/(\d+)/);
  return m ? m[1] : "";
}

function fbPage(url) {
  return String(url || "").split("?")[0].replace(/\/+$/, "");
}

function igCode(url) {
  const m = String(url || "").match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
  return m ? { kind: m[1], code: m[2] } : null;
}

function embedOf(item, frameWidth) {
  if (!item) return "";
  if (item.p === "fb") {
    const u = fbPage(item.u);
    // لازم يكون لينك فيديو أو ريل أو صفحة، وإلا بنطلع رسالة «مش راضي يفتح» بدل إطار فاضي
    if (!u || !/facebook\.com\/(?:[^/]+\/videos\/\d+|reel\/\d+|[A-Za-z0-9._-]+\/?$)/.test(u)) return "";
    const tall = true; // فيسبوك هنا كله ريلز موبايل رأسية
    // بلجن فيسبوك بيرسم بمقاس ثابت، فلازم المقاس يطابق الإطار بالظبط وإلا الفيديو يتقص
    const w = Math.max(240, Math.round(frameWidth || 390));
    const h = Math.round(tall ? (w * 16) / 9 : (w * 9) / 16);
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(u)}&show_text=false&width=${w}&height=${h}`;
  }
  if (item.p === "ig") {
    const id = igCode(item.u);
    if (!id) return "";
    return `https://www.instagram.com/${id.kind}/${id.code}/embed/`;
  }
  if (item.p === "yt") {
    const id = ytId(item.u);
    if (!id) return "";
    return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`;
  }
  if (item.p === "tt") {
    const id = ttId(item.u);
    if (!id) return "";
    return `https://www.tiktok.com/embed/v2/${id}`;
  }
  return "";
}

function Player({ item, onClose }) {
  const frameRef = useRef(null);
  const [frameWidth, setFrameWidth] = useState(0);
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => setFrameWidth(Math.round(el.clientWidth || 0));
    measure();
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener("resize", measure);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [item]);
  const src = embedOf(item, frameWidth);
  const vertical = item && (item.p === "tt" || item.p === "ig" || item.p === "fb");
  return (
    <motion.div
      className="player-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className={"player-sheet" + (vertical ? " vertical" : "")}
        initial={{ scale: 0.94, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.96, y: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        {src && (item.p !== "fb" || frameWidth > 0) ? (
          <div className={"player-frame" + (vertical ? " vertical" : "")} ref={frameRef}>
            <iframe
              src={src}
              title={item.t || "فيديو"}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : item.p === "fb" ? (
          <div className={"player-frame" + (vertical ? " vertical" : "")} ref={frameRef} />
        ) : (
          <div className="player-missing">الفيديو ده مش راضي يفتح دلوقتي. جرّب كارت تاني.</div>
        )}
        <div className="player-bar">
          {item && <span className="player-title">{item.t}</span>}
          {item && <span className="code-chip">{item.c}</span>}
          <button className="player-close" onClick={onClose} aria-label="قفل الفيديو">
            ✕ قفل
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CodeBox({ onOpen, lookup }) {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const inputRef = useRef(null);

  const tryOpen = (raw) => {
    const value = clean(raw);
    if (value.length < 4) {
      setMsg("اكتب أربع حروف");
      return;
    }
    const hit = lookup.get(value);
    if (!hit) {
      setMsg("الكود ده مش موجود. بص على الكارت تاني واكتب الأربع حروف اللي عليه.");
      return;
    }
    setMsg("");
    sfx.tap();
    setCode("");
    onOpen(hit);
    if (inputRef.current) inputRef.current.focus();
  };

  const onChange = (e) => {
    const next = clean(e.target.value);
    setCode(next);
    setMsg("");
    if (next.length === 4) tryOpen(next);
  };

  return (
    <div className="code-box">
      <div className="code-row">
        <span className="code-label">اكتب الكود</span>
        <input
          ref={inputRef}
          className="code-input"
          value={code}
          onChange={onChange}
          onKeyDown={(e) => {
            if (e.key === "Enter") tryOpen(code);
          }}
          inputMode="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={4}
          dir="ltr"
          placeholder="ABCD"
          aria-label="اكتب كود الفيديو"
        />
        <motion.button
          className="code-go"
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            unlockAudio();
            tryOpen(code);
          }}
        >
          افتح
        </motion.button>
      </div>
      <p className={"code-hint" + (msg ? " code-err" : "")}>
        {msg || "الكود مكتوب على كل كارت. اكتبه هنا ويفتح جوه التطبيق."}
      </p>
    </div>
  );
}

function Card({ item, index, onPlay }) {
  const pf = PLATFORMS[item.p] || { label: item.p };
  return (
    <motion.button
      type="button"
      className="media-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(0.03 * index, 0.4), type: "spring", stiffness: 420, damping: 26 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        unlockAudio();
        sfx.tap();
        onPlay(item);
      }}
    >
      <span className="media-top">
        <span className="media-tags">
          <span className={"pf pf-" + item.p}>{pf.label}</span>
          {item.l ? (
            <span className={"lang-chip lang-" + item.l} title="لغة الفيديو">
              {item.l === "en" ? "English" : "عربي"}
            </span>
          ) : null}
        </span>
        <span className="code-chip" title="كود الفيديو">{item.c}</span>
      </span>
      <span className="media-title">{item.t}</span>
      <span className="media-desc">{item.d}</span>
      <span className="media-needs">{item.n}</span>
      <span className="media-acct">{item.a}</span>
    </motion.button>
  );
}

export default function MediaTab({ kind, onExit }) {
  const clay = kind === "clay";
  // يوتيوب وفيسبوك وانستجرام: التلاتة بيتشغّلوا جوه التطبيق بالـ embed الرسمي.
  // تيك توك بيفتح شاشة «Watch now» بتطلع برة التطبيق، فمش بنعرضه.
  const sections = useMemo(() => {
    const src = clay ? CLAY_SECTIONS : SOCIAL_SECTIONS;
    return src
      .map((s) => ({
        ...s,
        topics: s.topics
          .map((tp) => ({ ...tp, items: tp.items.filter((it) => it.p === "yt" || it.p === "fb" || it.p === "ig") }))
          .filter((tp) => tp.items.length > 0),
      }))
      .filter((s) => s.topics.length > 0);
  }, [clay]);

  const lookup = useMemo(() => {
    const m = new Map();
    sections.forEach((s) => s.topics.forEach((tp) => tp.items.forEach((it) => m.set(it.c, it))));
    return m;
  }, [sections]);

  // لينك مباشر لفيديو معين: ?tab=social&code=5TVM
  useEffect(() => {
    try {
      const c = new URLSearchParams(location.search).get("code");
      if (!c) return;
      const hit = lookup.get(clean(c));
      if (hit) setPlaying(hit);
    } catch (e) {}
  }, [lookup]);
  const [playing, setPlaying] = useState(null);

  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button
          className="icon"
          onClick={() => {
            sfx.tap();
            onExit();
          }}
          aria-label="رجوع"
        >
          <NavIcon name="back" size={22} />
        </button>
        <h2 className="h2">{clay ? "صلصال" : "سوشيال ميديا"}</h2>
        <FullScreenButton className="icon" />
      </div>

      <div className="tabpage media-page">
        <p className="hint">
          {clay
            ? "فيديوهات صلصال عربي — فوم أو صلصال عادي أو طين. افتح الفيديو وجرّبه بإيدك مع تميم."
            : "فيديوهات أنشطة مونتيسوري وحسية وحركية من حسابات عربية. الفيديو بيفتح جوه التطبيق."}
        </p>

        <CodeBox onOpen={setPlaying} lookup={lookup} />

        {sections.map((s) => (
          <section key={s.id} className="media-section">
            <div className="media-head">
              <h3 className="h3">{s.title}</h3>
              <p className="hint">{s.blurb}</p>
            </div>

            {s.topics.map((tp) => (
              <div key={tp.k} className="media-topic">
                <h4 className="media-topic-title">{tp.k}</h4>
                <div className="media-grid">
                  {tp.items.map((it, i) => (
                    <Card key={it.c} item={it} index={i} onPlay={setPlaying} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        <p className="hint media-foot">
          الأكواد دي ثابتة. كل الفيديوهات بتتفتح جوه التطبيق ومش بتطلعك برة. لو كارت مش راضي يفتح، صاحب الفيديو
          يكون مسحه — استخدم كارت تاني في نفس الموضوع.
        </p>
      </div>

      <AnimatePresence>
        {playing && <Player item={playing} onClose={() => setPlaying(null)} />}
      </AnimatePresence>
    </motion.section>
  );
}
