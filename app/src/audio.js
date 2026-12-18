/* محرّك الصوت: مقاطع mp3 جوّه التطبيق، وكلام الجهاز كخطة بديلة.
   كل لغة ليها باقتها: العربي في assets/audio/ والإنجليزي في assets/audio/en/.
   لو مقطع اللغة مش موجود (أو الباقة لسه ما نزلتش) بننطق بكلام الجهاز بنفس اللغة. */
import { AUDIO, AUDIO_EN, AUDIO_ALIAS, AUDIO_DIR, AUDIO_DIR_EN } from "./audioManifest.js";
import { isEn } from "./i18n.js";

const PACKS = { ar: AUDIO, en: AUDIO_EN };
const DIRS = { ar: AUDIO_DIR, en: AUDIO_DIR_EN };
const ready = { ar: false, en: false };
const counts = { ar: 0, en: 0 };
const cache = new Map();

const lang = () => (isEn() ? "en" : "ar");
const played = {};
let current = null;
let seqToken = 0;
export const log = [];

function push(entry) {
  entry.t = Date.now();
  log.push(entry);
  if (log.length > 300) log.shift();
}

export async function probeClips() {
  await Promise.all(
    ["ar", "en"].map(async (l) => {
      try {
        const r = await fetch(`${DIRS[l]}index.json`, { cache: "no-cache" });
        if (!r.ok) throw new Error(`http ${r.status}`);
        const list = await r.json();
        ready[l] = true;
        counts[l] = Array.isArray(list) ? list.length : list.count || 0;
      } catch (e) {
        ready[l] = false;
        counts[l] = 0;
      }
      push({ event: ready[l] ? "clips-ready" : "clips-missing", lang: l, count: counts[l] });
    })
  );
  return ready[lang()];
}

export const clipsInfo = () => ({
  ready: ready[lang()],
  available: counts[lang()],
  lang: lang(),
  readyByLang: { ...ready },
  played: { ...played },
  log: log.slice(-40),
});

function element(key, entry, l) {
  const ck = l + ":" + key;
  let a = cache.get(ck);
  if (!a) {
    a = new Audio();
    a.preload = "auto";
    a.src = `${DIRS[l]}${entry.f}`;
    a.addEventListener("playing", () => push({ event: "playing", key }));
    a.addEventListener("ended", () => {
      played[key] = (played[key] || 0) + 1;
      push({ event: "ended", key, dur: Math.round((a.duration || 0) * 100) / 100 });
    });
    a.addEventListener("error", () => push({ event: "error", key, lang: l }));
    cache.set(ck, a);
  }
  return a;
}

/* مقطع المفتاح في اللغة الحالية. العربي أساس، والإنجليزي لو موجود،
   والمفاتيح العربي بحتًا (الأدعية وكلمات درس أول حرف) بتفضل بمقطعها العربي. */
function pick(key) {
  const l = lang();
  if (l === "en" && PACKS.en[key]) return { l: "en", entry: PACKS.en[key] };
  if (PACKS.ar[key]) return { l: "ar", entry: PACKS.ar[key] };
  return null;
}

function start(a, key, text, onFail) {
  if (current && current !== a) {
    try {
      current.pause();
      current.currentTime = 0;
    } catch (e) {}
  }
  current = a;
  try {
    a.currentTime = 0;
  } catch (e) {}
  push({ event: "request", key, file: (PACKS[lang()][key] || AUDIO[key] || {}).f });
  const p = a.play();
  if (p && p.catch) {
    p.catch((err) => {
      const name = (err && err.name) || String(err);
      push({ event: "play-failed", key, err: name });
      if (name === "AbortError" || current !== a) return;
      if (onFail) onFail();
    });
  }
}

/* ---- كلام الجهاز كخطة بديلة ---- */
const synth = typeof window !== "undefined" ? window.speechSynthesis : null;
const canSpeak = !!(synth && window.SpeechSynthesisUtterance);
let voice = null;
const voices = { ar: null, en: null };
function refreshVoice() {
  if (!canSpeak) return;
  const list = synth.getVoices() || [];
  let arAny = null;
  let arEg = null;
  let enAny = null;
  let enGb = null;
  for (const v of list) {
    const l = (v.lang || "").toLowerCase();
    if (l.indexOf("ar") === 0) {
      if (!arAny) arAny = v;
      if (l.indexOf("ar-eg") === 0) arEg = v;
    } else if (l.indexOf("en") === 0) {
      if (!enAny) enAny = v;
      if (l.indexOf("en-gb") === 0) enGb = v;
    }
  }
  voices.ar = arEg || arAny;
  voices.en = enGb || enAny;
  voice = voices[lang()];
}
if (canSpeak) {
  refreshVoice();
  synth.onvoiceschanged = refreshVoice;
}

