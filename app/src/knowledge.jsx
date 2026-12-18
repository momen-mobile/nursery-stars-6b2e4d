import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { KNOW_TOPICS, KNOW_FACES, KNOW_SITUATIONS, KNOW_SENSES, KNOW_WEATHER } from "./content.js";
import { say, sfx, unlockAudio, playSequence } from "./audio.js";
import Ill from "./Ill.jsx";
import { NavIcon } from "./NavIcons.jsx";

const STORE = "tamim-know-v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(STORE) || "{}") || {};
  } catch {
    return {};
  }
}
function save(obj) {
  try {
    localStorage.setItem(STORE, JSON.stringify(obj));
  } catch {
    /* private mode: state stays in memory for this session */
  }
}
const today = () => new Date().toISOString().slice(0, 10);

/* الفعل اللي بره الشاشة بيتحسب لما يتعمل في تلات أيام مختلفة، مش مرة واحدة */
export const ACTION_DAYS = 3;
const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
const ar = (n) =>
  String(n)
    .split("")
    .map((c) => (AR_DIGITS[+c] === undefined ? c : AR_DIGITS[+c]))
    .join("");

/* أيام الفعل من غير تكرار. حالة قديمة كان فيها {at} بس بتتحول ليوم واحد */
function actionDays(a) {
  if (!a) return [];
  const list = Array.isArray(a.days) ? a.days.slice() : [];
  if (a.at && list.indexOf(a.at) === -1) list.push(a.at);
  return Array.from(new Set(list)).filter(Boolean).sort();
}

function topicState(store, topic) {
  const t = store[topic.id] || {};
  const steps = t.steps || {};
  const doneCount = topic.steps.filter((s) => steps[s.id] && steps[s.id].done).length;
  const allSteps = doneCount === topic.steps.length;
  const action = t.action || null;
  const days = actionDays(action);
  const actionDone = days.length >= ACTION_DAYS;
  // الإتقان مش من الضغط على الشاشة لوحده: لازم الخطوات + الفعل اللي بره الشاشة
  // والفعل لازم يتكرر في تلات أيام مختلفة قبل ما يتحسب
  // وموضوع لسه فاضي (من غير خطوات) مايتحسبش متقن أبداً
  const mastered = topic.steps.length > 0 && allSteps && actionDone;
  return { steps, doneCount, allSteps, action, days, actionDone, mastered, last: t.last || null };
}

