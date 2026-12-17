import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "./content.js";
import { SKILL_GROUPS, loadStats, clearStats } from "./settings.js";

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
          <h2 className="h2">ركن ولي الأمر</h2>
          <button className="icon small-icon" onClick={onClose} aria-label="إغلاق">✕</button>
        </div>

        {!unlocked ? (
          <form className="parent-gate" onSubmit={checkGate}>
            <p className="hint">للكبار فقط — اكتب ناتج المسألة للدخول:</p>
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
              placeholder="اكتب الرقم هنا"
              autoFocus
            />
            <button type="submit" className="cta">دخول</button>
          </form>
        ) : (
          <div className="parent-body">
            <section className="parent-sec">
              <h3 className="h3">تقدم {CONFIG.childName} (⭐ {totalStars} نجمة)</h3>
              <div className="skill-list">
                {skillSummary.map((s) => (
                  <div key={s.id} className="skill-row">
                    <span className="skill-name">{s.label}</span>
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

            <section className="parent-sec">
              <h3 className="h3">الإعدادات</h3>
              <label className="toggle-row">
                <span>صور واقعية بدل الرسومات</span>
                <input
                  type="checkbox"
                  checked={settings.realisticImages}
                  onChange={(e) => onUpdateSettings({ ...settings, realisticImages: e.target.checked })}
                />
              </label>
              <label className="toggle-row">
                <span>المؤثرات الصوتية (تصفيق ونغمات)</span>
                <input
                  type="checkbox"
                  checked={settings.sfxEnabled}
                  onChange={(e) => onUpdateSettings({ ...settings, sfxEnabled: e.target.checked })}
                />
              </label>
              <label className="toggle-row">
                <span>إظهار اسم الصورة بعد الإجابة الصح</span>
                <input
                  type="checkbox"
                  checked={settings.showLabelsAfterAnswer}
                  onChange={(e) => onUpdateSettings({ ...settings, showLabelsAfterAnswer: e.target.checked })}
                />
              </label>
            </section>

            <section className="parent-sec">
              <h3 className="h3">صورة {CONFIG.childName}</h3>
              <div className="photo-actions">
                <label className="mini-btn">
                  تغيير الصورة من الجهاز
                  <input type="file" accept="image/*" hidden onChange={handlePhotoUpload} />
                </label>
                {settings.customPhoto && (
                  <button
                    className="mini-btn danger"
                    onClick={() => onUpdateSettings({ ...settings, customPhoto: "" })}
                  >
                    رجوع للصورة الأصلية
                  </button>
                )}
              </div>
            </section>

            <section className="parent-sec">
              {!confirmReset ? (
                <button className="mini-btn danger" onClick={() => setConfirmReset(true)}>
                  إعادة ضبط النجوم والإحصائيات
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
                    تأكيد المسح
                  </button>
                  <button className="mini-btn" onClick={() => setConfirmReset(false)}>
                    إلغاء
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
