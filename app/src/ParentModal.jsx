import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CONFIG, kid, fillName } from "./content.js";
import { SKILL_GROUPS, loadStats, clearStats } from "./settings.js";
import { ENV_STORE, ENV_SETUP, ENV_QUESTIONS, PRACTICAL_ACTIVITIES } from "./practical.js";
import Ill from "./Ill.jsx";
import AccountPanel from "./AccountPanel.jsx";
import { t } from "./i18n.js";

const today = () => new Date().toISOString().slice(0, 10);
function loadEnv() {
  try {
    return JSON.parse(localStorage.getItem(ENV_STORE) || "{}") || {};
  } catch {
    return {};
  }
}
function saveEnv(v) {
  try {
    localStorage.setItem(ENV_STORE, JSON.stringify(v));
  } catch {
    /* private mode: state stays in memory for this session */
  }
}
function weekStart() {
  const d = new Date();
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d.toISOString().slice(0, 10);
}
function daysSince(iso) {
  if (!iso) return null;
  const a = new Date(iso + "T00:00:00");
  const b = new Date(today() + "T00:00:00");
  return Math.max(0, Math.round((b - a) / 86400000));
}

/* «بيئة تميم»: تجهيز البيت، وتدوير الأنشطة، وملاحظة أسبوعية. للكبار بس. */
function EnvPanel() {
  const [env, setEnv] = useState(loadEnv);
  const update = (fn) => {
    const next = { ...env };
    fn(next);
    setEnv(next);
    saveEnv(next);
  };

  const setup = env.setup || {};
  const ready = ENV_SETUP.filter((i) => setup[i.id]).length;
  const rotation = env.rotation || null;
  const outIds = rotation && Array.isArray(rotation.ids) ? rotation.ids : [];
  const outList = outIds.map((id) => PRACTICAL_ACTIVITIES.find((a) => a.id === id)).filter(Boolean);
  const since = rotation ? daysSince(rotation.at) : null;
  const stale = since === null || since >= 7;

  const notes = env.notes || [];
  const week = weekStart();
  const current = notes.find((n) => n.week === week) || { week, q1: "", q2: "", q3: "" };
  const older = notes
    .filter((n) => n.week !== week)
    .sort((a, b) => (a.week < b.week ? 1 : -1))
    .slice(0, 4);

  const rotate = () => {
    const pool = PRACTICAL_ACTIVITIES.filter((a) => outIds.indexOf(a.id) === -1);
    const from = pool.length >= 3 ? pool : PRACTICAL_ACTIVITIES;
    update((next) => {
      next.rotation = { ids: from.slice(0, 3).map((a) => a.id), at: today() };
    });
  };

  const setAnswer = (qid, val) => {
    update((next) => {
      const rest = (next.notes || []).filter((n) => n.week !== week);
      const cur = { ...current, [qid]: val, at: today() };
      next.notes = [...rest, cur].sort((a, b) => (a.week < b.week ? -1 : 1));
    });
  };

  return (
    <section className="parent-sec">
      <h3 className="h3">{t("بيئة تميم")}</h3>
      <p className="hint">
        {t("البيئة اللي بيجهّزها الكبير. الأنشطة نفسها في «شغل بإيدك»، وأربعة لستة بس على الرف في المرة.")}
      </p>

      <div className="env-block">
        <h4 className="env-h">{t("تجهيز البيت — {a} من {b} جاهز", { a: ready, b: ENV_SETUP.length })}</h4>
        {ENV_SETUP.map((item) => (
          <label key={item.id} className="toggle-row">
            <span>{t(item.label)}</span>
            <input
              type="checkbox"
              checked={!!setup[item.id]}
              onChange={(e) =>
                update((next) => {
                  next.setup = { ...(next.setup || {}), [item.id]: e.target.checked };
                })
              }
            />
          </label>
        ))}
      </div>

      <div className="env-block">
        <h4 className="env-h">{t("الأنشطة اللي على الرف الأسبوع ده")}</h4>
        {outList.length ? (
          <ul className="env-list">
            {outList.map((a) => (
              <li key={a.id}>
                <span className="env-ico"><Ill e={a.emoji} forceIcon /></span> {t(a.name)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="hint">{t("لسه ما اخترناش. تلاتة بس، والندرة هي اللي بتخلي الرف يجذب.")}</p>
        )}
        <p className="hint">
          {rotation
            ? since === 0
              ? t("آخر تدوير النهاردة.")
              : t("آخر تدوير من {n} يوم.", { n: since })
            : t("مفيش تدوير لسه.")}
          {stale ? t(" الأسبوع خلص، دوّر الأنشطة.") : ""}
        </p>
        <button className={"mini-btn" + (stale ? " env-nudge" : "")} onClick={rotate}>
          {t("دوّر الأنشطة (تلاتة يخرجوا وتلاتة يدخلوا)")}
        </button>
      </div>

      <div className="env-block">
        <h4 className="env-h">{t("ملاحظة الأسبوع")}</h4>
        <p className="hint">{t("تلات أسئلة بس. سطر واحد في كل واحد كفاية.")}</p>
        {ENV_QUESTIONS.map((q) => (
          <label key={q.id} className="env-q">
            <span>{t(q.label)}</span>
            <textarea
              className="env-input"
              rows={2}
              value={current[q.id] || ""}
              onChange={(e) => setAnswer(q.id, e.target.value)}
            />
          </label>
        ))}
        {older.length > 0 && (
          <details className="env-old">
            <summary>{t("ملاحظات أسبوع سابق")}</summary>
            {older.map((n) => (
              <div key={n.week} className="env-old-row">
                <b>{n.week}</b>
                {ENV_QUESTIONS.map((q) =>
                  n[q.id] ? (
                    <span key={q.id}>
                      {t(q.label)} {n[q.id]}
                    </span>
                  ) : null
                )}
              </div>
            ))}
          </details>
        )}
      </div>
    </section>
  );
}

function resizeImageToDataUrl(file, maxSize = 400) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ParentModal({ settings, onUpdateSettings, totalStars, onResetStars, onClose }) {
  const challenge = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 5);
    const b = 2 + Math.floor(Math.random() * 5);
    return { a, b, ans: a + b };
  }, []);

  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState("");
  const [err, setErr] = useState(false);
  const [stats, setStats] = useState(() => loadStats());
  const [confirmReset, setConfirmReset] = useState(false);

  const checkGate = (e) => {
    e.preventDefault();
    if (parseInt(answer.trim(), 10) === challenge.ans) {
      setUnlocked(true);
      setErr(false);
    } else {
      setErr(true);
      setAnswer("");
    }
  };

  const skillSummary = useMemo(() => {
    return SKILL_GROUPS.map((g) => {
      let ok = 0;
      let wrong = 0;
      for (const t of g.types) {
        if (stats[t]) {
          ok += stats[t].ok || 0;
          wrong += stats[t].wrong || 0;
        }
      }
      const total = ok + wrong;
      const pct = total > 0 ? Math.round((ok / total) * 100) : null;
      return { ...g, ok, wrong, total, pct };
    });
  }, [stats]);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageToDataUrl(file, 400);
      onUpdateSettings({ ...settings, customPhoto: dataUrl });
    } catch (ex) {}
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="modal-card"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 className="h2">{t("ركن ولي الأمر")}</h2>
          <button className="icon small-icon" onClick={onClose} aria-label={t("إغلاق")}>✕</button>
        </div>

        {!unlocked ? (
          <form className="parent-gate" onSubmit={checkGate}>
            <p className="hint">{t("للكبار فقط — اكتب ناتج المسألة للدخول:")}</p>
            <div className="gate-math">
              {challenge.a} + {challenge.b} = ؟
            </div>
            <input
              type="number"
              inputMode="numeric"
              className={"gate-input" + (err ? " bad" : "")}
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setErr(false);
              }}
              placeholder={t("اكتب الرقم هنا")}
              autoFocus
            />
            <button type="submit" className="cta">{t("دخول")}</button>
          </form>
        ) : (
          <div className="parent-body">
            <section className="parent-sec">
              <h3 className="h3">{t("تقدم {x} (⭐ {n} نجمة)", { x: t(CONFIG.childName), n: totalStars })}</h3>
              <div className="skill-list">
                {skillSummary.map((s) => (
                  <div key={s.id} className="skill-row">
                    <span className="skill-name">{t(s.label)}</span>
                    <div className="skill-bar">
                      <span
                        className="skill-fill"
                        style={{
                          width: s.pct == null ? "0%" : `${s.pct}%`,
                          background: s.pct == null ? "#e8d7c1" : s.pct >= 75 ? "#3aa64b" : s.pct >= 50 ? "#f0a03c" : "#e2564f",
                        }}
                      />
                    </div>
                    <span className="skill-pct">{s.pct == null ? "—" : `${s.pct}%`}</span>
                  </div>
                ))}
              </div>
            </section>

            <AccountPanel />

            <EnvPanel />

            <section className="parent-sec">
              <h3 className="h3">{t("اللغة")}</h3>
              <p className="hint">{t("لغة التطبيق")}</p>
              <div className="lang-pick" role="group" aria-label={t("لغة التطبيق")}>
                {[
                  { id: "ar", label: "عربي", mark: "AR" },
                  { id: "en", label: "إنجليزي", mark: "EN" },
                ].map((o) => (
                  <button
                    key={o.id}
                    className={"lang-btn" + ((settings.language || "ar") === o.id ? " on" : "")}
                    aria-pressed={(settings.language || "ar") === o.id}
                    onClick={() => {
                      if ((settings.language || "ar") === o.id) return;
                      onUpdateSettings({ ...settings, language: o.id });
                    }}
                  >
                    <span className="lang-mark">{o.mark}</span>
                    <span className="lang-name">{t(o.label)}</span>
                  </button>
                ))}
              </div>
              <p className="hint">
                {t("الصوت المسجّل عربي. الصوت الإنجليزي بيتسجل دلوقتي، ولحد ما يخلص التطبيق بيستخدم صوت الجهاز.")}
              </p>
            </section>

            <section className="parent-sec">
              <h3 className="h3">{t("الإعدادات")}</h3>
              <label className="toggle-row">
                <span>{t("صور واقعية بدل الرسومات")}</span>
                <input
                  type="checkbox"
                  checked={settings.realisticImages}
                  onChange={(e) => onUpdateSettings({ ...settings, realisticImages: e.target.checked })}
                />
              </label>
              <label className="toggle-row">
                <span>{t("المؤثرات الصوتية (تصفيق ونغمات)")}</span>
                <input
                  type="checkbox"
                  checked={settings.sfxEnabled}
                  onChange={(e) => onUpdateSettings({ ...settings, sfxEnabled: e.target.checked })}
                />
              </label>
              <label className="toggle-row">
                <span>{t("إظهار اسم الصورة بعد الإجابة الصح")}</span>
                <input
                  type="checkbox"
                  checked={settings.showLabelsAfterAnswer}
                  onChange={(e) => onUpdateSettings({ ...settings, showLabelsAfterAnswer: e.target.checked })}
                />
              </label>
            </section>

            <section className="parent-sec">
              <h3 className="h3">{t("صورة {x}", { x: kid() })}</h3>
              <div className="photo-actions">
                <label className="mini-btn">
                  {t("تغيير الصورة من الجهاز")}
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
                {settings.customPhoto && (
                  <button
                    className="mini-btn danger"
                    onClick={() => onUpdateSettings({ ...settings, customPhoto: "" })}
                  >
                    {t("رجوع للصورة الأصلية")}
                  </button>
                )}
              </div>
            </section>

            <section className="parent-sec">
              {!confirmReset ? (
                <button className="mini-btn danger" onClick={() => setConfirmReset(true)}>
                  {t("إعادة ضبط النجوم والإحصائيات")}
                </button>
              ) : (
                <div className="photo-actions">
                  <button
                    className="mini-btn danger"
                    onClick={() => {
                      onResetStars();
                      clearStats();
                      setStats({});
                      setConfirmReset(false);
                    }}
                  >
                    {t("تأكيد المسح")}
                  </button>
                  <button className="mini-btn" onClick={() => setConfirmReset(false)}>
                    {t("إلغاء")}
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </motion.div>
    </div>
  );
}
