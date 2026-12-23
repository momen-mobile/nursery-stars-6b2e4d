import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CONFIG } from "./content.js";
import { t, isEn } from "./i18n.js";
import { BRAND } from "./brand.js";
import { TRANSFER_NUMBER } from "./pay.js";
import AdminDashboard from "./AdminDashboard.jsx";
import {
  cloudConfigured,
  supabase,
  sendMagicLink,
  signInWithPassword,
  signOut,
  fetchEntitlement,
  listChildren,
  createChild,
  requestPlan,
  fetchPrices,
  fetchPendingRequest,
  arError,
} from "./cloud.js";

/* ============================================================
   طبقة الحساب والاشتراك — فوق نفس التطبيق، بنفس لغته البصرية،
   وبنفس قاموس الترجمة (عربي/إنجليزي).
   ============================================================ */

const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (v) => String(v).split("").map((c) => (/\d/.test(c) ? AR[Number(c)] : c)).join("");
const num = (v) => String(v);

const CloudContext = createContext(null);
export const useCloud = () => useContext(CloudContext);

/* ---------- شاشة انتظار ---------- */
function Splash() {
  return (
    <div className="saas-screen saas-center">
      <h1 className="title">{BRAND}</h1>
      <p className="saas-lead">{t("لحظة واحدة…")}</p>
    </div>
  );
}