export function KnowledgeScreen({ onExit }) {
  const [store, setStore] = useState(load);
  const [view, setView] = useState({ name: "hub" });
  const update = (fn) => {
    const next = { ...store };
    fn(next);
    setStore(next);
    save(next);
  };
  const touch = (next, id) => {
    next[id] = { ...(next[id] || {}) };
    next[id].last = today();
  };

  const openTopic = (topic) => {
    sfx.tap();
    if (topic.soon) return;
    setView({ name: "topic", topicId: topic.id });
  };

  const passStep = (topicId, stepId) => {
    update((next) => {
      touch(next, topicId);
      next[topicId].steps = { ...(next[topicId].steps || {}) };
      next[topicId].steps[stepId] = { done: true, at: today() };
    });
  };
  const markAction = (topicId) => {
    update((next) => {
      touch(next, topicId);
      const days = actionDays(next[topicId].action);
      const d = today();
      if (days.indexOf(d) === -1) days.push(d);
      next[topicId].action = { days: days.sort(), at: days[days.length - 1] };
    });
  };

  const topic = view.topicId ? KNOW_TOPICS.find((t) => t.id === view.topicId) : null;

  if (view.name === "topic" && topic) {
    return (
      <TopicView
        topic={topic}
        state={topicState(store, topic)}
        onBack={() => setView({ name: "hub" })}
        onOpenStep={(stepId) => setView({ name: "step", topicId: topic.id, stepId })}
        onAction={() => setView({ name: "action", topicId: topic.id })}
      />
    );
  }
  if (view.name === "step" && topic) {
    const step = topic.steps.find((s) => s.id === view.stepId);
    return (
      <StepView
        topic={topic}
        step={step}
        onBack={() => setView({ name: "topic", topicId: topic.id })}
        onPass={() => {
          passStep(topic.id, step.id);
          setView({ name: "topic", topicId: topic.id });
        }}
      />
    );
  }
  if (view.name === "action" && topic) {
    return (
      <ActionView
        topic={topic}
        days={topicState(store, topic).days}
        onBack={() => setView({ name: "topic", topicId: topic.id })}
        onDone={() => {
          markAction(topic.id);
          setView({ name: "topic", topicId: topic.id });
        }}
      />
    );
  }
  if (view.name === "report") {
    return <ReportView store={store} onBack={() => setView({ name: "hub" })} />;
  }
  if (view.name === "plan") {
    return <PlanView store={store} onBack={() => setView({ name: "hub" })} onOpen={openTopic} />;
  }

  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onExit(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">معرفة</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">موضوعات منهج الحضانة. كل موضوع تلات خطوات، وآخره حاجة يعملها تميم بره الشاشة.</p>
        <div className="know-grid">
          {KNOW_TOPICS.map((t) => {
            const st = topicState(store, t);
            return (
              <motion.button
                key={t.id}
                className="know-card"
                style={{ "--know-colour": t.colour }}
                whileTap={{ scale: 0.96 }}
                disabled={!!t.soon}
                onClick={() => openTopic(t)}
              >
                <span className="know-ico"><NavIcon name={t.iconName} size={44} /></span>
                <span className="know-name">{t.name}</span>
                <span className="know-dots">
                  {t.steps.map((s) => (
                    <i key={s.id} className={st.steps[s.id] && st.steps[s.id].done ? "on" : ""} />
                  ))}
                </span>
                <span className="know-state">
                  {t.soon ? "لسه بنجهزها" : st.mastered ? "اتقنه" : st.doneCount ? `خطوة ${st.doneCount} من ${t.steps.length}` : "لسه ما بدأش"}
                </span>
                {t.photosPending && <span className="know-pending">{t.photosPending}</span>}
              </motion.button>
            );
          })}
        </div>
        <div className="know-links">
          <button className="cta ghost-cta" onClick={() => { sfx.tap(); setView({ name: "plan" }); }}>خطة عشر دقايق</button>
          <button className="cta ghost-cta" onClick={() => { sfx.tap(); setView({ name: "report" }); }}>تقرير ولي الأمر</button>
        </div>
      </div>
    </motion.section>
  );
}

function TopicView({ topic, state, onBack, onOpenStep, onAction }) {
  const nextStep = topic.steps.find((s) => !(state.steps[s.id] && state.steps[s.id].done));
  if (!topic.steps.length) {
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{topic.name}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">الموضوع ده لسه بنجهزه. هتلاقيه هنا أول ما يخلص.</p>
        </div>
      </motion.section>
    );
  }
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{topic.name}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{topic.goal}</p>
        <button
          className={"know-action-top" + (state.actionDone ? " done" : "")}
          onClick={() => { unlockAudio(); sfx.tap(); onAction(); }}
        >
          <span className="know-action-title">{topic.action.title}</span>
          <span className="know-action-sub">{topic.action.sub}</span>
          <span className="know-action-top-cta">
            {state.days.length
              ? `اتعمل ${ar(state.days.length)} من ${ar(ACTION_DAYS)} أيام`
              : "ابدأ بالفعل ده الأول"}
          </span>
        </button>
        <p className="hint">ده الفعل الحقيقي. اعمله معاه الأول، والخطوات بعد كده لو حبيت.</p>
        {topic.steps.map((s, i) => {
          const done = state.steps[s.id] && state.steps[s.id].done;
          const isNext = nextStep && nextStep.id === s.id;
          return (
            <motion.button
              key={s.id}
              className={"know-step" + (done ? " done" : "") + (isNext ? " next" : "")}
              whileTap={{ scale: 0.98 }}
              disabled={!done && !isNext}
              onClick={() => { sfx.tap(); onOpenStep(s.id); }}
            >
              <span className="n">{done ? "✓" : i + 1}</span>
              <span className="know-step-text">
                <span className="t">{s.title}</span>
                <span className="s">{s.sub}</span>
              </span>
            </motion.button>
          );
        })}
        <button
          className={"know-action" + (state.action ? " done" : "")}
          disabled={!state.allSteps}
          onClick={() => { unlockAudio(); sfx.tap(); onAction(); }}
        >
          <span className="know-action-title">{topic.action.title}</span>
          <span className="know-action-sub">{topic.action.sub}</span>
          <span className="know-action-cta">{state.action ? `عملناها ${state.action.at}` : "افتح"}</span>
        </button>
        <p className="hint">علامة الإتقان: {topic.mastery}</p>
        {state.mastered && <p className="know-mastered">الموضوع ده اتقنه ✓</p>}
      </div>
    </motion.section>
  );
}

