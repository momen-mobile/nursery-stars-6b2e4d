import React, { useCallback, useEffect, useState } from "react";
import { t, isEn } from "./i18n.js";
import { supabase, signOut } from "./cloud.js";

/* ============================================================
   لوحة المتابعة — مسار مستقل للأدمن: /#admin
   بتقرأ من دالة admin_metrics() على السيرفر، والدالة نفسها بترفض
   أى حد مش أدمن، فالحماية مش فى الواجهة بس.
   ============================================================ */

const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (v) => String(v).split("").map((c) => (/\d/.test(c) ? AR[Number(c)] : c)).join("");
const num = (v) => String(v);

const METHOD_LABEL = {
  vodafone_cash: "فودافون كاش",
  instapay: "إنستاباى",
  card: "كارت",
  cash: "كاش",
  unknown: "غير محدد",
};

const money = (cents) => {
  const egp = Math.round((Number(cents) || 0) / 100);
  return isEn() ? `${egp} EGP` : `${egp} جنيه`;
};

const when = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return new Intl.DateTimeFormat(isEn() ? "en-GB" : "ar-EG", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export default function AdminDashboard({ session }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setBusy(true);
    setError(null);
    const { data: res, error: err } = await supabase.rpc("admin_metrics");
    setBusy(false);
    if (err) setError(err.message);
    else setData(res);
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  if (!session) {
    return (
      <div className="saas-screen saas-center">
        <h1 className="saas-title">{t("لوحة المتابعة")}</h1>
        <p className="saas-lead">{t("مش مصرح")}</p>
        <a className="saas-link" href="./">{t("رجوع")}</a>
      </div>
    );
  }

  if (error) {
    return (
      <div className="saas-screen saas-center">
        <h1 className="saas-title">{t("لوحة المتابعة")}</h1>
        <p className="saas-lead">{t("مش مصرح")}</p>
        <div className="saas-err">{error}</div>
        <a className="saas-link" href="./">{t("رجوع")}</a>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="saas-screen saas-center">
        <h1 className="saas-title">{t("لوحة المتابعة")}</h1>
        <p className="saas-lead">{t("لحظة واحدة…")}</p>
      </div>
    );
  }

  const kpis = [
    { label: t("مسجلين"), value: num(data.signups || 0) },
    { label: t("فى الأسبوع المجانى"), value: num(data.free_week || 0) },
    { label: t("مشتركين"), value: num(data.paying || 0) },
    { label: t("إيراد الشهر"), value: money(data.month_income_cents) },
  ];

  return (
    <div className="admin">
      <header className="admin-head">
        <h1 className="admin-title">{t("لوحة المتابعة")}</h1>
        <div className="admin-actions">
          <button className="admin-btn" onClick={load} disabled={busy}>
            {busy ? t("لحظة واحدة…") : t("تحديث")}
          </button>
          <button className="admin-btn ghost" onClick={() => signOut()}>
            {t("تسجيل خروج")}
          </button>
        </div>
      </header>

      <section className="admin-kpis">
        {kpis.map((k) => (
          <div key={k.label} className="admin-kpi">
            <span className="admin-kpi-value">{k.value}</span>
            <span className="admin-kpi-label">{k.label}</span>
          </div>
        ))}
      </section>

      <section className="admin-card">
        <h2 className="admin-h2">{t("طرق الدفع")}</h2>
        {(data.by_method || []).length === 0 ? (
          <p className="admin-empty">{t("مفيش مدفوعات لسه")}</p>
        ) : (
          <div className="admin-methods">
            {(data.by_method || []).map((m) => (
              <div key={m.method} className="admin-method">
                <span className="admin-method-name">{t(METHOD_LABEL[m.method] || "غير محدد")}</span>
                <span className="admin-method-count">{num(m.count)}</span>
                <span className="admin-method-sum">{money(m.cents)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-card">
        <h2 className="admin-h2">{t("آخر المدفوعات")}</h2>
        {(data.payments || []).length === 0 ? (
          <p className="admin-empty">{t("مفيش مدفوعات لسه")}</p>
        ) : (
          <div className="admin-table">
            <div className="admin-tr admin-th">
              <span>{t("الإيميل")}</span>
              <span>{t("المبلغ")}</span>
              <span>{t("الطريقة")}</span>
              <span>{t("التاريخ")}</span>
            </div>
            {data.payments.map((p, i) => (
              <div className="admin-tr" key={i}>
                <span className="admin-email" dir="ltr">{p.email}</span>
                <span>{money(p.amount_cents)}</span>
                <span>{t(METHOD_LABEL[p.method] || "غير محدد")}</span>
                <span>{when(p.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="admin-card">
        <h2 className="admin-h2">{t("المستخدمين")}</h2>
        <div className="admin-table">
          <div className="admin-tr admin-th">
            <span>{t("الإيميل")}</span>
            <span>{t("الاشتراك")}</span>
            <span>{t("آخر دخول")}</span>
          </div>
          {(data.users || []).map((u, i) => (
            <div className="admin-tr" key={i}>
              <span className="admin-email" dir="ltr">{u.email}</span>
              <span>
                {u.plan === "yearly" || u.plan === "monthly"
                  ? `${t(u.plan === "yearly" ? "سنوى" : "شهرى")}${u.canceling ? " · " + t("هيتوقف فى آخر المدة") : ""}`
                  : u.status === "trialing"
                  ? t("فى الأسبوع المجانى")
                  : t("منتهى")}
              </span>
              <span>{u.last_sign_in_at ? when(u.last_sign_in_at) : t("لسه ما دخلش")}</span>
            </div>
          ))}
        </div>
      </section>

      <a className="saas-link admin-back" href="./">{t("رجوع")}</a>
    </div>
  );
}
