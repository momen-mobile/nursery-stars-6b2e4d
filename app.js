/* ============================================================
   app.js — محرك اللعبة.
   أسئلة جديدة كل مرة، صوت عربي، تشجيع بالاسم، نجوم بتتحفظ.
   ============================================================ */

(function () {
  "use strict";

  /* ------------------------------ أدوات صغيرة ------------------------------ */

  function rnd(n) {
    return Math.floor(Math.random() * n);
  }
  function pick(a) {
    return a[rnd(a.length)];
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = rnd(i + 1);
      var t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    return a;
  }
  function sampleExcept(arr, n, exclude) {
    var pool = arr.filter(function (x) {
      return exclude.indexOf(x) === -1;
    });
    return shuffle(pool).slice(0, n);
  }
  function indexOfId(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return 0;
  }

  /* ------------------------------ التخزين ------------------------------ */

  var STORE_KEY = "nurseryStars.v1";

  function loadStars() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var o = raw ? JSON.parse(raw) : {};
      return { 1: o[1] | 0, 2: o[2] | 0, 3: o[3] | 0 };
    } catch (e) {
      return { 1: 0, 2: 0, 3: 0 };
    }
  }
  function saveStars() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state.stars));
    } catch (e) {}
  }

  /* ------------------------------ الأصوات ------------------------------ */

  var audio = {
    ctx: null,
    attempted: false,
    unlocked: false,
    session: false,
  };

  function ensureCtx() {
    if (audio.ctx) return audio.ctx;
    try {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      audio.ctx = new C();
    } catch (e) {
      audio.ctx = null;
    }
    return audio.ctx;
  }

  function setSession() {
    // iOS: بيخلي الصوت يشتغل حتى لو زرار الصامت مقفول
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = "playback";
        audio.session = true;
      }
    } catch (e) {}
  }

  // لازم تتنادى من جوّه أول لمسة من المستخدم
  function unlockAudio() {
    audio.attempted = true;
    var ctx = ensureCtx();
    if (ctx) {
      setSession();
      try {
        if (ctx.state === "suspended" && ctx.resume) {
          ctx.resume().then(checkSound).catch(function () {});
        }
        // بافر صامت بيفك الصوت على iOS
        var b = ctx.createBuffer(1, 1, 22050);
        var s = ctx.createBufferSource();
        s.buffer = b;
        s.connect(ctx.destination);
        if (s.start) s.start(0);
      } catch (e) {}
      audio.unlocked = ctx.state === "running";
    }
    refreshVoices();
    pushLog({
      event: "unlock",
      state: ctx ? ctx.state : "no-audio-context",
      voices: speech.anyVoices,
      arabic: speech.voice ? speech.voice.name : null,
    });
    checkSound();
    setTimeout(checkSound, 400);
    setTimeout(function () {
      if (!speech.anyVoices) speech.settled = true;
      checkSound();
    }, 2600);
    return audio.unlocked;
  }

  function checkSound() {
    if (audio.ctx) audio.unlocked = audio.ctx.state === "running";
    updateSoundNote();
  }

  function tone(freq, startAt, dur, type, gain) {
    var ctx = ensureCtx();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended" && ctx.resume) ctx.resume();
      var t0 = ctx.currentTime + startAt;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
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
  function sfxTap() {
    tone(520, 0, 0.06, "sine", 0.09);
  }
  function sfxCorrect() {
    tone(660, 0, 0.12, "sine", 0.18);
    tone(880, 0.1, 0.16, "sine", 0.18);
    tone(1180, 0.22, 0.18, "sine", 0.12);
  }
  function sfxWrong() {
    tone(240, 0, 0.18, "triangle", 0.15);
    tone(170, 0.16, 0.24, "triangle", 0.13);
  }
  function sfxWin() {
    var notes = [523, 659, 784, 1046, 1318];
    for (var i = 0; i < notes.length; i++) tone(notes[i], i * 0.13, 0.3, "sine", 0.16);
  }

  // بيختبر توليد الصوت نفسه (مش مكبر الصوت) ويرجّع أعلى قيمة
  function audioProbe() {
    return new Promise(function (resolve) {
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!OAC) return resolve({ ok: false, reason: "no-offline-context" });
      try {
        var oc = new OAC(1, 44100, 44100);
        var osc = oc.createOscillator();
        var g = oc.createGain();
        osc.type = "sine";
        osc.frequency.value = 660;
        g.gain.setValueAtTime(0.0001, 0);
        g.gain.linearRampToValueAtTime(0.18, 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, 0.3);
        osc.connect(g).connect(oc.destination);
        osc.start(0);
        osc.stop(0.32);
        oc.startRendering().then(function (buf) {
          var d = buf.getChannelData(0);
          var peak = 0;
          for (var i = 0; i < d.length; i++) {
            var v = d[i] < 0 ? -d[i] : d[i];
            if (v > peak) peak = v;
          }
          resolve({ ok: true, peak: peak, samples: d.length });
        }).catch(function (e) {
          resolve({ ok: false, reason: String(e) });
        });
      } catch (e) {
        resolve({ ok: false, reason: String(e) });
      }
    });
  }

  /* ------------------------------ الكلام ------------------------------ */

  var speech = {
    supported: !!(window.speechSynthesis && window.SpeechSynthesisUtterance),
    voice: null,
    anyVoices: 0,
    settled: false,
    seq: 0,
    log: [],
  };

  function pushLog(entry) {
    entry.t = Date.now();
    speech.log.push(entry);
    if (speech.log.length > 200) speech.log.shift();
    try {
      console.log("[speech]", JSON.stringify(entry));
    } catch (e) {}
    if (debugEl) renderDebug();
  }

  function refreshVoices() {
    if (!speech.supported) return false;
    var list = [];
    try {
      list = window.speechSynthesis.getVoices() || [];
    } catch (e) {
      list = [];
    }
    speech.anyVoices = list.length;
    if (!list.length) return false;
    var eg = null;
    var anyAr = null;
    for (var i = 0; i < list.length; i++) {
      var lang = (list[i].lang || "").toLowerCase();
      if (lang.indexOf("ar") === 0) {
        if (!anyAr) anyAr = list[i];
        if (lang.indexOf("ar-eg") === 0 || lang.indexOf("ar_eg") === 0) eg = list[i];
      }
    }
    if (anyAr) speech.voice = eg || anyAr;
    speech.settled = true;
    return !!speech.voice;
  }

  function waitForVoices(ms) {
    return new Promise(function (resolve) {
      var t0 = Date.now();
      (function tick() {
        if (refreshVoices()) return resolve(true);
        if (Date.now() - t0 > ms) return resolve(false);
        setTimeout(tick, 200);
      })();
    });
  }

  function makeUtterance(text) {
    var u = new SpeechSynthesisUtterance(text);
    u.lang = speech.voice && speech.voice.lang ? speech.voice.lang : "ar-EG";
    if (speech.voice) u.voice = speech.voice;
    u.rate = 0.92;
    u.pitch = 1.05;
    u.volume = 1;
    return u;
  }

  function speak(text, opts) {
    if (!text) return;
    opts = opts || {};
    if (!speech.supported) {
      pushLog({ event: "skip", reason: "no-speech-api", text: text });
      return;
    }
    refreshVoices();
    speech.seq++;
    var seq = speech.seq;
    var started = false;
    var u;
    try {
      u = makeUtterance(text);
    } catch (e) {
      pushLog({ event: "error", text: text, error: String(e) });
      return;
    }
    u.onstart = function () {
      started = true;
      pushLog({ event: "start", text: text, lang: u.lang, voice: u.voice ? u.voice.name : null });
    };
    u.onend = function () {
      pushLog({ event: "end", text: text });
    };
    u.onerror = function (e) {
      pushLog({ event: "error", text: text, lang: u.lang, error: (e && e.error) || "unknown" });
    };
    try {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
      pushLog({ event: "queued", text: text, lang: u.lang, voice: u.voice ? u.voice.name : null });
    } catch (e) {
      pushLog({ event: "error", text: text, error: String(e) });
      return;
    }
    if (!speech.voice && opts.retry !== false) {
      waitForVoices(2500).then(function (ok) {
        if (ok && !started && seq === speech.seq) {
          pushLog({ event: "retry", text: text, voice: speech.voice.name });
          speak(text, { retry: false });
        }
      });
    }
  }

  function stopSpeech() {
    stopClips();
    try {
      if (speech.supported) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  /* ------------------------------ مقاطع الصوت ------------------------------ */
  // كلام التطبيق كله بيتجاب من ملفات mp3 جوّه الريبو (القايمة في audio.js).
  // لو الملف مش موجود أو الصوت مقفول، بيرجع لكلام الجهاز.

  var clips = {
    ready: false, // true لما assets/audio/index.json يكون موجود على السيرفر
    available: 0,
    log: [],
    cache: {},
    current: null,
    played: {},
    n: 0, // عدّاد لكل حدث — بيسهّل التتبع في الاختبارات
  };

  function clipLog(entry) {
    entry.t = Date.now();
    clips.n++;
    clips.log.push(entry);
    if (clips.log.length > 300) clips.log.shift();
    try {
      console.log("[clip]", JSON.stringify(entry));
    } catch (e) {}
  }

  function audioManifest() {
    return window.AUDIO || null;
  }

  function audioDir() {
    return window.AUDIO_DIR || "assets/audio/";
  }

  // بنسأل مرة واحدة: فيه مقاطع ولا لأ؟
  function probeClips() {
    if (!window.fetch) return;
    fetch(audioDir() + "index.json", { cache: "no-cache" })
      .then(function (r) {
        if (!r.ok) throw new Error("http " + r.status);
        return r.json();
      })
      .then(function (info) {
        clips.ready = true;
        clips.available =
          (info && (info.count || (info.length ? info.length : 0))) || 0;
        clipLog({ event: "clips-ready", count: clips.available });
        updateSoundNote();
      })
      .catch(function () {
        clips.ready = false;
        clipLog({ event: "clips-missing" });
        updateSoundNote();
      });
  }

  function stopClips() {
    if (clips.current) {
      try {
        clips.current.pause();
        clips.current.currentTime = 0;
      } catch (e) {}
    }
  }

  function clipElement(key, entry) {
    var a = clips.cache[key];
    if (!a) {
      a = new Audio();
      a.preload = "auto";
      a.src = audioDir() + entry.f;
      a.addEventListener("playing", function () {
        clipLog({ event: "playing", key: key });
      });
      a.addEventListener("ended", function () {
        clips.played[key] = (clips.played[key] || 0) + 1;
        clipLog({ event: "ended", key: key, dur: Math.round((a.duration || 0) * 100) / 100 });
      });
      a.addEventListener("error", function () {
        clipLog({ event: "error", key: key, code: a.error ? a.error.code : 0 });
      });
      clips.cache[key] = a;
    }
    return a;
  }

  function playClip(key, fallbackText) {
    var man = audioManifest();
    var entry = man && key ? man[key] : null;
    if (!clips.ready || !entry) return false;
    stopSequence();
    var a = clipElement(key, entry);
    if (clips.current && clips.current !== a) {
      try {
        clips.current.pause();
        clips.current.currentTime = 0;
      } catch (e) {}
    }
    clips.current = a;
    try {
      a.currentTime = 0;
    } catch (e) {}
    clipLog({ event: "request", key: key, file: entry.f, text: entry.t });
    var pr = a.play();
    if (pr && pr.then) {
      pr.then(function () {
        clipLog({ event: "play-ok", key: key });
      }).catch(function (err) {
        var name = (err && err.name) || String(err);
        clipLog({ event: "play-failed", key: key, err: name });
        // AbortError = مقطع أحدث قطع ده، مش عطل: منرجعش لكلام الجهاز
        if (name === "AbortError" || clips.current !== a) return;
        speak(entry.t || fallbackText);
      });
    }
    return true;
  }

  // بيتكلم: المقطع الأول، ولو مفيش بيرجع لكلام الجهاز
  function say(key, fallbackText) {
    var man = audioManifest();
    var entry = man && key ? man[key] : null;
    var text = (entry && entry.t) || fallbackText;
    if (playClip(key, text)) return;
    speak(text);
  }

  function storyKeysFor(id) {
    return ["story_" + id + "_1", "story_" + id + "_2", "story_" + id + "_3"];
  }

  var seqToken = 0;

  function stopSequence() {
    seqToken++;
  }

  // بيشغّل أكتر من مقطع ورا بعض (قصة مثلاً)
  function playSequence(keys, done) {
    var man = audioManifest() || {};
    var token = ++seqToken;
    var i = 0;
    var step = function () {
      if (token !== seqToken) return;
      if (i >= keys.length) {
        if (done) done();
        return;
      }
      var key = keys[i++];
      var entry = man[key];
      if (!clips.ready || !entry) {
        if (entry) speak(entry.t);
        setTimeout(step, entry ? 2400 : 400);
        return;
      }
      var a = clipElement(key, entry);
      var fired = false;
      var adv = function () {
        if (fired) return;
        fired = true;
        a.removeEventListener("ended", adv);
        step();
      };
      a.addEventListener("ended", adv);
      a.addEventListener("error", adv, { once: true });
      if (clips.current && clips.current !== a) {
        try {
          clips.current.pause();
          clips.current.currentTime = 0;
        } catch (e) {}
      }
      clips.current = a;
      try {
        a.currentTime = 0;
      } catch (e) {}
      clipLog({ event: "request", key: key, file: entry.f, seq: true });
      var pr = a.play();
      if (pr && pr.catch) {
        pr.catch(function (err) {
          var name = (err && err.name) || String(err);
          clipLog({ event: "play-failed", key: key, err: name });
          if (name !== "AbortError") speak(entry.t);
          adv();
        });
      }
    };
    step();
  }

  function replayQuestion() {
    if (!state.round) return;
    say(state.round.key, state.round.speak || state.round.prompt);
  }

  function updateSoundNote() {
    var el = document.getElementById("sound-note");
    if (!el) return;
    var msg = "";
    if (!audio.attempted) {
      msg = "";
    } else if (audio.ctx && audio.ctx.state !== "running") {
      msg = "الصوت مقفول على الجهاز — دوس هنا";
    } else if (!clips.ready && !speech.supported) {
      msg = "المتصفح ده مش بيدعم الكلام — دوس هنا";
    } else if (!clips.ready && speech.settled && !speech.voice) {
      msg = "مفيش صوت عربي على الجهاز — دوس هنا";
    }
    if (msg) {
      el.textContent = msg;
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  }

  if (speech.supported) {
    refreshVoices();
    try {
      window.speechSynthesis.onvoiceschanged = function () {
        refreshVoices();
        checkSound();
      };
    } catch (e) {}
    setTimeout(refreshVoices, 300);
    setTimeout(refreshVoices, 1200);
  }

  /* ------------------------------ الحالة ------------------------------ */

  var state = {
    level: 1,
    correct: 0,
    goal: 8,
    wrong: 0,
    locked: false,
    lastType: "",
    round: null,
    stars: loadStars(),
  };

  /* ------------------------------ عناصر الصفحة ------------------------------ */

  var $ = function (id) {
    return document.getElementById(id);
  };
  var screens = {
    home: $("screen-home"),
    levels: $("screen-levels"),
    game: $("screen-game"),
    win: $("screen-win"),
  };
  var promptEl = $("prompt");
  var boardEl = $("board");
  var optionsEl = $("options");
  var progressEl = $("progress");
  var toastEl = $("toast");
  var levelsList = $("levels-list");
  var winTitle = $("win-title");
  var winSub = $("win-sub");
  var btnNext = $("btn-next");
  var btnStart = $("btn-start");
  var starsTotal = $("stars-total");
  var debugEl = null;

  function show(name) {
    for (var k in screens) {
      if (screens.hasOwnProperty(k)) screens[k].classList.toggle("active", k === name);
    }
  }

  /* ------------------------------ مؤثرات ------------------------------ */

  var fxCanvas = $("fx");
  var fctx = fxCanvas.getContext("2d");
  var FXW = 0;
  var FXH = 0;
  var parts = [];
  var rafId = null;

  var BALLOON_COLORS = ["#ff6b6b", "#ffd166", "#6bd6a0", "#6bb7ff", "#c88bff", "#ff9f43"];
  var CONFETTI_COLORS = ["#ff6b6b", "#ffd166", "#6bd6a0", "#6bb7ff", "#c88bff", "#ff9f43", "#ffffff"];

  function sizeCanvas() {
    var r = fxCanvas.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    FXW = r.width;
    FXH = r.height;
    fxCanvas.width = Math.max(1, Math.round(FXW * dpr));
    fxCanvas.height = Math.max(1, Math.round(FXH * dpr));
    fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function loop() {
    fctx.clearRect(0, 0, FXW, FXH);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= 1;
      if (p.type === "balloon") {
        p.y += p.vy;
        p.phase += 0.03;
        p.x += Math.sin(p.phase) * 0.8;
        drawBalloon(p);
      } else {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.g;
        p.rot += p.vr;
        drawConfetti(p);
      }
      if (p.life <= 0 || p.y > FXH + 80 || p.y < -120) parts.splice(i, 1);
    }
    if (parts.length) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
      fctx.clearRect(0, 0, FXW, FXH);
    }
  }

  function ensureLoop() {
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function drawBalloon(p) {
    fctx.save();
    fctx.globalAlpha = Math.min(1, p.life / 40);
    fctx.strokeStyle = "rgba(90,60,30,.35)";
    fctx.lineWidth = 1.5;
    fctx.beginPath();
    fctx.moveTo(p.x, p.y + p.r * 1.15);
    fctx.quadraticCurveTo(p.x + 8, p.y + p.r * 2, p.x, p.y + p.r * 2.8);
    fctx.stroke();
    fctx.fillStyle = p.color;
    fctx.beginPath();
    fctx.ellipse(p.x, p.y, p.r * 0.85, p.r, 0, 0, Math.PI * 2);
    fctx.fill();
    fctx.fillStyle = "rgba(255,255,255,.55)";
    fctx.beginPath();
    fctx.ellipse(p.x - p.r * 0.28, p.y - p.r * 0.35, p.r * 0.18, p.r * 0.26, -0.5, 0, Math.PI * 2);
    fctx.fill();
    fctx.restore();
  }

  function drawConfetti(p) {
    fctx.save();
    fctx.globalAlpha = Math.min(1, p.life / 30);
    fctx.translate(p.x, p.y);
    fctx.rotate(p.rot);
    fctx.fillStyle = p.color;
    fctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    fctx.restore();
  }

  function burst(x, y, n) {
    n = n || 18;
    for (var i = 0; i < n; i++) {
      var ang = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * 5;
      parts.push({
        type: "confetti",
        x: x,
        y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - 2,
        g: 0.18,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.4,
        w: 5 + Math.random() * 7,
        h: 4 + Math.random() * 8,
        color: pick(CONFETTI_COLORS),
        life: 90 + Math.random() * 40,
      });
    }
    ensureLoop();
  }

  function burstAt(el) {
    var r = el.getBoundingClientRect();
    var c = fxCanvas.getBoundingClientRect();
    burst(r.left - c.left + r.width / 2, r.top - c.top + r.height / 2, 22);
  }

  function celebrate() {
    for (var i = 0; i < 70; i++) {
      parts.push({
        type: "confetti",
        x: Math.random() * FXW,
        y: -20 - Math.random() * 200,
        vx: (Math.random() - 0.5) * 2.5,
        vy: 1.5 + Math.random() * 2.5,
        g: 0.03,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3,
        w: 6 + Math.random() * 8,
        h: 6 + Math.random() * 10,
        color: pick(CONFETTI_COLORS),
        life: 320,
      });
    }
    var spawned = 0;
    var timer = setInterval(function () {
      for (var k = 0; k < 2; k++) {
        parts.push({
          type: "balloon",
          x: Math.random() * FXW,
          y: FXH + 40,
          vy: -(1.1 + Math.random() * 1.1),
          r: 16 + Math.random() * 16,
          color: pick(BALLOON_COLORS),
          phase: Math.random() * 6,
          life: 900,
        });
      }
      spawned++;
      if (spawned > 10) clearInterval(timer);
      ensureLoop();
    }, 380);
    ensureLoop();
  }

  /* ------------------------------ التوست ------------------------------ */

  var toastTimer = null;
  function showToast(text) {
    toastEl.textContent = text;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 1900);
  }

  /* ------------------------------ مولّد الأسئلة ------------------------------ */

  function numOptions(n, count, max) {
    var set = [n];
    var deltas = shuffle([1, -1, 2, -2, 3, -3]);
    for (var i = 0; i < deltas.length && set.length < count; i++) {
      var v = n + deltas[i];
      if (v >= 1 && v <= max && set.indexOf(v) === -1) set.push(v);
    }
    var v2 = 1;
    while (set.length < count && v2 <= max) {
      if (set.indexOf(v2) === -1) set.push(v2);
      v2++;
    }
    return set;
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function genColor(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(COLORS);
    var others = sampleExcept(COLORS, n - 1, [t]);
    var opts = [t].concat(others).map(function (c) {
      return { id: "c-" + c.id, kind: "swatch", hex: c.hex, label: c.name };
    });
    return {
      type: "color",
      key: "q_color_" + t.id,
      prompt: "دوس على اللون " + t.name,
      speak: "دوس على اللون " + t.name,
      answerId: "c-" + t.id,
      options: opts,
    };
  }

  function genShape(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(SHAPES);
    var others = sampleExcept(SHAPES, n - 1, [t]);
    var opts = [t].concat(others).map(function (s) {
      return { id: "sh-" + s.id, kind: "shape", shape: s.id, label: s.name };
    });
    return {
      type: "shape",
      key: "q_shape_" + t.id,
      prompt: "دوس على ال" + t.name,
      speak: "دوس على ال" + t.name,
      answerId: "sh-" + t.id,
      options: opts,
    };
  }

  function genAnimalSound(level) {
    var n = CONFIG.levels[level].options;
    var a = pick(ANIMALS);
    var others = sampleExcept(ANIMALS, n - 1, [a]);
    var opts = [a].concat(others).map(function (x) {
      return { id: "an-" + x.id, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "animalSound",
      key: "q_asound_" + a.id,
      prompt: 'مين اللي بيقول "' + a.sound + '"؟',
      speak: "مين اللي بيقول " + a.sound,
      answerId: "an-" + a.id,
      options: opts,
    };
  }

  function genAnimalName(level) {
    var n = CONFIG.levels[level].options;
    var a = pick(ANIMALS);
    var others = sampleExcept(ANIMALS, n - 1, [a]);
    var opts = [a].concat(others).map(function (x) {
      return { id: "an-" + x.id, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "animalName",
      key: "q_aname_" + a.id,
      prompt: "فين " + a.name + "؟",
      speak: "فين " + a.name,
      answerId: "an-" + a.id,
      options: opts,
    };
  }

  function genSame(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(SAME_POOL);
    var others = sampleExcept(SAME_POOL, n - 1, [t]);
    var opts = [t].concat(others).map(function (x, i) {
      return { id: "sm-" + i, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "same",
      key: "q_same",
      prompt: "دوس على الحاجة اللي زي دي",
      speak: "دوس على الحاجة اللي زي دي",
      answerId: "sm-0",
      options: opts,
      board: { kind: "items", emoji: t.emoji, n: 1, big: true },
    };
  }

  function genOddOne(level) {
    var n = CONFIG.levels[level].options;
    var cat = pick(CATEGORIES);
    var otherCats = CATEGORIES.filter(function (c) {
      return c !== cat;
    });
    var otherCat = pick(otherCats);
    var inside = sampleExcept(cat.items, n - 1, []);
    var outsider = pick(otherCat.items);
    var opts = inside.map(function (x, i) {
      return { id: "od-" + i, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    opts.push({ id: "od-out", kind: "emoji", emoji: outsider.emoji, label: outsider.name });
    return {
      type: "oddOne",
      key: "q_odd",
      prompt: "مين اللي مش زي التانيين؟",
      speak: "مين اللي مش زي التانيين",
      answerId: "od-out",
      options: opts,
    };
  }

  function genRelated(level) {
    var n = CONFIG.levels[level].options;
    var p = pick(RELATED);
    var others = RELATED.filter(function (x) {
      return x !== p;
    });
    var distract = shuffle(others)
      .slice(0, n - 1)
      .map(function (x) {
        return x.b;
      });
    var opts = [p.b].concat(distract).map(function (x, i) {
      return { id: "rl-" + i, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "related",
      key: "q_related_" + pad2(RELATED.indexOf(p) + 1),
      prompt: "إيه اللي بيروح مع " + p.a.name + "؟",
      speak: "إيه اللي بيروح مع " + p.a.name,
      answerId: "rl-0",
      options: opts,
      board: { kind: "items", emoji: p.a.emoji, n: 1, big: true },
    };
  }

  function genOpposite(level) {
    if (Math.random() < 0.22) {
      var askHot = Math.random() < 0.5;
      var hot = { id: "op-hot", kind: "emoji", emoji: HOT_COLD.a.emoji, label: HOT_COLD.a.label };
      var cold = { id: "op-cold", kind: "emoji", emoji: HOT_COLD.b.emoji, label: HOT_COLD.b.label };
      return {
        type: "opposite",
        key: askHot ? "q_hot" : "q_cold",
        prompt: "مين " + (askHot ? "السخن" : "البارد") + "؟",
        speak: "مين " + (askHot ? "السخن" : "البارد"),
        answerId: askHot ? "op-hot" : "op-cold",
        options: [hot, cold],
      };
    }
    var p = pick(OPPOSITE_PAIRS);
    var a = { id: "op-a", kind: "size", w: p.a.w, h: p.a.h, color: p.a.color, label: p.a.label };
    var b = { id: "op-b", kind: "size", w: p.b.w, h: p.b.h, color: p.b.color, label: p.b.label };
    return {
      type: "opposite",
      key: "q_opp_" + p.id,
      prompt: "مين " + p.ask + "؟",
      speak: "مين " + p.ask,
      answerId: p.a.label === p.ask ? "op-a" : "op-b",
      options: [a, b],
    };
  }

  function genCount(level) {
    var max = level === 1 ? 3 : level === 2 ? 5 : 10;
    var n = 1 + rnd(max);
    var item = pick(COUNT_ITEMS);
    var nums = numOptions(n, CONFIG.levels[level].options, max);
    var opts = nums.map(function (v) {
      return { id: "n-" + v, kind: "glyph", text: String(v), label: String(v) };
    });
    return {
      type: "count",
      key: "q_count_" + pad2(COUNT_ITEMS.indexOf(item) + 1),
      prompt: "كام " + item.one + "؟",
      speak: "كام " + item.one,
      answerId: "n-" + n,
      options: opts,
      board: { kind: "items", emoji: item.emoji, n: n },
    };
  }

  function genNumberName(level) {
    var max = level === 1 ? 3 : level === 2 ? 5 : 10;
    var n = 1 + rnd(max);
    var nums = numOptions(n, CONFIG.levels[level].options, max);
    var opts = nums.map(function (v) {
      return { id: "nn-" + v, kind: "glyph", text: String(v), label: String(v) };
    });
    return {
      type: "numberName",
      key: "q_num_" + n,
      prompt: "دوس على رقم " + NUM_WORDS[n],
      speak: "دوس على رقم " + NUM_WORDS[n],
      answerId: "nn-" + n,
      options: opts,
    };
  }

  function genArabicLetter(level) {
    var poolSize = level === 1 ? 5 : level === 2 ? 11 : ARABIC_LETTERS.length;
    var pool = ARABIC_LETTERS.slice(0, poolSize);
    var t = pick(pool);
    var others = sampleExcept(pool, CONFIG.levels[level].options - 1, [t]);
    var opts = [t].concat(others).map(function (x, i) {
      return { id: "ar-" + i, kind: "glyph", text: x.l, label: x.n };
    });
    return {
      type: "arabicLetter",
      key: "q_arletter_" + pad2(ARABIC_LETTERS.indexOf(t) + 1),
      prompt: "فين حرف " + t.n + "؟",
      speak: "فين حرف " + t.n,
      answerId: "ar-0",
      options: opts,
    };
  }

  function genEnglishLetter(level) {
    var poolSize = level === 2 ? 5 : 10;
    var pool = ENGLISH_LETTERS.slice(0, poolSize);
    var t = pick(pool);
    var others = sampleExcept(pool, CONFIG.levels[level].options - 1, [t]);
    var opts = [t].concat(others).map(function (x, i) {
      return { id: "en-" + i, kind: "glyph", text: x.l, latin: true, label: x.n };
    });
    return {
      type: "englishLetter",
      key: "q_enletter_" + String(t.l).toLowerCase(),
      prompt: "دوس على حرف " + t.l,
      speak: "فين حرف " + t.n,
      answerId: "en-0",
      options: opts,
    };
  }

  function genFirstLetter(level) {
    var w = pick(FIRST_LETTER_WORDS);
    var pool = ARABIC_LETTERS;
    var others = sampleExcept(
      pool.filter(function (x) {
        return x.l !== w.l;
      }),
      CONFIG.levels[level].options - 1,
      []
    );
    var target = pool.filter(function (x) {
      return x.l === w.l;
    })[0];
    var opts = [target].concat(others).map(function (x, i) {
      return { id: "fl-" + i, kind: "glyph", text: x.l, label: x.n };
    });
    return {
      type: "firstLetter",
      key: "q_firstletter_" + pad2(FIRST_LETTER_WORDS.indexOf(w) + 1),
      prompt: "إيه أول حرف في كلمة " + w.w + "؟",
      speak: "إيه أول حرف في كلمة " + w.w,
      answerId: "fl-0",
      options: opts,
    };
  }

  function genMoreLess(level) {
    var a = 2 + rnd(5);
    var b = 2 + rnd(5);
    var guard = 0;
    while (b === a && guard++ < 20) b = 2 + rnd(5);
    var item = pick(COUNT_ITEMS);
    var askMore = Math.random() < 0.6;
    var bigger = a > b ? "A" : "B";
    var answerId = askMore ? bigger : bigger === "A" ? "B" : "A";
    return {
      type: "moreLess",
      key: askMore ? "q_more" : "q_less",
      prompt: askMore ? "مين فيهم أكتر؟" : "مين فيهم أقل؟",
      speak: askMore ? "مين فيهم أكتر" : "مين فيهم أقل",
      answerId: answerId,
      options: [
        { id: "A", kind: "group", emoji: item.emoji, n: a, label: String(a) },
        { id: "B", kind: "group", emoji: item.emoji, n: b, label: String(b) },
      ],
    };
  }

  function genEnColor(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(EN_COLORS);
    var others = sampleExcept(EN_COLORS, n - 1, [t]);
    var opts = [t].concat(others).map(function (c) {
      return { id: "ec-" + c.id, kind: "swatch", hex: c.hex, label: c.name };
    });
    return {
      type: "enColor",
      key: "en_color_" + t.id,
      prompt: "Touch the " + t.en + " one",
      answerId: "ec-" + t.id,
      options: opts,
    };
  }

  function genEnAnimal(level) {
    var n = CONFIG.levels[level].options;
    var a = pick(ANIMALS);
    var others = sampleExcept(ANIMALS, n - 1, [a]);
    var opts = [a].concat(others).map(function (x) {
      return { id: "ea-" + x.id, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "enAnimal",
      key: "en_animal_" + a.id,
      prompt: "Where is the " + a.en + "?",
      answerId: "ea-" + a.id,
      options: opts,
    };
  }

  function genEnObject(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(EN_OBJECTS);
    var others = sampleExcept(EN_OBJECTS, n - 1, [t]);
    var opts = [t].concat(others).map(function (x) {
      return { id: "eo-" + x.id, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "enObject",
      key: "en_object_" + t.id,
      prompt: "Where is the " + t.en + "?",
      answerId: "eo-" + t.id,
      options: opts,
    };
  }

  function genEnNumber(level) {
    var max = level >= 6 ? 10 : 5;
    var t = pick(EN_NUMBERS.slice(0, max));
    var set = numOptions(t.n, CONFIG.levels[level].options, max);
    var opts = set.map(function (v) {
      return { id: "enn-" + v, kind: "glyph", text: String(v), label: String(v) };
    });
    return {
      type: "enNumber",
      key: "en_number_" + t.n,
      prompt: "Touch number " + t.en,
      answerId: "enn-" + t.n,
      options: opts,
    };
  }

  function genEnCount(level) {
    var max = level >= 6 ? 10 : 5;
    var n = 1 + rnd(max);
    var item = pick(COUNT_ITEMS);
    var nums = numOptions(n, CONFIG.levels[level].options, max);
    var opts = nums.map(function (v) {
      return { id: "nc-" + v, kind: "glyph", text: String(v), label: String(v) };
    });
    return {
      type: "enCount",
      key: "en_count_" + pad2(COUNT_ITEMS.indexOf(item) + 1),
      prompt: "How many " + item.enPl + "?",
      answerId: "nc-" + n,
      options: opts,
      board: { kind: "items", emoji: item.emoji, n: n },
    };
  }

  function genFace(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(FACES);
    var others = sampleExcept(FACES, n - 1, [t]);
    var opts = [t].concat(others).map(function (f) {
      return { id: "fc-" + f.id, kind: "emoji", emoji: f.emoji, label: f.name };
    });
    return {
      type: "face",
      key: "q_face_" + t.id,
      prompt: "مين " + t.name + "؟",
      answerId: "fc-" + t.id,
      options: opts,
    };
  }

  function genYesNo(level) {
    var a = pick(SAME_POOL);
    var same = Math.random() < 0.5;
    var shown = same
      ? a
      : pick(
          SAME_POOL.filter(function (x) {
            return x !== a;
          })
        );
    var opts = [
      { id: "yn-yes", kind: "emoji", emoji: "✅", label: "أيوه" },
      { id: "yn-no", kind: "emoji", emoji: "❌", label: "لأ" },
    ];
    return {
      type: "yesNo",
      key: "q_yn_" + pad2(SAME_POOL.indexOf(a) + 1),
      prompt: "ده " + a.name + "؟",
      answerId: same ? "yn-yes" : "yn-no",
      options: opts,
      board: { kind: "items", emoji: shown.emoji, n: 1, big: true },
    };
  }

  function genUse(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(USE_OBJECTS);
    var others = sampleExcept(USE_OBJECTS, n - 1, [t]);
    var opts = [t].concat(others).map(function (x) {
      return { id: "us-" + x.id, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "use",
      key: "q_use_" + t.id,
      prompt: "إيه اللي " + t.use + "؟",
      answerId: "us-" + t.id,
      options: opts,
    };
  }

  function genCategory(level) {
    var cat = pick(CATEGORIES);
    var otherCats = CATEGORIES.filter(function (c) {
      return c !== cat;
    });
    var inside = pick(cat.items);
    var distract = shuffle(otherCats)
      .slice(0, CONFIG.levels[level].options - 1)
      .map(function (c) {
        return pick(c.items);
      });
    var opts = [inside].concat(distract).map(function (x, i) {
      return { id: "ct-" + i, kind: "emoji", emoji: x.emoji, label: x.name };
    });
    return {
      type: "category",
      key: "q_cat_" + cat.id,
      prompt: "دوس على حاجة من " + cat.label,
      answerId: "ct-0",
      options: opts,
    };
  }

  function genPreposition(level) {
    var t = pick(PREPOSITIONS);
    var others = sampleExcept(PREPOSITIONS, CONFIG.levels[level].options - 1, [t]);
    var opts = [t].concat(others).map(function (p) {
      return { id: "pp-" + p.id, kind: "scene", pos: p.id, label: p.name };
    });
    return {
      type: "preposition",
      key: "q_prep_" + t.id,
      prompt: "فين الكورة اللي " + t.name + "؟",
      answerId: "pp-" + t.id,
      options: opts,
    };
  }

  function genStory(level) {
    var st = pick(STORIES);
    return {
      type: "story",
      key: "story_" + st.id + "_q",
      storyKeys: [
        "story_" + st.id + "_1",
        "story_" + st.id + "_2",
        "story_" + st.id + "_3",
      ],
      prompt: st.question,
      answerId: st.answerId,
      options: st.options.slice(),
      board: { kind: "story", lines: st.lines, storyId: st.id },
    };
  }

  function genSayIt(level) {
    var it = pick(SAY_IT);
    return {
      type: "sayIt",
      key: it.key,
      prompt: it.prompt,
      answerId: "say-ok",
      options: [{ id: "say-ok", kind: "sayok", label: "قلتها" }],
      board: { kind: "say", emoji: "🗣️" },
    };
  }

  function genPersonal(level) {
    var p = pick(PERSONAL);
    return {
      type: "personal",
      key: p.key,
      prompt: p.prompt,
      answerId: p.answerId,
      options: p.options.slice(),
    };
  }

  function matchRound(type, askKey, askText, pairs) {
    return {
      type: type,
      match: true,
      key: askKey,
      prompt: askText,
      pairs: pairs,
      answerId: "",
      options: [],
    };
  }

  function genMatchSame(level) {
    var n = level >= 6 ? 4 : 3;
    var pairs = shuffle(SAME_POOL)
      .slice(0, n)
      .map(function (it, i) {
        return {
          id: "m" + i,
          left: { kind: "emoji", emoji: it.emoji, label: it.name },
          right: { kind: "emoji", emoji: it.emoji, label: it.name },
        };
      });
    return matchRound("matchSame", "match_same", MATCH_ASKS.same, pairs);
  }

  function genMatchShadow(level) {
    var n = level >= 6 ? 4 : 3;
    var pool = ANIMALS.map(function (a) {
      return { emoji: a.emoji, name: a.name };
    }).concat(SAME_POOL);
    var pairs = shuffle(pool)
      .slice(0, n)
      .map(function (it, i) {
        return {
          id: "m" + i,
          left: { kind: "emoji", emoji: it.emoji, label: it.name },
          right: { kind: "emoji", emoji: it.emoji, label: it.name, shadow: true },
        };
      });
    return matchRound("matchShadow", "match_shadow", MATCH_ASKS.shadow, pairs);
  }

  function genMatchRelated(level) {
    var n = level >= 6 ? 4 : 3;
    var pairs = shuffle(RELATED)
      .slice(0, n)
      .map(function (p, i) {
        return {
          id: "m" + i,
          left: { kind: "emoji", emoji: p.a.emoji, label: p.a.name },
          right: { kind: "emoji", emoji: p.b.emoji, label: p.b.name },
        };
      });
    return matchRound("matchRelated", "match_related", MATCH_ASKS.related, pairs);
  }

  function genMatchLetter(level) {
    var n = level >= 6 ? 4 : 3;
    var pairs = shuffle(FIRST_LETTER_WORDS)
      .slice(0, n)
      .map(function (w, i) {
        return {
          id: "m" + i,
          left: { kind: "glyph", text: w.l, label: w.w },
          right: { kind: "emoji", emoji: w.e, label: w.w },
          speakKey: "name_w" + pad2(FIRST_LETTER_WORDS.indexOf(w) + 1),
          speakText: w.w,
        };
      });
    return matchRound("matchLetter", "match_letter", MATCH_ASKS.letter, pairs);
  }

  function genMatchCount(level) {
    var n = level >= 6 ? 4 : 3;
    var max = level >= 6 ? 6 : 5;
    var nums = [];
    var guard = 0;
    while (nums.length < n && guard++ < 60) {
      var v = 1 + rnd(max);
      if (nums.indexOf(v) === -1) nums.push(v);
    }
    var pairs = nums.map(function (v, i) {
      var item = pick(COUNT_ITEMS);
      return {
        id: "m" + i,
        left: { kind: "glyph", text: String(v), label: String(v) },
        right: { kind: "group", emoji: item.emoji, n: v, label: String(v) },
        speakKey: "name_n" + v,
        speakText: NUM_WORDS[v],
      };
    });
    return matchRound("matchCount", "match_count", MATCH_ASKS.count, pairs);
  }

  var GENERATORS = {
    color: genColor,
    shape: genShape,
    animalSound: genAnimalSound,
    animalName: genAnimalName,
    same: genSame,
    oddOne: genOddOne,
    related: genRelated,
    opposite: genOpposite,
    count: genCount,
    numberName: genNumberName,
    arabicLetter: genArabicLetter,
    englishLetter: genEnglishLetter,
    firstLetter: genFirstLetter,
    moreLess: genMoreLess,
    enColor: genEnColor,
    enAnimal: genEnAnimal,
    enObject: genEnObject,
    enNumber: genEnNumber,
    enCount: genEnCount,
    face: genFace,
    yesNo: genYesNo,
    use: genUse,
    category: genCategory,
    preposition: genPreposition,
    story: genStory,
    sayIt: genSayIt,
    personal: genPersonal,
    matchSame: genMatchSame,
    matchShadow: genMatchShadow,
    matchRelated: genMatchRelated,
    matchLetter: genMatchLetter,
    matchCount: genMatchCount,
  };

  function makeQuestion(level, lastType) {
    // أول سؤالين: أسهل نوع في المستوى
    if (state && state.correct < 2) {
      var easy = pick(EASY_TYPES);
      if (GENERATORS[easy]) return GENERATORS[easy](level);
    }
    var plan = TYPE_PLAN[level];
    var type = lastType;
    var tries = 0;
    do {
      type = pick(plan);
      tries++;
    } while (type === lastType && tries < 12);
    return GENERATORS[type](level);
  }

  /* ------------------------------ الرسم ------------------------------ */

  function optionHtml(o) {
    if (o.kind === "emoji") return '<span class="emoji">' + o.emoji + "</span>";
    if (o.kind === "glyph")
      return (
        '<span class="glyph' + (o.latin ? " latin" : "") + '">' + o.text + "</span>"
      );
    if (o.kind === "swatch")
      return '<span class="swatch" style="background:' + o.hex + '"></span>';
    if (o.kind === "shape")
      return (
        '<svg class="shape-svg" viewBox="0 0 100 100" fill="#ff9f43" aria-hidden="true">' +
        SHAPE_SVG[o.shape] +
        "</svg>"
      );
    if (o.kind === "size")
      return (
        '<span class="size-stage"><span class="size-box" style="width:' +
        o.w +
        ";height:" +
        o.h +
        ";background:" +
        o.color +
        '"></span></span>'
      );
    if (o.kind === "scene")
      return (
        '<span class="scene s-' + o.pos + '"><span class="crate"></span><span class="ball"></span></span>'
      );
    if (o.kind === "sayok") return '<span class="sayok">✅ ' + (o.label || "قلتها") + "</span>";
    if (o.kind === "group") {
      var s = "";
      for (var i = 0; i < o.n; i++) s += o.emoji;
      return '<span class="group">' + s + "</span>";
    }
    return "";
  }

  function colsFor(n) {
    if (n <= 1) return 1;
    if (n === 2) return 2;
    if (n === 3) return 3;
    return 4;
  }

  function renderProgress() {
    var html = "";
    for (var i = 0; i < state.goal; i++) {
      html += '<span class="dot' + (i < state.correct ? " done" : "") + '"></span>';
    }
    progressEl.innerHTML = html;
  }

  function renderBoard(b) {
    boardEl.innerHTML = "";
    if (!b) return;
    if (b.kind === "story") {
      var box = document.createElement("div");
      box.className = "story-box";
      var lines = document.createElement("div");
      lines.className = "story-lines";
      for (var li = 0; li < b.lines.length; li++) {
        var ln = document.createElement("div");
        ln.className = "story-line";
        ln.textContent = b.lines[li];
        lines.appendChild(ln);
      }
      var rp = document.createElement("button");
      rp.type = "button";
      rp.className = "story-btn";
      rp.textContent = "🔊 اسمع القصة";
      rp.addEventListener("click", function () {
        sfxTap();
        playSequence(storyKeysFor(b.storyId));
      });
      box.appendChild(lines);
      box.appendChild(rp);
      boardEl.appendChild(box);
      return;
    }
    if (b.kind === "say") {
      var sb = document.createElement("div");
      sb.className = "say-board";
      sb.textContent = b.emoji || "🗣️";
      boardEl.appendChild(sb);
      return;
    }
    if (b.kind === "items") {
      for (var i = 0; i < b.n; i++) {
        var s = document.createElement("span");
        s.className = b.big ? "board-item big" : "board-item";
        s.textContent = b.emoji;
        boardEl.appendChild(s);
      }
    }
  }

  function matchChip(p, side) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "match-item";
    b.setAttribute("data-side", side);
    b.setAttribute("data-pair", p.id);
    var o = side === "left" ? p.left : p.right;
    b.innerHTML = optionHtml(o);
    if (o.shadow) b.classList.add("is-shadow");
    b.setAttribute("aria-label", o.label || "");
    b.addEventListener("pointerdown", function () {
      state.match.drag = { side: side, id: p.id };
    });
    b.addEventListener("click", function () {
      matchTap(side, p.id);
    });
    return b;
  }

  function pairById(id) {
    var m = state.match;
    for (var i = 0; i < m.pairs.length; i++) if (m.pairs[i].id === id) return m.pairs[i];
    return null;
  }

  function chipEl(side, id) {
    return state.match.area.querySelector(
      '.match-item[data-side="' + side + '"][data-pair="' + id + '"]'
    );
  }

  function clearSelection() {
    var m = state.match;
    if (!m) return;
    var sel = m.area.querySelectorAll(".match-item.sel");
    for (var i = 0; i < sel.length; i++) sel[i].classList.remove("sel");
    m.selected = null;
  }

  function selectItem(side, id) {
    var m = state.match;
    clearSelection();
    var el = chipEl(side, id);
    if (el) el.classList.add("sel");
    m.selected = { side: side, id: id };
    sfxTap();
    var p = pairById(id);
    if (p && p.speakKey) say(p.speakKey, p.speakText);
  }

  function drawLine(id) {
    var m = state.match;
    var l = chipEl("left", id);
    var r = chipEl("right", id);
    if (!l || !r) return;
    var ar = m.area.getBoundingClientRect();
    var lr = l.getBoundingClientRect();
    var rr = r.getBoundingClientRect();
    var line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    var lFirst = lr.left <= rr.left;
    line.setAttribute("x1", (lFirst ? lr.right : lr.left) - ar.left);
    line.setAttribute("y1", lr.top + lr.height / 2 - ar.top);
    line.setAttribute("x2", (lFirst ? rr.left : rr.right) - ar.left);
    line.setAttribute("y2", rr.top + rr.height / 2 - ar.top);
    m.svg.appendChild(line);
  }

  function redrawLines() {
    var m = state.match;
    if (!m || !m.area) return;
    m.svg.innerHTML = "";
    Object.keys(m.done).forEach(function (id) {
      drawLine(id);
    });
  }

  function attemptMatch(sideA, idA, sideB, idB) {
    var m = state.match;
    if (!m || state.locked) return;
    if (m.done[idA] || m.done[idB]) {
      clearSelection();
      return;
    }
    if (idA === idB) {
      m.done[idA] = true;
      var l = chipEl("left", idA);
      var r = chipEl("right", idA);
      if (l) l.classList.add("done");
      if (r) r.classList.add("done");
      clearSelection();
      sfxCorrect();
      drawLine(idA);
      var p = pairById(idA);
      if (p && p.speakKey) say(p.speakKey, p.speakText);
      if (Object.keys(m.done).length === m.pairs.length) finishMatch();
      return;
    }
    state.wrong++;
    var ci = Math.min(state.wrong - 1, CORRECTION.length - 1);
    say("corr_" + (ci + 1), CORRECTION[ci]);
    sfxWrong();
    var la = chipEl(sideA, idA);
    var lb = chipEl(sideB, idB);
    [la, lb].forEach(function (el) {
      if (!el) return;
      el.classList.add("wrong");
      setTimeout(function () {
        el.classList.remove("wrong");
      }, 420);
    });
    clearSelection();
  }

  function matchTap(side, id) {
    var m = state.match;
    if (!m || state.locked) return;
    if (m.suppressClick) {
      m.suppressClick = false;
      return;
    }
    if (m.done[id]) return;
    if (!m.selected) {
      selectItem(side, id);
      return;
    }
    if (m.selected.side === side) {
      if (m.selected.id === id) clearSelection();
      else selectItem(side, id);
      return;
    }
    attemptMatch(m.selected.side, m.selected.id, side, id);
  }

  function finishMatch() {
    state.locked = true;
    state.correct++;
    renderProgress();
    if (state.match && state.match.area) burstAt(state.match.area);
    sfxWin();
    say("match_done", MATCH_DONE);
    var advance = function () {
      state.locked = false;
      if (state.correct >= state.goal) {
        winLevel();
      } else {
        nextRound();
      }
    };
    if (clips.current && !clips.current.paused && !clips.current.ended) {
      whenClipEnds(3200, advance);
    } else {
      setTimeout(advance, 1400);
    }
  }

  function renderMatch(q) {
    optionsEl.className = "options cols-1 match-wrap";
    optionsEl.innerHTML = "";
    var area = document.createElement("div");
    area.className = "match-area";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "match-svg");
    area.appendChild(svg);
    var leftCol = document.createElement("div");
    leftCol.className = "match-col";
    var rightCol = document.createElement("div");
    rightCol.className = "match-col";
    q.pairs.forEach(function (p) {
      leftCol.appendChild(matchChip(p, "left"));
    });
    shuffle(q.pairs).forEach(function (p) {
      rightCol.appendChild(matchChip(p, "right"));
    });
    area.appendChild(leftCol);
    area.appendChild(rightCol);
    optionsEl.appendChild(area);
    state.match = { pairs: q.pairs, selected: null, done: {}, area: area, svg: svg, drag: null };
  }

  document.addEventListener("pointerup", function (e) {
    var m = state.match;
    if (!m || !m.drag) return;
    var drag = m.drag;
    m.drag = null;
    var el = e.target && e.target.closest ? e.target.closest(".match-item") : null;
    if (!el) return;
    var side = el.getAttribute("data-side");
    var id = el.getAttribute("data-pair");
    if (side === drag.side) return;
    m.suppressClick = true;
    setTimeout(function () {
      if (state.match === m) m.suppressClick = false;
    }, 250);
    attemptMatch(drag.side, drag.id, side, id);
  });

  function renderRound() {
    var q = state.round;
    promptEl.textContent = q.prompt;
    renderBoard(q.board);
    if (q.match) {
      renderMatch(q);
      renderProgress();
      return;
    }
    var n = q.options.length;
    optionsEl.className = "options cols-" + colsFor(n);
    optionsEl.innerHTML = "";
    q.options.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "opt";
      if (o.kind === "size") b.className += " opt-size";
      b.innerHTML = optionHtml(o);
      b.setAttribute("aria-label", o.label || "");
      b.addEventListener("click", function () {
        sfxTap();
        onPick(i, b);
      });
      optionsEl.appendChild(b);
    });
    renderProgress();
  }

  /* ------------------------------ اللعب ------------------------------ */

  function nextRound() {
    state.wrong = 0;
    state.locked = false;
    state.match = null;
    var q = makeQuestion(state.level, state.lastType);
    state.lastType = q.type;
    q.options = shuffle(q.options);
    q.answerIndex = indexOfId(q.options, q.answerId);
    state.round = q;
    renderRound();
    if (q.storyKeys) {
      stopSpeech();
      playSequence(q.storyKeys, function () {
        say(q.key, q.speak || q.prompt);
      });
    } else {
      say(q.key, q.speak || q.prompt);
    }
  }

  function onPick(i, el) {
    if (state.locked || !state.round) return;
    if (i === state.round.answerIndex) {
      onCorrect(el);
    } else {
      onWrong(el);
    }
  }

  function onCorrect(el) {
    state.locked = true;
    el.classList.add("right");
    sfxCorrect();
    burstAt(el);
    state.correct++;
    var line = pick(PRAISE);
    showToast(line);
    say("praise_" + (PRAISE.indexOf(line) + 1), line);
    renderProgress();
    var advance = function () {
      state.locked = false;
      if (state.correct >= state.goal) {
        winLevel();
      } else {
        nextRound();
      }
    };
    // لو مقطع المدح شغال، نستنى يخلص (بحد أقصى 2.6 ثانية) قبل السؤال اللي بعده
    if (clips.current && !clips.current.paused && !clips.current.ended) {
      whenClipEnds(2600, advance);
    } else {
      setTimeout(advance, 1250);
    }
  }

  function whenClipEnds(maxMs, fn) {
    var a = clips.current;
    var fired = false;
    var done = function () {
      if (fired) return;
      fired = true;
      fn();
    };
    if (!a || a.paused || a.ended) {
      setTimeout(done, 0);
      return;
    }
    a.addEventListener("ended", done, { once: true });
    setTimeout(done, maxMs);
  }

  function onWrong(el) {
    el.classList.add("wrong");
    sfxWrong();
    var ci = Math.min(state.wrong, CORRECTION.length - 1);
    var line = CORRECTION[ci];
    state.wrong++;
    showToast(line);
    say("corr_" + (ci + 1), line);
    setTimeout(function () {
      el.classList.remove("wrong");
    }, 520);
    if (state.wrong >= 2) {
      setTimeout(function () {
        var right = optionsEl.querySelectorAll(".opt")[state.round.answerIndex];
        if (right) right.classList.add("hint");
      }, 650);
    }
    state.locked = true;
    setTimeout(function () {
      state.locked = false;
    }, 600);
  }

  function winLevel() {
    state.stars[state.level] = (state.stars[state.level] || 0) + 1;
    saveStars();
    var line = "شاطر يا " + CONFIG.childName + "! خلصت " + LEVEL_NAMES[state.level];
    winTitle.textContent = "شاطر يا " + CONFIG.childName + "!";
    winSub.textContent =
      "خلصت " + LEVEL_NAMES[state.level] + " وخدت نجمة. عندك " + totalStars() + " نجمة";
    btnNext.style.display = state.level < 6 ? "" : "none";
    show("win");
    say("levelend_" + state.level, line);
    sfxWin();
    celebrate();
  }

  function totalStars() {
    var t = 0;
    for (var i = 1; i <= 6; i++) t += state.stars[i] || 0;
    return t;
  }

  function startLevel(n) {
    state.level = n;
    state.correct = 0;
    state.goal = CONFIG.levels[n].goal;
    state.wrong = 0;
    state.lastType = "";
    state.round = null;
    show("game");
    sizeCanvas();
    nextRound();
  }

  /* ------------------------------ الشاشات ------------------------------ */

  function starText(n) {
    if (!n) return "لسه";
    if (n <= 5) {
      var s = "";
      for (var i = 0; i < n; i++) s += "⭐";
      return s;
    }
    return "⭐ × " + n;
  }

  function renderLevels() {
    levelsList.innerHTML = "";
    [1, 2, 3, 4, 5, 6].forEach(function (n) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "level-card l" + n;
      b.innerHTML =
        '<span class="level-badge">' +
        n +
        "</span>" +
        '<span class="level-text"><span class="level-name">' +
        LEVEL_NAMES[n] +
        '</span><span class="level-hint">' +
        LEVEL_HINTS[n] +
        "</span></span>" +
        '<span class="level-stars">' +
        starText(state.stars[n] || 0) +
        "</span>";
      b.addEventListener("click", function () {
        sfxTap();
        startLevel(n);
      });
      levelsList.appendChild(b);
    });
  }

  function renderHome() {
    btnStart.textContent = CONFIG.greeting;
    starsTotal.textContent = totalStars() ? "⭐ " + totalStars() + " نجمة" : "";
  }

  function goHome() {
    stopSpeech();
    state.round = null;
    renderHome();
    show("home");
  }

  function goLevels() {
    stopSpeech();
    state.round = null;
    renderLevels();
    show("levels");
  }

  /* ------------------------------ ربط الأزرار ------------------------------ */

  // أول لمسة من المستخدم بتفتح الصوت كله (Web Audio + الكلام)
  document.addEventListener("touchstart", unlockAudio, { once: true, passive: true });
  document.addEventListener("mousedown", unlockAudio, { once: true });
  document.addEventListener("keydown", unlockAudio, { once: true });

  $("sound-note").addEventListener("click", function () {
    unlockAudio();
    sfxCorrect();
    say("soundtest", "الصوت شغال يا " + CONFIG.childName);
    if (audio.attempted && !speech.voice) {
      var ua = navigator.userAgent || "";
      var android = /Android/i.test(ua);
      showToast(
        android
          ? "أندرويد: الإعدادات ← اللغة والإدخال ← تحويل النص لكلام ← Speech Services by Google ← تثبيت بيانات الصوت ← عربي"
          : "آيفون: الإعدادات ← إمكانية الوصول ← المحتوى المنطوق ← الأصوات ← عربي"
      );
    }
  });

  btnStart.addEventListener("click", function () {
    unlockAudio();
    sfxTap();
    say("greet", CONFIG.greeting);
    renderLevels();
    show("levels");
  });

  $("photo-btn").addEventListener("click", function () {
    unlockAudio();
    sfxTap();
    say("greet", CONFIG.greeting);
    renderLevels();
    show("levels");
  });

  $("btn-home-1").addEventListener("click", goHome);
  $("btn-home-2").addEventListener("click", goLevels);

  $("btn-repeat").addEventListener("click", function () {
    sfxTap();
    replayQuestion();
  });

  $("btn-again").addEventListener("click", function () {
    sfxTap();
    startLevel(state.level);
  });

  btnNext.addEventListener("click", function () {
    sfxTap();
    startLevel(Math.min(6, state.level + 1));
  });

  var photo = $("kid-photo");
  photo.addEventListener("error", function () {
    photo.classList.add("missing");
  });

  window.addEventListener("resize", function () {
    sizeCanvas();
    redrawLines();
  });
  window.addEventListener("orientationchange", function () {
    setTimeout(sizeCanvas, 250);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopSpeech();
  });

  /* ------------------------------ وضع التشخيص ------------------------------ */

  function renderDebug() {
    if (!debugEl) return;
    var last = speech.log.slice(-6);
    debugEl.innerHTML =
      "<b>debug</b><br>" +
      last
        .map(function (e) {
          return (e.event || "?") + ": " + (e.text || e.reason || "");
        })
        .join("<br>");
  }

  function setupDebug() {
    if (!/[?&]debug=1/.test(location.search)) return;
    debugEl = document.createElement("div");
    debugEl.style.cssText =
      "position:fixed;left:0;bottom:0;z-index:99;max-width:60vw;max-height:40vh;overflow:auto;" +
      "background:rgba(0,0,0,.75);color:#0f0;font:11px/1.5 monospace;padding:6px;direction:ltr;text-align:left;border-radius:6px";
    document.body.appendChild(debugEl);
    renderDebug();
  }

  /* ------------------------------ التشغيل ------------------------------ */

  sizeCanvas();
  probeClips();
  renderHome();
  renderLevels();
  show("home");
  setupDebug();

  // أدوات للاختبار والمراجعة
  window.__game = {
    state: state,
    log: speech.log,
    speak: speak,
    say: say,
    replayQuestion: replayQuestion,
    probeClips: probeClips,
    startLevel: startLevel,
    nextRound: nextRound,
    goHome: goHome,
    goLevels: goLevels,
    totalStars: totalStars,
    unlockAudio: unlockAudio,
    audioProbe: audioProbe,
    audioState: function () {
      return {
        state: audio.ctx ? audio.ctx.state : "none",
        unlocked: audio.unlocked,
        attempted: audio.attempted,
        session: audio.session,
      };
    },
    speechInfo: function () {
      refreshVoices();
      return {
        supported: speech.supported,
        voice: speech.voice ? speech.voice.name : null,
        voiceLang: speech.voice ? speech.voice.lang : null,
        anyVoices: speech.anyVoices,
        settled: speech.settled,
      };
    },
    hasVoice: function () {
      refreshVoices();
      return speech.voice ? speech.voice.name + " / " + speech.voice.lang : null;
    },
    clipsInfo: function () {
      return {
        ready: clips.ready,
        available: clips.available,
        manifestKeys: audioManifest() ? Object.keys(audioManifest()).length : 0,
        log: clips.log.slice(-40),
        seq: clips.n,
        played: clips.played,
        current: clips.current ? clips.current.getAttribute("src") : null,
      };
    },
    forceType: function (level, type) {
      state.match = null;
      var q = GENERATORS[type](level);
      state.round = q;
      state.lastType = type;
      q.options = shuffle(q.options);
      q.answerIndex = indexOfId(q.options, q.answerId);
      renderRound();
      if (q.storyKeys) {
        stopSpeech();
        playSequence(q.storyKeys, function () {
          say(q.key, q.speak || q.prompt);
        });
      } else {
        say(q.key, q.speak || q.prompt);
      }
      return { type: q.type, key: q.key, storyKeys: q.storyKeys || null };
    },
    allTypes: function () {
      return Object.keys(GENERATORS);
    },
    matchInfo: function () {
      var m = state.match;
      if (!m) return null;
      return {
        pairs: m.pairs.map(function (p) {
          return { id: p.id, left: p.left, right: p.right, speakKey: p.speakKey || null };
        }),
        done: Object.keys(m.done),
        selected: m.selected,
        lines: m.svg ? m.svg.childNodes.length : 0,
      };
    },
    validateQuestions: function (rounds) {
      rounds = rounds || 300;
      var fails = [];
      var total = 0;
      var byType = {};
      for (var lvl = 1; lvl <= 6; lvl++) {
        for (var i = 0; i < rounds; i++) {
          var q;
          try {
            q = GENERATORS[pick(TYPE_PLAN[lvl])](lvl);
          } catch (e) {
            fails.push({ level: lvl, error: String(e) });
            continue;
          }
          total++;
          byType[q.type] = (byType[q.type] || 0) + 1;
          if (q.match) {
            if (!q.pairs || q.pairs.length < 2) fails.push({ level: lvl, type: q.type, why: "too few pairs" });
            var lids = {};
            var rights = {};
            (q.pairs || []).forEach(function (pr) {
              if (lids[pr.id]) fails.push({ level: lvl, type: q.type, why: "duplicate pair id" });
              lids[pr.id] = 1;
              var rk = JSON.stringify(pr.right);
              if (rights[rk]) fails.push({ level: lvl, type: q.type, why: "duplicate right item" });
              rights[rk] = 1;
              if (!pr.left || !pr.right) fails.push({ level: lvl, type: q.type, why: "missing side" });
            });
            continue;
          }
          if (!q.options || !q.options.length) {
            fails.push({ level: lvl, type: q.type, why: "no options" });
            continue;
          }
          var idx = indexOfId(q.options, q.answerId);
          if (q.options[idx].id !== q.answerId) {
            fails.push({ level: lvl, type: q.type, key: q.key, why: "answer not among options", answerId: q.answerId,
              options: q.options.map(function (o) { return o.label || o.text || o.id; }) });
          }
          var seenId = {};
          var seenLabel = {};
          q.options.forEach(function (o) {
            if (seenId[o.id]) fails.push({ level: lvl, type: q.type, why: "duplicate option id", id: o.id });
            seenId[o.id] = 1;
            var lb = (o.label || "") + "|" + (o.text || "") + "|" + (o.emoji || "");
            if (seenLabel[lb]) fails.push({ level: lvl, type: q.type, why: "duplicate option", label: o.label });
            seenLabel[lb] = 1;
          });
          if (q.answerIndex !== undefined && q.options[q.answerIndex] && q.options[q.answerIndex].id !== q.answerId) {
            fails.push({ level: lvl, type: q.type, why: "answerIndex mismatch" });
          }
        }
      }
      return { total: total, failCount: fails.length, fails: fails.slice(0, 12), types: Object.keys(byType).length };
    },
    audioCoverage: function (rounds) {
      rounds = rounds || 400;
      var man = audioManifest() || {};
      var missing = {};
      var seen = {};
      var types = {};
      for (var lvl = 1; lvl <= 6; lvl++) {
        for (var i = 0; i < rounds; i++) {
          var q = makeQuestion(lvl, "");
          types[q.type] = (types[q.type] || 0) + 1;
          if (!q.key) {
            missing["<no-key:" + q.type + ">"] = true;
            continue;
          }
          if (!man[q.key]) missing[q.key] = true;
          else seen[q.key] = true;
        }
      }
      return {
        generated: rounds * 6,
        missingKeys: Object.keys(missing),
        keysSeen: Object.keys(seen).length,
        manifestKeys: Object.keys(man).length,
        unusedManifestKeys: Object.keys(man).filter(function (k) {
          return !seen[k];
        }),
        types: types,
      };
    },
    version: "1.4.0",
  };
})();
