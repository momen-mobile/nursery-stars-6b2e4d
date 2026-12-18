/* إعدادات التطبيق وإحصائيات التقدم (محفوظة محلياً في localStorage) */
const SETTINGS_KEY = "tamim-settings-v1";
const STATS_KEY = "tamim-stats-v1";

const DEFAULT_SETTINGS = {
  language: "ar",
  realisticImages: true,
  sfxEnabled: true,
  showLabelsAfterAnswer: true,
  customPhoto: "",
};

export function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return { ...DEFAULT_SETTINGS, ...(raw || {}) };
  } catch (e) {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(next) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch (e) {}
}

export function loadStats() {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) || "{}") || {};
  } catch (e) {
    return {};
  }
}

export function recordStat(type, isCorrect) {
  if (!type) return;
  const stats = loadStats();
  const cur = stats[type] || { ok: 0, wrong: 0 };
  if (isCorrect) cur.ok += 1;
  else cur.wrong += 1;
  stats[type] = cur;
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch (e) {}
}

export function clearStats() {
  try {
    localStorage.removeItem(STATS_KEY);
  } catch (e) {}
}

export const SKILL_GROUPS = [
  { id: "animals", label: "الحيوانات", types: ["animalName", "animalSound", "enAnimal"] },
  { id: "colors", label: "الألوان والأشكال", types: ["color", "shape", "enColor"] },
  { id: "numbers", label: "الأرقام والعد", types: ["count", "numberName", "moreLess", "enNumber", "enCount", "matchCount"] },
  { id: "arabic", label: "الحروف العربي", types: ["arabicLetter", "firstLetter", "matchLetter"] },
  { id: "english", label: "الإنجليزي", types: ["englishLetter", "enColor", "enAnimal", "enObject", "enNumber", "enCount"] },
  { id: "logic", label: "التفكير والقصص", types: ["same", "oddOne", "related", "opposite", "use", "category", "preposition", "face", "yesNo", "story", "personal"] },
  { id: "match", label: "التوصيل", types: ["matchSame", "matchShadow", "matchRelated", "matchLetter", "matchCount"] },
];