function Back({ onClick }) {
  return (
    <div className="saas-topbar">
      <button className="icon saas-back" onClick={onClick} aria-label={t("رجوع")}>
        <span className="nav-back">‹</span>
      </button>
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
      <div className="saas-screen saas-center">
        <Back onClick={() => { setError(null); setStep("email"); }} />
        <div className="saas-star">⭐</div>
        <h1 className="saas-title">{t("شوف إيميلك")}</h1>
        <p className="saas-lead">{t("بعتنا لينك على {x}. دوس عليه وهتدخل على طول.", { x: email.trim().toLowerCase() })}</p>
        <div className="saas-note">{t("اللينك صالح ٣٠ دقيقة.")}</div>
        {error && <div className="saas-err">{error}</div>}
        <button className="cta saas-cta" disabled={busy} onClick={send}>
          {busy ? t("بنبعت…") : t("ابعت اللينك تانى")}
        </button>
        <button className="saas-link" onClick={() => { setError(null); setStep("email"); }}>
          {t("غيّر الإيميل")}
        </button>
      </div>
    );
  }

  if (step === "password") {
    return (
      <div className="saas-screen saas-center">
        <Back onClick={() => { setError(null); setStep("email"); }} />
        <h1 className="saas-title">{t("أهلاً بيك تانى")}</h1>
        <p className="saas-lead">{t("اكتب كلمة السر بتاعت حسابك.")}</p>
        <div className="saas-email" dir="ltr">{email.trim().toLowerCase()}</div>
        <input
          className="saas-field"
          type="password"
          dir="ltr"
          placeholder={t("كلمة السر")}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && password && withPassword()}
        />
        {error && <div className="saas-err">{error}</div>}
        <button className="cta saas-cta" disabled={!password || busy} onClick={withPassword}>
          {busy ? t("بندخّل…") : t("دخول")}
        </button>
        <button className="saas-link" disabled={busy} onClick={send}>
          {t("مش فاكر كلمة السر؟ ابعتلى لينك على الإيميل")}
        </button>
      </div>
    );
  }

  return (
    <div className="saas-screen saas-center">
      <div className="saas-hero" aria-hidden="true">
        <span className="saas-hero-star">⭐</span>
      </div>
      <h1 className="title saas-brand">{BRAND}</h1>
      <h2 className="saas-title">{mode === "up" ? t("أول أسبوع مجانى") : t("إيميلك إيه؟")}</h2>
      <p className="saas-lead">
        {mode === "up"
          ? t("اكتب إيميلك، وهنبعتلك لينك تدوس عليه وتدخل. من غير كلمة سر.")
          : t("هنحفظ تقدّم طفلك على حسابك.")}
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
      <button
        className="cta saas-cta"
        disabled={!validEmail || busy}
        onClick={() => (mode === "up" ? send() : setStep("password"))}
      >
        {busy ? "…" : mode === "up" ? t("ابعتلى اللينك") : t("كمّل")}
      </button>
      <button
        className="saas-link"
        onClick={() => {
          setError(null);
          setMode(mode === "up" ? "in" : "up");
          setStep("email");
        }}
      >
        {mode === "up" ? t("عندك حساب؟ ادخل") : t("أول مرة؟ اعمل حساب")}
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
      await createChild({ name, birthYear: new Date().getFullYear() - age });
      onDone();
    } catch (e) {
      setError(arError(e.message));
      setBusy(false);
    }
  };

  if (step === 1) {
    return (
      <div className="saas-screen saas-center">
        <p className="saas-step">{t("خطوة ١ من ٢")}</p>
        <h1 className="saas-title">{t("اسم طفلك إيه؟")}</h1>
        <p className="saas-lead">{t("هننادى عليه باسمه فى التمرين والمدح.")}</p>
        <input
          className="saas-field saas-field-big"
          placeholder={t("اكتب الاسم")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && name.trim().length > 1 && setStep(2)}
          autoFocus
        />
        <button className="cta saas-cta" disabled={name.trim().length < 2} onClick={() => setStep(2)}>
          {t("كمّل")}
        </button>
      </div>
    );
  }

  return (
    <div className="saas-screen saas-center">
      <p className="saas-step">{t("خطوة ٢ من ٢")}</p>
      <h1 className="saas-title">{t("عمره كام؟")}</h1>
      <p className="saas-lead">{t("عشان نبدأ من المستوى اللى على قدّه.")}</p>
      <div className="saas-ages">
        {ages.map((a) => (
          <motion.button
            key={a}
            whileTap={{ scale: 0.96 }}
            className={"saas-age" + (age === a ? " on" : "")}
            onClick={() => setAge(a)}
          >
            {t(a === 2 ? "سنتين" : a === 3 ? "٣ سنين" : a === 4 ? "٤ سنين" : "٥ سنين")}
          </motion.button>
        ))}
      </div>
      {error && <div className="saas-err">{error}</div>}
      <button className="cta saas-cta" disabled={age === null || busy} onClick={save}>
        {busy ? t("بنجهّز…") : t("ابدأ الأسبوع المجانى")}
      </button>
      <p className="saas-hint">{t("٧ أيام على حسابنا، ومن غير كارت.")}</p>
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
function Wall({ child, onPlans, pending }) {
  const { stars, right, skills } = readProgress();
  const name = child && child.name ? child.name : "";
  return (
    <div className="saas-screen saas-center">
      <h1 className="title saas-brand">{BRAND}</h1>
      <div className="saas-star">⭐</div>
      <p className="saas-step">{t("الأسبوع المجانى خلص")}</p>
      <h2 className="saas-title">{name ? t("{x} لعب واتعلم", { x: name }) : t("طفلك لعب واتعلم")}</h2>
      <div className="saas-stats">
        <div className="saas-stat">
          <b>{stars ? num(stars) : "—"}</b>
          <span>{t("نجوم")}</span>
        </div>
        <div className="saas-stat">
          <b>{right ? num(right) : "—"}</b>
          <span>{t("إجابة صح")}</span>
        </div>
        <div className="saas-stat">
          <b>{skills ? num(skills) : "—"}</b>
          <span>{t("مهارة اتدرّبت")}</span>
        </div>
      </div>
      <div className="saas-card">
        <b className="saas-card-title">{t("كل اللى اتعلمه محفوظ")}</b>
        <p className="saas-lead saas-lead-start">
          {t("لما تكمّل، التطبيق بيفتح تانى بنفس النجوم ونفس المستويات. مفيش حاجة بتبدأ من الأول.")}
        </p>
      </div>
      {pending ? (
        <p className="saas-note">
          {t("فيه طلب مستنى التفعيل ({p} جنيه). هنفعّله أول ما الدفعة توصل.", {
            p: num(Math.round((pending.amount_cents || 0) / 100)),
          })}
        </p>
      ) : null}
      <button className="cta saas-cta" onClick={onPlans}>
        {pending ? t("شوف حالة الطلب") : t("شوف الخطط")}
      </button>
      <p className="saas-hint">{t("تقدر تكمّل بعدين، الحساب محفوظ.")}</p>
    </div>
  );
}

/* ---------- الخطط ---------- */
function Plans({ onBack, onDone }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [prices, setPrices] = useState({ monthly: 9900, yearly: 79900 });
  const [requested, setRequested] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchPrices()
      .then((p) => {
        if (alive && p && (p.monthly || p.yearly)) setPrices({ ...prices, ...p });
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pick = async (plan) => {
    setBusy(plan);
    setError(null);
    try {
      const req = await requestPlan(plan);
      if (req && req.activated) {
        onDone();
      } else {
        setRequested(req);
      }
    } catch (e) {
      setError(arError(e.message));
    } finally {
      setBusy(null);
    }
  };

  const egp = (cents) => num(Math.round((Number(cents) || 0) / 100));

  /* طلب اتسجل: مفيش تفعيل هنا. الأدمن بيفعّل أول ما الدفعة توصل. */
  if (requested) {
    return (
      <div className="saas-screen">
        <div className="saas-center">
          <h1 className="saas-title">{t("طلبك اتسجل")}</h1>
          <p className="saas-lead">
            {t("خطة {p} بمبلغ {a} جنيه. الاشتراك بيتفعّل أول ما الدفعة توصل.", {
              p: requested.plan === "yearly" ? t("سنوى") : t("شهرى"),
              a: egp(requested.amount_cents),
            })}
          </p>
        </div>
        <div className="saas-card saas-pay">
          <b className="saas-card-title">{t("التحويل")}</b>
          <p className="saas-lead saas-lead-start">
            {t("حوّل {a} جنيه على إنستاباي على {n}، وابعت صورة التحويل على نفس الإيميل.", {
              a: egp(requested.amount_cents),
              n: TRANSFER_NUMBER,
            })}
          </p>
          <button
            type="button"
            className="saas-copy"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(TRANSFER_NUMBER);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              } catch (e) {
                setCopied(false);
              }
            }}
          >
            <span className="saas-copy-num" dir="ltr">{TRANSFER_NUMBER}</span>
            <span className="saas-copy-hint">{copied ? t("اتنسخ ✓") : t("انسخ الرقم")}</span>
          </button>
        </div>
        <div className="saas-card">
          <b className="saas-card-title">{t("اللى بعده")}</b>
          <p className="saas-lead saas-lead-start">
            {t("هنراجع الطلب ونفعّله من عندنا، ومش هيتأخر أكتر من يوم. تقدر تكمل على الأسبوع المجانى لحد ما يتفعّل.")}
          </p>
        </div>
        <button className="cta saas-cta" onClick={onDone}>
          {t("رجوع للتطبيق")}
        </button>
      </div>
    );
  }

  return (
    <div className="saas-screen">
      {onBack && <Back onClick={onBack} />}
      <h1 className="title saas-brand">{BRAND}</h1>
      <h1 className="saas-title">{t("تقدّم طفلك محفوظ. كمّل من مكانه.")}</h1>

      <div className="saas-plan best">
        <div className="saas-plan-top">
          <span className="saas-tag">{t("الأفضل")}</span>
          <span className="saas-plan-name">{t("سنوى")}</span>
        </div>
        <div className="saas-price">
          <b>{egp(prices.yearly)}</b>
          <span>{t("جنيه فى السنة")}</span>
        </div>
        <p className="saas-plan-note">{t("٦٦.٦ جنيه فى الشهر · بتوفر ٣٨٩ جنيه")}</p>
        <button className="cta saas-cta" disabled={busy !== null} onClick={() => pick("yearly")}>
          {busy === "yearly" ? "…" : t("كمّل بالسنوى")}
        </button>
      </div>

      <div className="saas-plan">
        <div className="saas-plan-top">
          <span className="saas-plan-name">{t("شهرى")}</span>
        </div>
        <div className="saas-price">
          <b>{egp(prices.monthly)}</b>
          <span>{t("جنيه فى الشهر")}</span>
        </div>
        <p className="saas-plan-note">{t("يتجدد كل شهر، وتلغيه وقت ما تحب.")}</p>
        <button className="cta ghost-cta saas-cta" disabled={busy !== null} onClick={() => pick("monthly")}>
          {busy === "monthly" ? "…" : t("اختار الشهرى")}
        </button>
      </div>

      {error && <div className="saas-err">{error}</div>}
      <p className="saas-hint">{t("الأسبوع المجانى محسوب، وتقدّم الطفل مش بيبدأ من الأول.")}</p>
    </div>
  );
}

