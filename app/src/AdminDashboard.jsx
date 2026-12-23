import React, { useCallback, useEffect, useMemo, useState } from "react";
import { t, isEn } from "./i18n.js";
import { supabase, signOut, adminActivatePayment, arError } from "./cloud.js";

/* ============================================================
   لوحة المتابعة — مسار مستقل للأدمن: /#admin
   بتقرأ من دالة admin_metrics() على السيرفر، والدالة نفسها بترفض
   أى حد مش أدمن، فالحماية مش فى الواجهة بس.

   التفعيل اليدوى (فودافون كاش / إنستاباى / كاش) بيمشى على
   admin_activate_payment فى 0003، وبردو محمى على السيرفر:
   حد مش أدمن بياخد not_admin.
   ============================================================ */

const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (v) => String(v).split("").map((c) => (/\d/.test(c) ? AR[Number(c)] : c)).join("");
const num = (v) => String(v);

const METHOD_LABEL = {
  vodafone_cash: "فودافون كاش",
  instapay: "إنستاباى",
  cash: "كاش",
  card: "كارت",
  bank: "تحويل بنكى",
  unknown: "غير محدد",
};

// الإنستاباي بس هى الطريقة المتاحة للأهل؛ METHOD_LABEL بيفضل فيه باقى الأسماء
// علشان الطلبات القديمة والإجماليات التاريخية تتعرض صح.
const METHODS = ["instapay"];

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