function StepView({ topic, step, onBack, onPass }) {
  const [seen, setSeen] = useState({});
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const faces = step.items && step.items.length ? step.items : KNOW_FACES;
  const situations = step.situations && step.situations.length ? step.situations : KNOW_SITUATIONS;
  const senses = step.items && step.items.length && step.kind === "sense" ? step.items : KNOW_SENSES;

  // السؤال بيتقال أول ما الخطوة تفتح، لأن تميم مايقدرش يقرا
  useEffect(() => {
    if (step.kind === "sense" && step.askKey) say(step.askKey, step.ask);
  }, [step.id]);

  // في خطوة اللبس كل جو ليه سؤاله، فالسؤال بيتقال كل ما الصورة تتغير
  const outfits = step.outfits || [];
  const outfit = outfits.length ? outfits[round % outfits.length] : null;
  useEffect(() => {
    if (step.kind === "dress" && outfit && outfit.askKey) say(outfit.askKey, outfit.ask);
  }, [step.id, round]);

  // الفترة التانية من الدرس الثلاثي: التطبيق بيقول الاسم، وتميم بيشاور. من غير نطق.
  const pointItems = step.items && step.items.length ? step.items : KNOW_FACES;
  const pointTarget = pointItems[round % pointItems.length];
  useEffect(() => {
    if (step.kind === "point" && pointTarget && pointTarget.key) say(pointTarget.key, pointTarget.name);
  }, [step.id, round]);

  if (step.kind === "copy") {
    const all = faces.every((f) => seen[f.id]);
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{step.sub}. {step.hint || "دوس على كل صورة، وتميم يسميها."}</p>
          <div className="know-faces">
            {faces.map((f) => (
              <button
                key={f.id}
                className={"know-face" + (seen[f.id] ? " seen" : "")}
                onClick={() => {
                  sfx.tap();
                  // الكارت اللي ليه إنجليزي بيتكلم عربي الأول وبعدين إنجليزي
                  if (f.enKey) playSequence([f.key, f.enKey]);
                  else if (f.key) say(f.key, f.name);
                  setSeen((s) => ({ ...s, [f.id]: true }));
                }}
              >
                <span className="know-face-pic">
                  <Ill e={f.emoji} img={"img" in f ? f.img : `faces/${f.id}`} eager />
                </span>
                <span className="know-face-name">{f.name}</span>
                {f.en ? <span className="know-face-en" dir="ltr">{f.en}</span> : null}
              </button>
            ))}
          </div>
          <button className="cta" disabled={!all} onClick={onPass}>خلصنا الخطوة</button>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "point") {
    // الفترة التانية: «وريني». تلات صور بالكتير، والاسم بيتقال، والطفل ما بينطقش.
    const need = Math.min(3, pointItems.length);
    const pool = pointItems.filter((f) => f.id !== pointTarget.id);
    const picks = [];
    for (let k = 0; k < 2 && pool.length; k++) {
      picks.push(pool.splice((round * 7 + k * 5 + 1) % pool.length, 1)[0]);
    }
    const base = [pointTarget, ...picks];
    const pos = base.length ? round % base.length : 0;
    const options = [...base.slice(pos), ...base.slice(0, pos)];
    const enough = correct >= need;
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{step.hint || "قول له الاسم مرة، وهو يشاور على الصورة الصح. مش لازم ينطق."}</p>
          <p className="know-point-ask">وريني: {pointTarget.name}</p>
          <div className="know-faces know-point-faces">
            {options.map((f) => (
              <button
                key={f.id}
                className="know-face"
                onClick={() => {
                  sfx.tap();
                  if (f.id === pointTarget.id) {
                    if (f.key) say(f.key, f.name);
                    setCorrect(correct + 1);
                    setRound(round + 1);
                  } else if (pointTarget.key) {
                    // مش بنقول «غلط»: بنعيد الاسم بهدوء، وده اللي بيعلمه
                    say(pointTarget.key, pointTarget.name);
                  }
                }}
              >
                <span className="know-face-pic"><Ill e={f.emoji} img={f.img} eager /></span>
              </button>
            ))}
          </div>
          <p className="hint">اتسجل {correct} من {need}</p>
          <button className="cta" disabled={!enough} onClick={onPass}>خلصنا الخطوة</button>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "name") {
    const named = faces.filter((f) => seen[f.id]).length;
    const enough = named >= Math.min(4, faces.length);
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{step.hint || step.sub}</p>
          <div className="know-chips">
            {faces.map((f) => (
              <button
                key={f.id}
                className={"know-chip" + (seen[f.id] ? " on" : "")}
                onClick={() => {
                  sfx.tap();
                  if (f.key) say(f.key, f.name);
                  setSeen((s) => ({ ...s, [f.id]: true }));
                }}
              >
                {f.name}
              </button>
            ))}
          </div>
          <p className="hint">اتسمى {named} من {Math.min(4, faces.length)}</p>
          <button className="cta" disabled={!enough} onClick={onPass}>خلصنا الخطوة</button>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "say") {
    const sit = situations[round % situations.length];
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{step.sub}</p>
          <div className="know-situation">
            <span className="know-situation-text">{sit.text}</span>
          </div>
          <p className="hint">{step.ask || "اسأله: إنت حاسس بإيه؟"} وبعدين دوس على اللي قاله.</p>
          <div className="know-chips">
            {faces.map((f) => (
              <button
                key={f.id}
                className="know-chip"
                onClick={() => {
                  sfx.tap();
                  if (f.key) say(f.key, f.name);
                  const n = correct + 1;
                  setCorrect(n);
                  setRound(round + 1);
                  if (n >= 3) onPass();
                }}
              >
                {f.name}
              </button>
            ))}
          </div>
          <p className="hint">اتسجل {correct} من ٣</p>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "sense") {
    const list = step.objects && step.objects.length ? step.objects : [];
    const need = Math.min(3, list.length);
    if (!list.length) {
      return (
        <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="reader-top">
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{step.title}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">الخطوة دي لسه بتتجهز.</p>
          </div>
        </motion.section>
      );
    }
    const obj = list[round % list.length];
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{step.ask || "بأي حاسة تعرف ده؟"}</p>
          <div className="know-big-face"><Ill e={obj.emoji} img={obj.img} eager /></div>
          <p className="hint">الحاجة دي: {obj.name}</p>
          <div className="know-chips">
            {senses.map((s) => (
              <button
                key={s.id}
                className="know-chip"
                onClick={() => {
                  if (s.id === obj.sense) {
                    sfx.tap();
                    say(s.key, s.name);
                    const n = correct + 1;
                    setCorrect(n);
                    setRound(round + 1);
                    if (n >= need) onPass();
                  } else {
                    sfx.tap();
                    say("corr_2");
                  }
                }}
              >
                {s.name}
              </button>
            ))}
          </div>
          <p className="hint">اتسجل {correct} من {need}</p>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "dress") {
    const clothes = step.items || [];
    if (!outfit || !clothes.length) {
      return (
        <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="reader-top">
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{step.title}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">الخطوة دي لسه بتتجهز.</p>
          </div>
        </motion.section>
      );
    }
    const need = Math.min(2, outfits.length);
    const weather = KNOW_WEATHER.find((w) => w.id === outfit.weather);
    const options = outfit.options
      .map((id) => clothes.find((c) => c.id === id))
      .filter(Boolean);
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{step.title}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page know-dress">
          <p className="hint">{outfit.ask}</p>
          <div className="know-big-face">
            {weather ? <Ill e={weather.emoji} img={weather.img} eager /> : null}
          </div>
          <p className="hint">الجو: {outfit.weatherName}</p>
          <div className="know-faces">
            {options.map((c) => (
              <button
                key={c.id}
                className="know-face"
                onClick={() => {
                  if (c.id === outfit.right) {
                    sfx.tap();
                    say("praise_1");
                    const n = correct + 1;
                    setCorrect(n);
                    setRound(round + 1);
                    if (n >= need) onPass();
                  } else {
                    sfx.tap();
                    say("corr_2");
                  }
                }}
              >
                <span className="know-face-pic"><Ill e={c.emoji} img={c.img} eager /></span>
                <span className="know-face-name">{c.name}</span>
              </button>
            ))}
          </div>
          <p className="hint">اتسجل {correct} من {need}</p>
        </div>
      </motion.section>
    );
  }

  // read: reads another person's feeling from a photo
  const target = faces[round % faces.length];
  const options = useMemo(() => {
    const others = faces.filter((f) => f.id !== target.id).slice(0, 2);
    return [target, ...others].sort(() => Math.random() - 0.5);
  }, [round, target.id]);
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{step.title}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{step.prompt || "شوف الوش. إيه اللي حاسس؟"}</p>
        <div className="know-big-face"><Ill e={target.emoji} img={target.img || `faces/${target.id}`} eager /></div>
        <div className="know-chips">
          {options.map((f) => (
            <button
              key={f.id}
              className="know-chip"
              onClick={() => {
                if (f.id === target.id) {
                  sfx.tap();
                  say(f.key, f.name);
                  const n = correct + 1;
                  setCorrect(n);
                  setRound(round + 1);
                  if (n >= faces.length) onPass();
                } else {
                  setRound(round + 1);
                }
              }}
            >
              {f.name}
            </button>
          ))}
        </div>
        <p className="hint">اتسجل {correct} من {faces.length}</p>
      </div>
    </motion.section>
  );
}

