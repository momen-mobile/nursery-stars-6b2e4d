import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "./content.js";
import {
  cloudConfigured,
  supabase,
  sendMagicLink,
  signInWithPassword,
  signOut,
  fetchEntitlement,
  listChildren,
  createChild,
  choosePlan,
  arError,
} from "./cloud.js";

/* ============================================================
   طبقة الحساب والاشتراك — فوق نفس التطبيق، بنفس لغته البصرية.
   ============================================================ */

const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (v) => String(v).split("").map((c) => (/\d/.test(c) ? AR[Number(c)] : c)).join("");

const CloudContext = createContext(null);
export const useCloud = () => useContext(CloudContext);

/* ---------- شاشة انتظار ---------- */
function Splash() {
  return (
    <div className="saas-screen saas-center">
      <h1 className="title">يلا نتعلم</h1>
      <p className="saas-lead">لحظة واحدة…</p>
    </div>
  );
}

/* ---------- الدخول والتسجيل ---------- */
function AuthFlow({ onDone }) {
  const [mode, setMode] = useState("in"); // in | up
  const [step, setStep] = useState("email"); // email | password | sent
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const validEmail = /^.+@.+\..+$/.test(email.trim());

  const send = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await sendMagicLink(email);
    setBusy(false);
    if (err) setError(arError(err));
    else setStep("sent");
  };

  const withPassword = async () => {
    setBusy(true);
    setError(null);
    const { error: err } = await signInWithPassword(email, password);
    setBusy(false);
    if (err) setError(arError(err));
    else onDone();
  };

  if (step === "sent") {
    return (
      <div className="saas-screen">
        <button className="icon ghost" onClick={() => { setError(null); setStep("email"); }} aria-label="رجوع">
          <span className="nav-back">‹</span>
        </button>
        <div className="saas-star">⭐</div>
        <h1 className="saas-title">شوف إيميلك</h1>
        <p className="saas-lead">
          بعتنا لينك على <b dir="ltr">{email.trim().toLowerCase()}</b>. دوس عليه وهتدخل على طول.
        </p>
        <div className="saas-note">اللينك صالح ٣٠ دقيقة.</div>
        {error && <div className="saas-err">{error}</div>}
        <div className="saas-grow" />
        <button className="cta saas-cta" disabled={busy} onClick={send}>
          {busy ? "بنبعت…" : "ابعت اللينك تانى"}
        </button>
        <button className="saas-link" onClick={() => { setError(null); setStep("email"); }}>
          غيّر الإيميل
        </button>
      </div>
    );
  }

  if (step === "password") {
    return (
      <div className="saas-screen">
        <button className="icon ghost" onClick={() => { setError(null); setStep("email"); }} aria-label="رجوع">
          <span className="nav-back">‹</span>
        </button>
        <h1 className="saas-title">أهلاً بيك تانى</h1>
        <p className="saas-lead">اكتب كلمة السر بتاعت حسابك.</p>
        <div className="saas-email" dir="ltr">{email.trim().toLowerCase()}</div>
        <input
          className="saas-field"
          type="password"
          dir="ltr"
          placeholder="كلمة السر"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && password && withPassword()}
        />
        {error && <div className="saas-err">{error}</div>}
        <div className="saas-grow" />
        <button className="cta saas-cta" disabled={!password || busy} onClick={withPassword}>
          {busy ? "بندخّل…" : "دخول"}
        </button>
        <button className="saas-link" disabled={busy} onClick={send}>
          مش فاكر كلمة السر؟ ابعتلى لينك على الإيميل
        </button>
      </div>
    );
  }

  return (
    <div className="saas-screen">
      <h1 className="title saas-brand">يلا نتعلم</h1>
      <h2 className="saas-title">{mode === "up" ? "أول أسبوع مجانى" : "إيميلك إيه؟"}</h2>
      <p className="saas-lead">
        {mode === "up"
          ? "اكتب إيميلك، وهنبعتلك لينك تدوس عليه وتدخل. من غير كلمة سر."
          : "هنحفظ تقدّم طفلك على حسابك."}
      </p>
      <input
        className="saas-field"
        type="email"
        dir="ltr"
        inputMode="email"
        autoComplete="email"
        placeholder="name@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && validEmail && (mode === "up" ? send() : setStep("password"))}
      />
      {error && <div className="saas-err">{error}</div>}
      <div className="saas-grow" />
      <button
        className="cta saas-cta"
        disabled={!validEmail || busy}
        onClick={() => (mode === "up" ? send() : setStep("password"))}
      >
        {busy ? "…" : mode === "up" ? "ابعتلى اللينك" : "كمّل"}
      </button>
      <button
        className="saas-link"
        onClick={() => {
          setError(null);
          setMode(mode === "up" ? "in" : "up");
          setStep("email");
        }}
      >
        {mode === "up" ? "عندك حساب؟ ادخل" : "أول مرة؟ اعمل حساب"}
      </button>
    </div>
  );
}

