/* الاتصال بالسحابة: الحساب والاشتراك.
   الـ anon key عام وآمن فى المتصفح، والحماية الحقيقية فى RLS على السيرفر. */
import { createClient } from "@supabase/supabase-js";

const URL = import.meta.env.VITE_SUPABASE_URL || "https://kozdjndkqpytakfdtssh.supabase.co";
const ANON =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtvemRqbmRrcXB5dGFrZmR0c3NoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc2NzY0ODAsImV4cCI6MjExMzI1MjQ4MH0.xFyJHMxZbGD2IdyKB6pG_bCY6AjRXB7JezCKiPhe6bo";

export const supabase = createClient(URL, ANON, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce",
  },
});

export const cloudConfigured = Boolean(URL && ANON);

/** رابط الرجوع بعد لينك الإيميل: نفس صفحة التطبيق. */
function appUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

export async function sendMagicLink(email) {
  const { error } = await supabase.auth.signInWithOtp({
    email: String(email).trim().toLowerCase(),
    options: { emailRedirectTo: appUrl() },
  });
  return { error: error ? error.message : null };
}

export async function signInWithPassword(email, password) {
  const { error } = await supabase.auth.signInWithPassword({
    email: String(email).trim().toLowerCase(),
    password,
  });
  return { error: error ? error.message : null };
}

export async function signOut() {
  await supabase.auth.signOut();
}

export async function fetchEntitlement() {
  const { data, error } = await supabase.rpc("my_entitlement");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  return (
    row || { state: "expired", plan: null, trial_ends_at: null, current_period_end: null, days_left: 0 }
  );
}

export async function listChildren() {
  const { data, error } = await supabase
    .from("children")
    .select("id,name,birth_year,birth_month,lang,created_at")
    .is("archived_at", null)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createChild({ name, birthYear }) {
  const { data: parent, error: parentError } = await supabase.from("parents").select("id").single();
  if (parentError) throw parentError;
  const { data, error } = await supabase
    .from("children")
    .insert({
      parent_id: parent.id,
      name: String(name).trim(),
      birth_year: birthYear ?? null,
      lang: "ar",
    })
    .select("id,name,birth_year")
    .single();
  if (error) throw error;
  return data;
}

/**
 * اختيار الخطة بقى "طلب دفع"، مش تفعيل.
 * الدالة على السيرفر (choose_plan فى 0003) بتسجّل صف payments بحالة pending
 * وبترجّع تفاصيل الطلب. الاشتراك نفسه بيتفعّل من الأدمن بس.
 */
export async function requestPlan(plan) {
  const { data, error } = await supabase.rpc("choose_plan", { p_plan: plan });
  if (error) throw error;
  // قاعدة بيانات لسه ما اتطبقش عليها 0003: الدالة القديمة بترجّع صف اشتراك
  // مش طلب دفع. بنتعامل معاها كتفعيل فورى بدل ما الشاشة تتكسر.
  if (data && data.amount_cents == null) {
    return { activated: true, plan: data.plan ?? plan };
  }
  return { ...data, activated: false };
}

/** آخر طلب دفع معلّق للأسرة الحالية، أو null. */
export async function fetchPendingRequest() {
  const { data, error } = await supabase
    .from("payments")
    .select("id,amount_cents,currency,status,created_at,raw")
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const row = (data || [])[0];
  if (!row) return null;
  return {
    id: row.id,
    amount_cents: row.amount_cents,
    currency: row.currency,
    status: row.status,
    created_at: row.created_at,
    plan: row.raw?.plan ?? null,
  };
}

/** أسعار الخطط من السيرفر (جدول plan_prices)، والواجهة مش بتحتفظ بأرقام. */
export async function fetchPrices() {
  const { data, error } = await supabase.from("plan_prices").select("plan,amount_cents,currency");
  if (error) throw error;
  const out = {};
  for (const row of data || []) out[row.plan] = row.amount_cents;
  return out;
}

/** تفعيل دفعة يدوية — للأدمن بس، والدالة نفسها بترفض أى حد تانى. */
export async function adminActivatePayment({ parentId, plan, method, amountCents, ref }) {
  const { data, error } = await supabase.rpc("admin_activate_payment", {
    p_parent_id: parentId,
    p_plan: plan,
    p_method: method,
    p_amount_cents: amountCents ?? null,
    p_ref: ref || null,
  });
  if (error) throw error;
  return data;
}

/** كل رسالة خطأ تظهر عربى ومفهومة، من غير أى كود إنجليزى. */
export function arError(message) {
  const m = String(message || "").toLowerCase();
  if (m.includes("invalid login credentials")) return "الإيميل أو كلمة السر مش مظبوطين.";
  if (m.includes("email not confirmed")) return "الإيميل ده لسه محتاج تأكيد.";
  if (m.includes("user already registered")) return "الإيميل ده عليه حساب بالفعل.";
  if (m.includes("password should be at least")) return "كلمة السر قصيرة، خليها ٦ حروف على الأقل.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("only request this after"))
    return "حاولت كتير فى وقت قصير. استنى دقيقة وجرب تانى.";
  if (m.includes("failed to fetch") || m.includes("network")) return "النت مش واصل. اتأكد من الاتصال وجرب تانى.";
  if (m.includes("permission denied") || m.includes("row-level")) return "مش قادرين نوصل لبياناتك دلوقتى. جرب تانى.";
  if (m.includes("not_admin")) return "الحساب ده مش أدمن.";
  if (m.includes("invalid method")) return "اختار طريقة دفع من القائمة.";
  if (m.includes("invalid amount")) return "المبلغ مش مظبوط.";
  if (m.includes("no such family")) return "الأسرة دى مش موجودة.";
  if (m.includes("no price for plan")) return "سعر الخطة مش متسجل على السيرفر.";
  return "حصلت مشكلة عندنا. جرب تانى بعد شوية.";
}