const day = (iso) => {
  if (!iso) return "—";
  return new Intl.DateTimeFormat(isEn() ? "en-GB" : "ar-EG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
};

/* حالة الأسرة بكلمة واحدة، عشان الأدمن يعرف يقرا الجدول بسرعة */
function stateOf(u) {
  if (u.status === "active" && u.plan && u.plan !== "trial") {
    return u.current_period_end && new Date(u.current_period_end) < new Date()
      ? { label: t("خلص ومتجددش"), tone: "warn" }
      : { label: t("مشترك"), tone: "ok" };
  }
  if (u.status === "trialing") {
    return u.trial_ends_at && new Date(u.trial_ends_at) < new Date()
      ? { label: t("الأسبوع خلص"), tone: "warn" }
      : { label: t("فى الأسبوع المجانى"), tone: "soft" };
  }
  return { label: t("منتهى"), tone: "warn" };
}

export default function AdminDashboard({ session }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [act, setAct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(null);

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

  const prices = (data && data.prices) || {};

  const openActivate = (parentId, email, plan) => {
    setNote(null);
    setAct({
      parentId,
      email,
      plan: plan === "monthly" || plan === "yearly" ? plan : "yearly",
      method: "instapay",
      amount: "",
      ref: "",
    });
  };

  const submitActivation = async () => {
    if (!act) return;
    setSaving(true);
    setNote(null);
    try {
      const res = await adminActivatePayment({
        parentId: act.parentId,
        plan: act.plan,
        method: act.method,
        amountCents: act.amount ? Math.round(Number(act.amount) * 100) : null,
        ref: act.ref,
      });
      setNote({
        ok: true,
        text: t("اتفعّل: {e} — لحد {d}", { e: act.email, d: day(res && res.current_period_end) }),
      });
      setAct(null);
      await load();
    } catch (e) {
      setNote({ ok: false, text: arError(e.message) });
    } finally {
      setSaving(false);
    }
  };

  const users = useMemo(() => {
    const list = (data && data.users) || [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((u) => String(u.email || "").toLowerCase().includes(q));
  }, [data, query]);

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
    { label: t("طلبات مستنية"), value: num(data.pending_count || 0) },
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

      {note && <div className={note.ok ? "saas-ok" : "saas-err"}>{note.text}</div>}

      {/* ---------- طلبات الدفع المستنية ---------- */}
      <section className="admin-card">
        <h2 className="admin-h2">{t("طلبات مستنية التفعيل")}</h2>
        {(data.requests || []).length === 0 ? (
          <p className="admin-empty">{t("مفيش طلبات مستنية")}</p>
        ) : (
          <div className="admin-table">
            <div className="admin-tr admin-th five">
              <span>{t("الإيميل")}</span>
              <span>{t("الخطة")}</span>
              <span>{t("المبلغ")}</span>
              <span>{t("الوقت")}</span>
              <span />
            </div>
            {data.requests.map((r) => (
              <div className="admin-tr five" key={r.payment_id}>
                <span className="admin-email" dir="ltr">{r.email}</span>
                <span>{t(r.plan === "yearly" ? "سنوى" : "شهرى")}</span>
                <span>{money(r.amount_cents)}</span>
                <span>{when(r.created_at)}</span>
                <span>
                  <button
                    className="admin-btn small"
                    onClick={() => openActivate(r.parent_id, r.email, r.plan)}
                  >
                    {t("فعّل")}
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- نموذج التفعيل ---------- */}
      {act && (
        <section className="admin-card admin-activate">
          <h2 className="admin-h2">{t("تفعيل دفعة — {e}", { e: act.email })}</h2>
          <div className="admin-form">
            <label className="admin-field">
              <span>{t("الخطة")}</span>
              <select value={act.plan} onChange={(e) => setAct({ ...act, plan: e.target.value })}>
                <option value="yearly">{t("سنوى")}</option>
                <option value="monthly">{t("شهرى")}</option>
              </select>
            </label>
            <label className="admin-field">
              <span>{t("طريقة الدفع")}</span>
              <select value={act.method} onChange={(e) => setAct({ ...act, method: e.target.value })}>
                {METHODS.map((m) => (
                  <option key={m} value={m}>{t(METHOD_LABEL[m])}</option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>{t("المبلغ (جنيه)")}</span>
              <input
                type="number"
                inputMode="numeric"
                dir="ltr"
                placeholder={prices[act.plan] ? String(Math.round(prices[act.plan] / 100)) : ""}
                value={act.amount}
                onChange={(e) => setAct({ ...act, amount: e.target.value })}
              />
            </label>
            <label className="admin-field">
              <span>{t("رقم العملية / المرجع")}</span>
              <input
                type="text"
                dir="ltr"
                placeholder={t("اختيارى")}
                value={act.ref}
                onChange={(e) => setAct({ ...act, ref: e.target.value })}
              />
            </label>
          </div>
          <p className="admin-hint">
            {t("سايب المبلغ فاضى = سعر الخطة على السيرفر ({p} جنيه).", {
              p: prices[act.plan] ? Math.round(prices[act.plan] / 100) : "—",
            })}
          </p>
          <div className="admin-actions">
            <button className="admin-btn" onClick={submitActivation} disabled={saving}>
              {saving ? t("بنفعّل…") : t("فعّل الاشتراك")}
            </button>
            <button className="admin-btn ghost" onClick={() => setAct(null)} disabled={saving}>
              {t("إلغاء")}
            </button>
          </div>
        </section>
      )}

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
        <div className="admin-card-head">
          <h2 className="admin-h2">{t("الأسر والاشتراكات")}</h2>
          <input
            className="admin-search"
            type="search"
            placeholder={t("دوّر بالإيميل")}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="admin-table">
          <div className="admin-tr admin-th five">
            <span>{t("الإيميل")}</span>
            <span>{t("الحالة")}</span>
            <span>{t("لحد")}</span>
            <span>{t("آخر دخول")}</span>
            <span />
          </div>
          {users.length === 0 ? (
            <p className="admin-empty">{t("مفيش نتايج")}</p>
          ) : (
            users.map((u, i) => {
              const st = stateOf(u);
              const until =
                st.label === t("مشترك")
                  ? day(u.current_period_end)
                  : u.status === "trialing"
                  ? day(u.trial_ends_at)
                  : "—";
              return (
                <div className="admin-tr five" key={u.parent_id || i}>
                  <span className="admin-email" dir="ltr">
                    {u.email}
                    {(u.children || []).length > 0 && (
                      <em className="admin-kids">{(u.children || []).join(" · ")}</em>
                    )}
                  </span>
                  <span className={`admin-state ${st.tone}`}>
                    {st.label}
                    {u.canceling ? ` · ${t("هيتوقف فى آخر المدة")}` : ""}
                    {u.pending_plan ? ` · ${t("طلب مستنى")}` : ""}
                  </span>
                  <span>{until}</span>
                  <span>{u.last_sign_in_at ? when(u.last_sign_in_at) : t("لسه ما دخلش")}</span>
                  <span>
                    <button
                      className="admin-btn small"
                      onClick={() => openActivate(u.parent_id, u.email, u.pending_plan)}
                    >
                      {t("فعّل")}
                    </button>
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>

      <a className="saas-link admin-back" href="./">{t("رجوع")}</a>
    </div>
  );
}