/* ---------- بيانات الطفل ---------- */
function ChildSetup({ onDone }) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [age, setAge] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const ages = [2, 3, 4, 5];

  const save = async () => {
    if (age === null) return;
    setBusy(true);
    setError(null);
    try {
      const child = await createChild({ name, birthYear: new Date().getFullYear() - age });
      onDone(child);
    } catch (e) {
      setError(arError(e.message));
      setBusy(false);
    }
  };

  if (step === 1) {
    return (
      <div className="saas-screen">
        <p className="saas-step">خطوة ١ من ٢</p>
        <h1 className="saas-title">اسم طفلك إيه؟</h1>
        <p className="saas-lead">هننادى عليه باسمه فى التمرين والمدح.</p>
        <input
          className="saas-field saas-field-big"
          placeholder="اكتب الاسم"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && name.trim().length > 1 && setStep(2)}
          autoFocus
        />
        <div className="saas-grow" />
        <button className="cta saas-cta" disabled={name.trim().length < 2} onClick={() => setStep(2)}>
          كمّل
        </button>
      </div>
    );
  }

  return (
    <div className="saas-screen">
      <p className="saas-step">خطوة ٢ من ٢</p>
      <h1 className="saas-title">عمره كام؟</h1>
      <p className="saas-lead">عشان نبدأ من المستوى اللى على قدّه.</p>
      <div className="saas-ages">
        {ages.map((a) => (
          <motion.button
            key={a}
            whileTap={{ scale: 0.96 }}
            className={"saas-age" + (age === a ? " on" : "")}
            onClick={() => setAge(a)}
          >
            {a === 2 ? "سنتين" : `${ar(a)} سنين`}
          </motion.button>
        ))}
      </div>
      {error && <div className="saas-err">{error}</div>}
      <div className="saas-grow" />
      <button className="cta saas-cta" disabled={age === null || busy} onClick={save}>
        {busy ? "بنجهّز…" : "ابدأ الأسبوع المجانى"}
      </button>
      <p className="saas-hint">٧ أيام على حسابنا، ومن غير كارت.</p>
    </div>
  );
}

/* ---------- أرقام حقيقية من التقدّم المحفوظ ---------- */
function readProgress() {
  let stars = 0;
  let right = 0;
  let skills = 0;
  try {
    const s = JSON.parse(localStorage.getItem("tamim-stars-v2") || "{}") || {};
    stars = Object.values(s).reduce((a, b) => a + (Number(b) || 0), 0);
  } catch (e) {}
  try {
    const st = JSON.parse(localStorage.getItem("tamim-stats-v1") || "{}") || {};
    skills = Object.keys(st).length;
    right = Object.values(st).reduce((a, v) => a + (Number(v && v.ok) || 0), 0);
  } catch (e) {}
  return { stars, right, skills };
}

/* ---------- حيطة يوم ٧ ---------- */
function Wall({ child, onPlans }) {
  const { stars, right, skills } = readProgress();
  return (
    <div className="saas-screen">
      <h1 className="title saas-brand">يلا نتعلم</h1>
      <p className="saas-step">الأسبوع المجانى خلص</p>
      <h2 className="saas-title">
        {child && child.name ? `${child.name} لعب واتعلم` : "طفلك لعب واتعلم"}
      </h2>
      <div className="saas-stats">
        <div className="saas-stat">
          <b>{ar(stars)}</b>
          <span>نجوم</span>
        </div>
        <div className="saas-stat">
          <b>{ar(right)}</b>
          <span>إجابة صح</span>
        </div>
        <div className="saas-stat">
          <b>{ar(skills)}</b>
          <span>مهارة اتدرّبت</span>
        </div>
      </div>
      <div className="saas-card">
        <b className="saas-card-title">كل اللى اتعلمه محفوظ</b>
        <p className="saas-lead saas-lead-start">
          لما تكمّل، التطبيق بيفتح تانى بنفس النجوم ونفس المستويات. مفيش حاجة بتبدأ من الأول.
        </p>
      </div>
      <div className="saas-grow" />
      <button className="cta saas-cta" onClick={onPlans}>
        شوف الخطط
      </button>
      <p className="saas-hint">تقدر تكمّل بعدين، الحساب محفوظ.</p>
    </div>
  );
}

