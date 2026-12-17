/* محرّك الصوت: مقاطع mp3 جوّه التطبيق، وكلام الجهاز كخطة بديلة */
import { AUDIO, AUDIO_ALIAS, AUDIO_DIR } from "./audioManifest.js";

let clipsReady = false;
let available = 0;
const cache = new Map();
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
  try {
    const r = await fetch(`${AUDIO_DIR}index.json`, { cache: "no-cache" });
    if (!r.ok) throw new Error(`http ${r.status}`);
    const list = await r.json();
    clipsReady = true;
    available = Array.isArray(list) ? list.length : list.count || 0;
    push({ event: "clips-ready", count: available });
  } catch (e) {
    clipsReady = false;
    push({ event: "clips-missing" });
  }
  return clipsReady;
}

export const clipsInfo = () => ({
  ready: clipsReady,
  available,
  played: { ...played },
  log: log.slice(-40),
});

function element(key, entry) {
  let a = cache.get(key);
  if (!a) {
    a = new Audio();
    a.preload = "auto";
    a.src = `${AUDIO_DIR}${entry.f}`;
    a.addEventListener("playing", () => push({ event: "playing", key }));
    a.addEventListener("ended", () => {
      played[key] = (played[key] || 0) + 1;
      push({ event: "ended", key, dur: Math.round((a.duration || 0) * 100) / 100 });
    });
    a.addEventListener("error", () => push({ event: "error", key }));
    cache.set(key, a);
  }
  return a;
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
  push({ event: "request", key, file: AUDIO[key] && AUDIO[key].f });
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
function refreshVoice() {
  if (!canSpeak) return;
  const list = synth.getVoices() || [];
  let any = null;
  let eg = null;
  for (const v of list) {
    const lang = (v.lang || "").toLowerCase();
    if (lang.indexOf("ar") === 0) {
      if (!any) any = v;
      if (lang.indexOf("ar-eg") === 0) eg = v;
    }
  }
  if (any) voice = eg || any;
}
if (canSpeak) {
  refreshVoice();
  synth.onvoiceschanged = refreshVoice;
}

export function speak(text) {
  if (!canSpeak || !text) return;
  refreshVoice();
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = voice ? voice.lang : "ar-EG";
    if (voice) u.voice = voice;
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
  const entry = AUDIO[key];
  const text = (entry && entry.t) || fallbackText || "";
  if (clipsReady && entry) {
    start(element(key, entry), key, text, () => speak(text));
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
    const entry = AUDIO[key];
    if (!clipsReady || !entry) {
      if (entry) speak(entry.t);
      setTimeout(step, entry ? 2400 : 400);
      return;
    }
    const a = element(key, entry);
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
