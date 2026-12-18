import React, { useState } from "react";
import { motion } from "framer-motion";
import { PRACTICAL_ACTIVITIES, HANDS_STORE, ENV_STORE } from "./practical.js";
import { sfx, unlockAudio } from "./audio.js";
import { NavIcon } from "./NavIcons.jsx";
import Ill from "./Ill.jsx";
import { t as tr } from "./i18n.js";

const today = () => new Date().toISOString().slice(0, 10);

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "{}") || {};
  } catch {
    return {};
  }
}
function save(key, obj) {
  try {
    localStorage.setItem(key, JSON.stringify(obj));
  } catch {
    /* private mode: state stays in memory for this session */
  }
}

/* الأيام اللي اتعمل فيها النشاط، من غير تكرار */
export function activityDays(entry) {
  if (!entry) return [];
  const list = Array.isArray(entry.days) ? entry.days.slice() : [];
  if (entry.at && list.indexOf(entry.at) === -1) list.push(entry.at);
  return Array.from(new Set(list)).filter(Boolean).sort();
}

export function currentRotation(env) {
  const r = env && env.rotation;
  if (!r || !Array.isArray(r.ids) || !r.ids.length) return [];
  return r.ids.filter((id) => PRACTICAL_ACTIVITIES.some((a) => a.id === id));
}

export default function HandsScreen({ onExit }) {
  const [store, setStore] = useState(() => load(HANDS_STORE));
  const [env, setEnv] = useState(() => load(ENV_STORE));
  const [openId, setOpenId] = useState(null);

  const markDone = (id) => {
    const next = { ...store };
    const days = activityDays(next[id]);
    const d = today();
    if (days.indexOf(d) === -1) days.push(d);
    next[id] = { days: days.sort(), at: days[days.length - 1] };
    setStore(next);
    save(HANDS_STORE, next);
  };

  const activity = openId ? PRACTICAL_ACTIVITIES.find((a) => a.id === openId) : null;
  const onShelf = currentRotation(env);

  if (activity) {
    const days = activityDays(store[activity.id]);
    const doneToday = days.indexOf(today()) > -1;
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); setOpenId(null); }} aria-label={tr("رجوع")}>
            <NavIcon name="back" size={22} />
          </button>
          <h2 className="h2">{tr(activity.name)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page hands-page">
          <p className="hint">{tr(activity.intro)}</p>

          <div className="hands-block">
            <h3 className="h3">{tr("هات من البيت إيه")}</h3>
            <ul className="know-steps-list">
              {activity.tools.map((tool, i) => (
                <li key={i}>{tr(tool)}</li>
              ))}
            </ul>
          </div>

          <div className="hands-block">
            <h3 className="h3">{tr("إنت تعمل إيه قدامه")}</h3>
            <ol className="know-steps-list">
              {activity.steps.map((st, i) => (
                <li key={i}>{tr(st)}</li>
              ))}
            </ol>
          </div>

          <div className="hands-block hands-error">
            <h3 className="h3">{tr("هو يعرف إنه غلط إزاي")}</h3>
            <p className="hands-error-text">{tr(activity.error)}</p>
          </div>

          <div className="hands-done">
            <button
              className={"cta" + (doneToday ? " ghost-cta" : "")}
              onClick={() => {
                unlockAudio();
                sfx.tap();
                markDone(activity.id);
              }}
            >
              {tr(doneToday ? "عملناها النهاردة" : "عملناها")}
            </button>
            <p className="hint">
              {days.length
                ? tr("اتعمل {n} {unit} · آخر مرة {d}", {
                    n: days.length,
                    unit: tr(days.length === 1 ? "مرة" : "مرات"),
                    d: days[days.length - 1],
                  })
                : tr("لسه ما عملناهاش")}
            </p>
          </div>
        </div>
      </motion.section>
    );
  }

  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onExit(); }} aria-label={tr("رجوع")}>
          <NavIcon name="back" size={22} />
        </button>
        <h2 className="h2">{tr("شغل بإيدك")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page hands-page">
        <p className="hint">
          {tr("اتناشر نشاط حقيقي من الحياة العملية. كل واحد فيهم الغلط فيه بيبان لوحده، من غير ما حد يقول «غلط».")}
        </p>
        {onShelf.length > 0 && (
          <p className="hands-shelf">
            {tr("على الرف الأسبوع ده: {x}", {
              x: onShelf
                .map((id) => {
                  const a = PRACTICAL_ACTIVITIES.find((x) => x.id === id);
                  return a ? tr(a.name) : "";
                })
                .join(" · "),
            })}
          </p>
        )}
        <div className="hands-grid">
          {PRACTICAL_ACTIVITIES.map((a, i) => {
            const days = activityDays(store[a.id]);
            const doneToday = days.indexOf(today()) > -1;
            return (
              <motion.button
                key={a.id}
                className={"hands-card" + (days.length ? " done" : "") + (doneToday ? " today" : "")}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * i, type: "spring", stiffness: 420, damping: 26 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sfx.tap();
                  unlockAudio();
                  setOpenId(a.id);
                }}
              >
                <span className="hands-emoji" aria-hidden="true"><Ill e={a.emoji} forceIcon /></span>
                <span className="hands-name">{tr(a.name)}</span>
                <span className="hands-state">
                  {days.length
                    ? tr("{n} مرة · آخر مرة {d}", { n: days.length, d: days[days.length - 1] })
                    : tr("لسه ما عملناهاش")}
                </span>
              </motion.button>
            );
          })}
        </div>
        <p className="hint">
          {tr("البنود دي بتتجهز في البيت: رف في مستوى إيده، ومن ٤ لـ٦ أنشطة بس عليه. باقي التجهيز في ركن ولي الأمر.")}
        </p>
      </div>
    </motion.section>
  );
}
