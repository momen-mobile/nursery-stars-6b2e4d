import React, { useEffect, useState } from "react";
import { BRAND } from "./brand.js";
import { t, isEn } from "./i18n.js";
import { useCloud } from "./SaasGate.jsx";
import { supabase, signOut } from "./cloud.js";

/* ============================================================
   «الحساب والاشتراك» — جوه ركن ولي الأمر (ورا بوّابة الكبار).
   كل حاجة هنا حقيقية: بيانات من الحساب، وإلغاء اشتراك بنداء للسيرفر.
   ============================================================ */

const AR = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (v) => String(v).split("").map((c) => (/\d/.test(c) ? AR[Number(c)] : c)).join("");
const num = (v) => String(v);

const REMINDER_KEY = "tamim-reminder-v1";

function loadReminder() {
  try {
    return JSON.parse(localStorage.getItem(REMINDER_KEY) || "{}") || {};
  } catch (e) {
    return {};
  }
}

export default function AccountPanel() {
  const cloud = useCloud();
  const session = cloud && cloud.session;
  const child = cloud && cloud.child;
  const entitlement = cloud && cloud.entitlement;

  const [name, setName] = useState(child ? child.name : "");
  const [year, setYear] = useState(child && child.birth_year ? String(child.birth_year) : "");
  const [saved, setSaved] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const [reminder, setReminder] = useState(loadReminder);

  useEffect(() => {
    if (child) {
      setName(child.name || "");
      setYear(child.birth_year ? String(child.birth_year) : "");
    }
  }, [child]);

  if (!session) {
    return (
      <section className="parent-sec">
        <h3 className="h3">{t("الحساب والاشتراك")}</h3>
        <p className="hint">{t("مش مسجل دخول")}</p>
      </section>
    );
  }

  const state = entitlement ? entitlement.state : null;
  const daysLeft = entitlement && entitlement.days_left ? entitlement.days_left : 0;
  const planLabel =
    entitlement && entitlement.plan === "yearly"
      ? t("سنوى")
      : entitlement && entitlement.plan === "monthly"
      ? t("شهرى")
      : t("مفيش اشتراك");

  const saveChild = async () => {
    if (!child) return;
    setBusy(true);
    setNote(null);
    const { error } = await supabase
      .from("children")
      .update({ name: name.trim(), birth_year: year ? Number(year) : null })
      .eq("id", child.id);
    setBusy(false);
    if (error) setNote(error.message);
    else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2200);
      if (cloud.refresh) cloud.refresh();
    }
  };

  const cancel = async () => {
    if (!confirmCancel) {
      setConfirmCancel(true);
      return;
    }
    setBusy(true);
    setNote(null);
    const { error } = await supabase.rpc("cancel_subscription");
    setBusy(false);
    setConfirmCancel(false);
    if (error) setNote(error.message);
    else if (cloud.refresh) cloud.refresh();
  };

  const toggleReminder = async (on) => {
    if (on && "Notification" in window && Notification.permission !== "granted") {
      try {
        await Notification.requestPermission();
      } catch (e) {}
    }
    const next = { ...reminder, enabled: on };
    setReminder(next);
    try {
      localStorage.setItem(REMINDER_KEY, JSON.stringify(next));
    } catch (e) {}
  };

  const testReminder = () => {
    if (!("Notification" in window)) {
      setNote(t("المتصفح مش بيدعم الإشعارات."));
      return;
    }
    if (Notification.permission === "granted") {
      new Notification(BRAND, { body: t("وقت التمرين — ١٠ دقايق وخلاص") });
    } else {
      setNote(t("المتصفح مش بيدعم الإشعارات."));
    }
  };

  return (
    <section className="parent-sec">
      <h3 className="h3">{t("الحساب والاشتراك")}</h3>

      <div className="acct-row">
        <span className="acct-key">{t("الإيميل")}</span>
        <span className="acct-val" dir="ltr">{session.user ? session.user.email : "—"}</span>
      </div>

      <div className="acct-row">
        <span className="acct-key">{t("الاشتراك")}</span>
        <span className="acct-val">
          {state === "paid"
            ? `${t("مدفوع — {x}", { x: planLabel })}${entitlement && entitlement.ends_at ? "" : ""}`
            : state === "trial"
            ? t("تجربة مجانية — فاضل {n} أيام", { n: num(daysLeft) })
            : t("منتهى")}
        </span>
      </div>

      {state === "paid" && (
        <button className={"acct-btn" + (confirmCancel ? " danger" : "")} onClick={cancel} disabled={busy}>
          {confirmCancel ? t("متأكد؟ اضغط تانى") : t("إلغاء الاشتراك")}
        </button>
      )}

      <h4 className="env-h">{t("بيانات الطفل")}</h4>
      <label className="acct-field">
        <span>{t("اسم الطفل")}</span>
        <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="acct-field">
        <span>{t("سنة الميلاد")}</span>
        <input value={year} inputMode="numeric" onChange={(e) => setYear(e.target.value.replace(/[^\d]/g, ""))} />
      </label>
      <button className="acct-btn" onClick={saveChild} disabled={busy || name.trim().length < 2}>
        {saved ? t("اتحفظ") : t("حفظ")}
      </button>

      <h4 className="env-h">{t("الإشعارات")}</h4>
      <label className="toggle-row">
        <span>{t("تذكير يومى")}</span>
        <input type="checkbox" checked={!!reminder.enabled} onChange={(e) => toggleReminder(e.target.checked)} />
      </label>
      <p className="hint">{t("التذكير بيظهر والتطبيق مفتوح.")}</p>
      <button className="acct-btn ghost" onClick={testReminder}>
        {t("جرّب الإشعار")}
      </button>

      {note && <p className="hint acct-note">{note}</p>}

      <button className="acct-btn ghost" onClick={() => signOut()}>
        {t("تسجيل خروج")}
      </button>
    </section>
  );
}