/* ---------- الخطط ---------- */
function Plans({ onBack, onDone }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const pick = async (plan) => {
    setBusy(plan);
    setError(null);
    try {
      await choosePlan(plan);
      onDone();
    } catch (e) {
      setError(arError(e.message));
      setBusy(null);
    }
  };

  return (
    <div className="saas-screen">
      {onBack && (
        <button className="icon ghost" onClick={onBack} aria-label="رجوع">
          <span className="nav-back">‹</span>
        </button>
      )}
      <h1 className="saas-title">تقدّم طفلك محفوظ. كمّل من مكانه.</h1>

      <div className="saas-plan best">
        <div className="saas-plan-top">
          <span className="saas-tag">الأفضل</span>
          <span className="saas-plan-name">سنوى</span>
        </div>
        <div className="saas-price">
          <b>{ar(799)}</b>
          <span>جنيه فى السنة</span>
        </div>
        <p className="saas-plan-note">٦٦.٦ جنيه فى الشهر · بتوفر ٣٨٩ جنيه</p>
        <button className="cta saas-cta" disabled={busy !== null} onClick={() => pick("yearly")}>
          {busy === "yearly" ? "…" : "كمّل بالسنوى"}
        </button>
      </div>

      <div className="saas-plan">
        <div className="saas-plan-top">
          <span className="saas-plan-name">شهرى</span>
        </div>
        <div className="saas-price">
          <b>{ar(99)}</b>
          <span>جنيه فى الشهر</span>
        </div>
        <p className="saas-plan-note">يتجدد كل شهر، وتلغيه وقت ما تحب.</p>
        <button className="cta ghost-cta saas-cta" disabled={busy !== null} onClick={() => pick("monthly")}>
          {busy === "monthly" ? "…" : "اختار الشهرى"}
        </button>
      </div>

      {error && <div className="saas-err">{error}</div>}
      <p className="saas-hint">الأسبوع المجانى محسوب، وتقدّم الطفل مش بيبدأ من الأول.</p>
    </div>
  );
}

/* ---------- البوابة ---------- */
export default function CloudGate({ children }) {
  const [session, setSession] = useState(undefined);
  const [child, setChild] = useState(undefined);
  const [entitlement, setEntitlement] = useState(null);
  const [showPlans, setShowPlans] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    setSession(data.session ?? null);
  }, []);

  useEffect(() => {
    if (!cloudConfigured) {
      setSession(null);
      return;
    }
    load();
    const { data: sub } = supabase.auth.onAuthStateChange((_e, next) => {
      setSession(next ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const loadData = useCallback(async () => {
    if (!session) {
      setChild(null);
      setEntitlement(null);
      return;
    }
    try {
      const [kids, ent] = await Promise.all([listChildren(), fetchEntitlement()]);
      setChild(kids[0] ?? null);
      setEntitlement(ent);
    } catch (e) {
      setChild(null);
      setEntitlement({ state: "expired", plan: null, days_left: 0 });
    }
  }, [session]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refresh = useCallback(async () => {
    setShowPlans(false);
    try {
      setEntitlement(await fetchEntitlement());
    } catch (e) {}
  }, []);

  const value = useMemo(
    () => ({ session, child, entitlement, refresh, signOut, ar }),
    [session, child, entitlement, refresh]
  );

  if (!cloudConfigured) return children;
  if (session === undefined) return <Splash />;
  if (!session)
    return (
      <CloudContext.Provider value={value}>
        <AuthFlow onDone={() => { setSession(undefined); load(); }} />
      </CloudContext.Provider>
    );
  if (child === undefined || entitlement === null) return <Splash />;
  if (!child)
    return (
      <CloudContext.Provider value={value}>
        <ChildSetup onDone={() => loadData()} />
      </CloudContext.Provider>
    );
  if (showPlans)
    return (
      <CloudContext.Provider value={value}>
        <Plans onBack={() => setShowPlans(false)} onDone={refresh} />
      </CloudContext.Provider>
    );
  if (entitlement.state === "expired")
    return (
      <CloudContext.Provider value={value}>
        <Wall child={child} onPlans={() => setShowPlans(true)} />
      </CloudContext.Provider>
    );

  // اسم الطفل من الحساب بيدخل التطبيق نفسه
  if (child && child.name) {
    CONFIG.childName = child.name;
    CONFIG.greeting = `يلا بينا نذاكر يا ${child.name}`;
  }

  return <CloudContext.Provider value={value}>{children}</CloudContext.Provider>;
}