export function speak(text, forceLang) {
  if (!canSpeak || !text) return;
  refreshVoice();
  // النص العربي بيتنطق بصوت عربي حتى لو الواجهة إنجليزي
  const l = forceLang || (/[\u0600-\u06FF]/.test(text) ? "ar" : lang());
  const v = voices[l];
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = v ? v.lang : l === "en" ? "en-GB" : "ar-EG";
    if (v) u.voice = v;
    u.rate = 0.92;
    u.pitch = 1.05;
    synth.cancel();
    synth.speak(u);
    push({ event: "queued", text, lang: u.lang });
  } catch (e) {
    push({ event: "error", text, error: String(e) });
  }
}

function resolveKey(key) {
  let k = key;
  const seen = new Set();
  while (AUDIO_ALIAS[k] && !seen.has(k)) {
    seen.add(k);
    k = AUDIO_ALIAS[k];
  }
  return k;
}

export function say(key, fallbackText) {
  key = resolveKey(key);
  const hit = pick(key);
  const text = (hit && hit.entry.t) || fallbackText || "";
  if (hit && ready[hit.l]) {
    start(element(key, hit.entry, hit.l), key, text, () => speak(text));
    return;
  }
  speak(text);
}

export function stopSequence() {
  seqToken++;
}

export function playSequence(keys, done) {
  keys = keys.map(resolveKey);
  const token = ++seqToken;
  let i = 0;
  const step = () => {
    if (token !== seqToken) return;
    if (i >= keys.length) {
      if (done) done();
      return;
    }
    const key = keys[i++];
    const hit = pick(key);
    if (!hit || !ready[hit.l]) {
      if (hit) speak(hit.entry.t);
      setTimeout(step, hit ? 2400 : 400);
      return;
    }
    const entry = hit.entry;
    const a = element(key, entry, hit.l);
    let fired = false;
    const adv = () => {
      if (fired) return;
      fired = true;
      a.removeEventListener("ended", adv);
      step();
    };
    a.addEventListener("ended", adv);
    a.addEventListener("error", adv, { once: true });
    start(a, key, entry.t, () => {
      speak(entry.t);
      adv();
    });
  };
  step();
}

export function stopAll() {
  stopSequence();
  if (current) {
    try {
      current.pause();
      current.currentTime = 0;
    } catch (e) {}
  }
  if (canSpeak) synth.cancel();
}

/* ---- مؤثرات Web Audio ---- */
let ctx = null;
let unlocked = false;
let sfxOn = true;
export function setSfxEnabled(v) {
  sfxOn = !!v;
}
export function unlockAudio() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended" && ctx.resume) ctx.resume();
    if (ctx) {
      const b = ctx.createBuffer(1, 1, 22050);
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.connect(ctx.destination);
      if (s.start) s.start(0);
    }
    unlocked = !!(ctx && ctx.state === "running");
    if (navigator.audioSession) {
      try {
        navigator.audioSession.type = "playback";
      } catch (e) {}
    }
  } catch (e) {}
  return unlocked;
}
export const audioState = () => ({
  state: ctx ? ctx.state : "none",
  unlocked,
});

function tone(freq, at, dur, type, gain) {
  if (!ctx || !sfxOn) return;
  try {
    if (ctx.state === "suspended" && ctx.resume) ctx.resume();
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain == null ? 0.16 : gain, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch (e) {}
}
export const sfx = {
  tap: () => tone(520, 0, 0.06, "sine", 0.09),
  correct: () => {
    tone(660, 0, 0.12, "sine", 0.18);
    tone(880, 0.1, 0.16, "sine", 0.18);
    tone(1180, 0.22, 0.18, "sine", 0.12);
  },
  wrong: () => {
    tone(240, 0, 0.18, "triangle", 0.15);
    tone(170, 0.16, 0.24, "triangle", 0.13);
  },
  win: () => {
    [523, 659, 784, 1046, 1318].forEach((n, i) => tone(n, i * 0.13, 0.3, "sine", 0.16));
  },
};