/* ---------- البوابة ---------- */
export default function CloudGate({ children }) {
  const [session, setSession] = useState(undefined);
  const [child, setChild] = useState(undefined);
  const [entitlement, setEntitlement] = useState(null);
  const [pending, setPending] = useState(null);
  const [showPlans, setShowPlans] = useState(false);
  const [hash, setHash] = useState(() => window.location.hash);

  useEffect(() => {
    const onHash = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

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
    const { data: sub } = supabase.auth.onAuthStateChange((_e, next) => setSession(next ?? null));
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const loadData = useCallback(async () => {
    if (!session) {
      setChild(null);
      setEntitlement(null);
      return;
    }
    try {
      const [kids, ent, req] = await Promise.all([
        listChildren(),
        fetchEntitlement(),
        fetchPendingRequest().catch(() => null),
      ]);
      setChild(kids[0] ?? null);
      setEntitlement(ent);
      setPending(req);
    } catch (e) {
      setChild(null);
      setEntitlement({ state: "expired", plan: null, days_left: 0 });
      setPending(null);
    }
  }, [session]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const refresh = useCallback(async () => {
    setShowPlans(false);
    try {
      setEntitlement(await fetchEntitlement());
      setPending(await fetchPendingRequest().catch(() => null));
    } catch (e) {}
  }, []);

  const value = useMemo(
    () => ({ session, child, entitlement, refresh, signOut, num }),
    [session, child, entitlement, refresh]
  );

  // لوحة المتابعة مسار مستقل: /#admin
  if (hash === "#admin" || hash === "#/admin") {
    if (session === undefined) return <Splash />;
    return <AdminDashboard session={session} />;
  }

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
        <Wall child={child} onPlans={() => setShowPlans(true)} pending={pending} />
      </CloudContext.Provider>
    );

  // اسم الطفل من الحساب بيدخل التطبيق نفسه
  if (child && child.name) {
    CONFIG.childName = child.name;
    // الاسم الافتراضى بيسيب الجملة الأصلية زى ما هى، عشان ترجمتها الإنجليزية تفضل شغالة
    if (child.name !== "تميم") CONFIG.greeting = `يلا بينا نذاكر يا ${child.name}`;
  }

  return <CloudContext.Provider value={value}>{children}</CloudContext.Provider>;
}