function ActionView({ topic, days, onBack, onDone }) {
  const list = days || [];
  const doneToday = list.indexOf(today()) > -1;
  const complete = list.length >= ACTION_DAYS;
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{topic.action.title}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{topic.action.long}</p>
        <ul className="know-steps-list">
          {topic.action.how.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
        {list.length > 0 && <p className="hint">الأيام: {list.join(" · ")}</p>}
        <p className="know-action-progress">اتعمل {ar(list.length)} من {ar(ACTION_DAYS)} أيام</p>
        {complete ? (
          <p className="know-mastered">بقى عادة ✓ اتعمل في {ar(list.length)} أيام</p>
        ) : doneToday ? (
          <button className="cta" disabled>اتسجل النهاردة</button>
        ) : (
          <button className="cta" onClick={onDone}>{list.length ? "سجّل يوم كمان" : topic.action.cta}</button>
        )}
        <p className="hint">الإتقان ما بيتحسبش من ضغط الشاشة. بيتحسب من الفعل ده لما يتعمل في تلات أيام مختلفة.</p>
      </div>
    </motion.section>
  );
}

function ReportView({ store, onBack }) {
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">تقرير ولي الأمر</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        {KNOW_TOPICS.map((t) => {
          const st = topicState(store, t);
          return (
            <div className="know-report-row" key={t.id}>
              <span className="know-report-name"><span className="know-report-ico"><NavIcon name={t.iconName} size={22} /></span> {t.name}</span>
              <span className="know-report-state">
                {t.soon ? "لسه بنجهزها" : st.mastered ? "متقن" : st.doneCount ? `خطوة ${st.doneCount} من ${t.steps.length}` : "ما بدأش"}
                {t.soon ? "" : st.action ? ` · الفعل ${st.action.at}` : " · الفعل لسه"}
                {t.soon ? "" : st.last ? ` · آخر مرة ${st.last}` : ""}
              </span>
              {t.photosPending && <span className="know-pending">{t.photosPending}</span>}
            </div>
          );
        })}
        <p className="hint">الحالة بتتغير لما تعملوا الخطوات والفعل، مش لما تميم يدوس على الشاشة لوحده.</p>
      </div>
    </motion.section>
  );
}

