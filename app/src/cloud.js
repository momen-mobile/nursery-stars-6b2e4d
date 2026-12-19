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

export async function choosePlan(plan) {
  const { data, error } = await supabase.rpc("choose_plan", { p_plan: plan });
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
  return "حصلت مشكلة عندنا. جرب تانى بعد شوية.";
}
