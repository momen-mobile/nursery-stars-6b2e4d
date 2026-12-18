import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { SOCIAL_SECTIONS, CLAY_SECTIONS, PLATFORMS, findByCode } from "./media.js";
import { sfx, unlockAudio } from "./audio.js";
import { NavIcon } from "./NavIcons.jsx";
import { FullScreenButton } from "./FullScreen.jsx";

/* فتح اللينك في تاب جديد: كل لينكات فيسبوك وإنستجرام وتيك توك بتتفتح برة التطبيق */
function openLink(url) {
  try {
    window.open(url, "_blank", "noopener,noreferrer");
  } catch (e) {
    location.href = url;
  }
}

const clean = (v) => String(v || "").toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 4);

function CodeBox() {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const inputRef = useRef(null);

  const tryOpen = (raw) => {
    const value = clean(raw);
    if (value.length < 4) {
      setMsg("اكتب أربع حروف");
      return;
    }
    const hit = findByCode(value);
    if (!hit) {
      setMsg("الكود ده مش موجود. بص على الكارت تاني واكتب الأربع حروف اللي عليه.");
      return;
    }
    setMsg("");
    sfx.tap();
    openLink(hit.u);
    setCode("");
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
        {msg || "الكود مكتوب على كل كارت. اكتبه هنا ويفتح على التلفزيون."}
      </p>
    </div>
  );
}

function Card({ item, index }) {
  const pf = PLATFORMS[item.p] || { label: item.p };
  return (
    <motion.a
      className="media-card"
      href={item.u}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(0.03 * index, 0.4), type: "spring", stiffness: 420, damping: 26 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => {
        unlockAudio();
        sfx.tap();
      }}
    >
      <span className="media-top">
        <span className={"pf pf-" + item.p}>{pf.label}</span>
        <span className="code-chip" title="كود الفيديو">{item.c}</span>
      </span>
      <span className="media-title">{item.t}</span>
      <span className="media-desc">{item.d}</span>
      <span className="media-needs">{item.n}</span>
      <span className="media-acct">{item.a}</span>
    </motion.a>
  );
}

export default function MediaTab({ kind, onExit }) {
  const clay = kind === "clay";
  const sections = clay ? CLAY_SECTIONS : SOCIAL_SECTIONS;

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
            : "فيديوهات أنشطة مونتيسوري وحسية وحركية من حسابات عربية. الكارت بيفتح الفيديو برة التطبيق."}
        </p>

        <CodeBox />

        {sections.map((s) => (
          <section key={s.id} className="media-section">
            <div className="media-head">
              <h3 className="h3">{s.title}</h3>
              <p className="hint">{s.blurb}</p>
            </div>

            {s.tags.length > 0 && (
              <div className="tag-row">
                {s.tags.map((t) => (
                  <a
                    key={t.p + t.tag}
                    className={"tag-chip tag-" + t.p}
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      unlockAudio();
                      sfx.tap();
                    }}
                  >
                    <span className="tag-pf">{(PLATFORMS[t.p] || {}).label || t.p}</span>
                    <span className="tag-name">#{t.tag}</span>
                  </a>
                ))}
              </div>
            )}

            {s.topics.map((tp) => (
              <div key={tp.k} className="media-topic">
                <h4 className="media-topic-title">{tp.k}</h4>
                <div className="media-grid">
                  {tp.items.map((it, i) => (
                    <Card key={it.c} item={it} index={i} />
                  ))}
                </div>
              </div>
            ))}
          </section>
        ))}

        <p className="hint media-foot">
          الأكواد دي ثابتة، واللينكات ممكن تقف لو صاحب الفيديو مسحه. لو لينك وقف، استخدم أزرار الهاشتاج فوق — دي
          بتفتح بحث المنصة نفسه وبتجيب فيديوهات جديدة على طول.
        </p>
      </div>
    </motion.section>
  );
}