function PlanView({ store, onBack, onOpen }) {
  const items = useMemo(() => {
    const out = [];
    for (const t of KNOW_TOPICS) {
      const st = topicState(store, t);
      const next = t.steps.find((s) => !(st.steps[s.id] && st.steps[s.id].done));
      if (next) out.push({ kind: "step", topic: t, step: next });
      if (st.allSteps && !st.action) out.push({ kind: "action", topic: t });
    }
    return out.slice(0, 3);
  }, [store]);
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">خطة عشر دقايق</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">تلات حاجات بس، بالترتيب. مراجعة، وخطوة جديدة، وفعل بره الشاشة.</p>
        {items.length === 0 && <p className="hint">مفيش حاجة ناقصة في الموضوعات اللي بنيناها.</p>}
        {items.map((it, i) => (
          <button key={i} className="know-step next" onClick={() => { sfx.tap(); onOpen(it.topic); }}>
            <span className="n">{i + 1}</span>
            <span className="know-step-text">
              <span className="t">{it.topic.name} — {it.kind === "action" ? it.topic.action.title : it.step.title}</span>
              <span className="s">{it.kind === "action" ? "فعل بره الشاشة" : it.step.sub}</span>
            </span>
          </button>
        ))}
      </div>
    </motion.section>
  );
}
