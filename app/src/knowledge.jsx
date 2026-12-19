import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { KNOW_TOPICS, KNOW_FACES, KNOW_SITUATIONS, KNOW_SENSES, KNOW_WEATHER } from "./content.js";
import { say, speak, sfx, unlockAudio, playSequence } from "./audio.js";
import Ill from "./Ill.jsx";
import { NavIcon } from "./NavIcons.jsx";
import { t as tr, tOrEn, isEn } from "./i18n.js";

/* مقاطع التصنيف والمقاسات والمواضع عربي بس؛ في الإنجليزي بننطق النص بكلام الجهاز */
const sayClip = (key, arText, enText) => (isEn() ? speak(enText || arText) : say(key, arText));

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
/* الأرقام في الكلام: عربي-هندي في العربي، عادي في الإنجليزي */
const num = (n) => (isEn() ? String(n) : ar(n));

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
        <button className="icon" onClick={() => { sfx.tap(); onExit(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr("معرفة")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{tr("موضوعات منهج الحضانة. كل موضوع تلات خطوات، وآخره حاجة يعملها تميم بره الشاشة.")}</p>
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
                <span className="know-name">{tr(t.name)}</span>
                <span className="know-dots">
                  {t.steps.map((s) => (
                    <i key={s.id} className={st.steps[s.id] && st.steps[s.id].done ? "on" : ""} />
                  ))}
                </span>
                <span className="know-state">
                  {t.soon
                    ? tr("لسه بنجهزها")
                    : st.mastered
                    ? tr("اتقنه")
                    : st.doneCount
                    ? tr("خطوة {a} من {b}", { a: num(st.doneCount), b: num(t.steps.length) })
                    : tr("لسه ما بدأش")}
                </span>
                {t.photosPending && <span className="know-pending">{tr(t.photosPending)}</span>}
              </motion.button>
            );
          })}
        </div>
        <div className="know-links">
          <button className="cta ghost-cta" onClick={() => { sfx.tap(); setView({ name: "plan" }); }}>{tr("خطة عشر دقايق")}</button>
          <button className="cta ghost-cta" onClick={() => { sfx.tap(); setView({ name: "report" }); }}>{tr("تقرير ولي الأمر")}</button>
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
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(topic.name)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr("الموضوع ده لسه بنجهزه. هتلاقيه هنا أول ما يخلص.")}</p>
        </div>
      </motion.section>
    );
  }
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr(topic.name)}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{tr(topic.goal)}</p>
        <button
          className={"know-action-top" + (state.actionDone ? " done" : "")}
          onClick={() => { unlockAudio(); sfx.tap(); onAction(); }}
        >
          <span className="know-action-title">{tr(topic.action.title)}</span>
          <span className="know-action-sub">{tr(topic.action.sub)}</span>
          <span className="know-action-top-cta">
            {state.days.length
              ? tr("اتعمل {a} من {b} أيام", { a: num(state.days.length), b: num(ACTION_DAYS) })
              : tr("ابدأ بالفعل ده الأول")}
          </span>
        </button>
        <p className="hint">{tr("ده الفعل الحقيقي. اعمله معاه الأول، والخطوات بعد كده لو حبيت.")}</p>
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
                <span className="t">{tr(s.title)}</span>
                <span className="s">{tr(s.sub)}</span>
              </span>
            </motion.button>
          );
        })}
        <button
          className={"know-action" + (state.action ? " done" : "")}
          disabled={!state.allSteps}
          onClick={() => { unlockAudio(); sfx.tap(); onAction(); }}
        >
          <span className="know-action-title">{tr(topic.action.title)}</span>
          <span className="know-action-sub">{tr(topic.action.sub)}</span>
          <span className="know-action-cta">{state.action ? tr("عملناها {d}", { d: state.action.at }) : tr("افتح")}</span>
        </button>
        <p className="hint">{tr("علامة الإتقان: {x}", { x: tr(topic.mastery) })}</p>
        {state.mastered && <p className="know-mastered">{tr("الموضوع ده اتقنه ✓")}</p>}
      </div>
    </motion.section>
  );
}

function StepView({ topic, step, onBack, onPass }) {
  const [seen, setSeen] = useState({});
  const [round, setRound] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [found, setFound] = useState({});
  const [wrongId, setWrongId] = useState(null);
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

  // التصنيف: المجموعة والمقاسات: كبير ولا صغير
  const sortGroups = step.groups || [];
  const sortGroup = sortGroups.length ? sortGroups[round % sortGroups.length] : null;
  useEffect(() => {
    if (step.kind === "sort" && sortGroup)
      sayClip(sortGroup.askKey, "دوس على كل " + sortGroup.label, "Touch all the " + (sortGroup.en || sortGroup.label));
    if (step.kind === "size")
      sayClip(
        round % 2 === 0 ? "know_size_big" : "know_size_small",
        round % 2 === 0 ? "دوس على اللي كبير" : "دوس على اللي صغير",
        round % 2 === 0 ? "Touch the big one" : "Touch the small one"
      );
    if (step.kind === "where" && step.askKey) sayClip(step.askKey, step.ask, "Where is the ball?");
  }, [step.id, round]);

  // ترتيب ثابت لكل جولة، عشان الكروت ما تنطش مع كل دوسة
  const sortTiles = useMemo(() => {
    if (step.kind !== "sort" || !sortGroup) return [];
    const hash = (str) => {
      let h = 7;
      for (const ch of String(str)) h = (h * 31 + ch.codePointAt(0)) % 100003;
      return h;
    };
    return [
      ...sortGroup.right.map((x) => ({ ...x, isRight: true })),
      ...sortGroup.wrong.map((x) => ({ ...x, isRight: false })),
    ].sort((a, b) => hash(a.id + round) - hash(b.id + round));
  }, [step.id, round]);

  if (step.kind === "copy") {
    const all = faces.every((f) => seen[f.id]);
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.sub)}. {tr(step.hint || "دوس على كل صورة، وتميم يسميها.")}</p>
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
                <span className="know-face-name">{tOrEn(f.name, f.en)}</span>
                {f.en ? <span className="know-face-en" dir="ltr">{f.en}</span> : null}
              </button>
            ))}
          </div>
          <button className="cta" disabled={!all} onClick={onPass}>{tr("خلصنا الخطوة")}</button>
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
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.hint || "قول له الاسم مرة، وهو يشاور على الصورة الصح. مش لازم ينطق.")}</p>
          <p className="know-point-ask">{tr("وريني: {x}", { x: tOrEn(pointTarget.name, pointTarget.en) })}</p>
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
          <p className="hint">{tr("اتسجل {a} من {b}", { a: num(correct), b: num(need) })}</p>
          <button className="cta" disabled={!enough} onClick={onPass}>{tr("خلصنا الخطوة")}</button>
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
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.hint || step.sub)}</p>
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
                {tOrEn(f.name, f.en)}
              </button>
            ))}
          </div>
          <p className="hint">{tr("اتسمى {a} من {b}", { a: num(named), b: num(Math.min(4, faces.length)) })}</p>
          <button className="cta" disabled={!enough} onClick={onPass}>{tr("خلصنا الخطوة")}</button>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "say") {
    const sit = situations[round % situations.length];
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.sub)}</p>
          <div className="know-situation">
            <span className="know-situation-text">{tr(sit.text)}</span>
          </div>
          <p className="hint">{tr((step.ask || "اسأله: إنت حاسس بإيه؟") + " وبعدين دوس على اللي قاله.")}</p>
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
                {tr(f.name)}
              </button>
            ))}
          </div>
          <p className="hint">{tr("اتسجل {a} من ٣", { a: num(correct) })}</p>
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
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{tr(step.title)}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">{tr("الخطوة دي لسه بتتجهز.")}</p>
          </div>
        </motion.section>
      );
    }
    const obj = list[round % list.length];
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.ask || "بأي حاسة تعرف ده؟")}</p>
          <div className="know-big-face"><Ill e={obj.emoji} img={obj.img} eager /></div>
          <p className="hint">{tr("الحاجة دي: {x}", { x: tr(obj.name) })}</p>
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
                {tr(s.name)}
              </button>
            ))}
          </div>
          <p className="hint">{tr("اتسجل {a} من {b}", { a: num(correct), b: num(need) })}</p>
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
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{tr(step.title)}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">{tr("الخطوة دي لسه بتتجهز.")}</p>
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
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page know-dress">
          <p className="hint">{tr(outfit.ask)}</p>
          <div className="know-big-face">
            {weather ? <Ill e={weather.emoji} img={weather.img} eager /> : null}
          </div>
          <p className="hint">{tr("الجو: {x}", { x: tr(outfit.weatherName) })}</p>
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
                <span className="know-face-name">{tr(c.name)}</span>
              </button>
            ))}
          </div>
          <p className="hint">{tr("اتسجل {a} من {b}", { a: num(correct), b: num(need) })}</p>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "sort") {
    if (!sortGroup) {
      return (
        <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="reader-top">
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{tr(step.title)}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">{tr("الخطوة دي لسه بتتجهز.")}</p>
          </div>
        </motion.section>
      );
    }
    const key = (id) => round + ":" + id;
    const got = sortGroup.right.filter((r) => found[key(r.id)]).length;
    const need = sortGroups.length;
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page know-sort">
          <p className="hint">{tr(step.hint)}</p>
          <p className="know-sort-ask">{tr("دوس على كل {x}", { x: tOrEn(sortGroup.label, sortGroup.en) })}</p>
          <div className="know-faces">
            {sortTiles.map((it) => {
              const isFound = !!found[key(it.id)];
              const isWrong = wrongId === it.id;
              return (
                <button
                  key={it.id}
                  className={"know-face" + (isFound ? " seen" : "") + (isWrong ? " wrong" : "")}
                  onClick={() => {
                    if (isFound) return;
                    if (it.isRight) {
                      sfx.tap();
                      say("praise_1");
                      const next = { ...found, [key(it.id)]: true };
                      setFound(next);
                      const doneNow = sortGroup.right.filter((r) => next[key(r.id)]).length;
                      if (doneNow === sortGroup.right.length) {
                        const n = correct + 1;
                        setCorrect(n);
                        setRound(round + 1);
                        if (n >= need) onPass();
                      }
                    } else {
                      sfx.tap();
                      setWrongId(it.id);
                      // الغلطة بتسمّي الحاجة اللي مش من النوع، وبعدها تصحيح لطيف
                      if (isEn()) speak(`${it.en || it.name} — not ${sortGroup.en || sortGroup.label}`);
                      else playSequence([it.key, "corr_3"].filter(Boolean));
                      setTimeout(() => setWrongId(null), 1800);
                    }
                  }}
                >
                  <span className="know-face-pic"><Ill e={it.emoji} img={it.img} eager /></span>
                  <span className="know-face-name">
                    {isWrong
                      ? tr("{x} — مش {y}", { x: tOrEn(it.name, it.en), y: tOrEn(sortGroup.label, sortGroup.en) })
                      : tOrEn(it.name, it.en)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="hint">
            {tr("لقى {a} من {b} · مجموعة {c} من {d}", {
              a: num(got), b: num(sortGroup.right.length), c: num(Math.min(correct + 1, need)), d: num(need),
            })}
          </p>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "size") {
    const pairs = step.pairs || [];
    if (!pairs.length) {
      return (
        <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="reader-top">
            <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
            <h2 className="h2">{tr(step.title)}</h2>
            <span className="icon ghost" />
          </div>
          <div className="tabpage know-page">
            <p className="hint">{tr("الخطوة دي لسه بتتجهز.")}</p>
          </div>
        </motion.section>
      );
    }
    const pair = pairs[round % pairs.length];
    const wantBig = round % 2 === 0;
    const bigOnLeft = round % 4 < 2;
    const need = Math.min(3, pairs.length);
    const answer = (isBig) => {
      if (isBig === wantBig) {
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
    };
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(wantBig ? "دوس على اللي كبير" : "دوس على اللي صغير")}</p>
          <div className="know-size-pair">
            {[0, 1].map((side) => {
              const isBig = (side === 0) === bigOnLeft;
              return (
                <button
                  key={side}
                  className={"know-size-btn " + (isBig ? "big" : "small")}
                  aria-label={tr(isBig ? "كبير" : "صغير")}
                  onClick={() => answer(isBig)}
                >
                  <Ill e={pair.emoji} img={pair.img} eager style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                </button>
              );
            })}
          </div>
          <p className="hint">{tr("{x} · {a} من {b}", { x: tOrEn(pair.name, pair.en), a: num(correct), b: num(need) })}</p>
        </div>
      </motion.section>
    );
  }

  if (step.kind === "where") {
    const options = step.options || [];
    const order = ["above", "under", "next"];
    const pos = order[round % order.length];
    const need = Math.min(3, order.length);
    return (
      <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="reader-top">
          <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
          <h2 className="h2">{tr(step.title)}</h2>
          <span className="icon ghost" />
        </div>
        <div className="tabpage know-page">
          <p className="hint">{tr(step.ask || "فين الكورة؟")}</p>
          <div className={"know-scene pos-" + pos}>
            <Ill e="🪑" img="objects/chair" eager className="know-scene-chair" />
            <Ill e="⚽" img="objects/ball" eager className="know-scene-ball" />
          </div>
          <div className="know-chips know-where-chips">
            {options.map((o) => (
              <button
                key={o.id}
                className="know-chip"
                onClick={() => {
                  if (o.id === pos) {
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
                {tOrEn(o.name, o.en)}
              </button>
            ))}
          </div>
          <p className="hint">{tr("اتسجل {a} من {b}", { a: num(correct), b: num(need) })}</p>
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
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr(step.title)}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{tr(step.prompt || "شوف الوش. إيه اللي حاسس؟")}</p>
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
              {tr(f.name)}
            </button>
          ))}
        </div>
        <p className="hint">{tr("اتسجل {a} من {b}", { a: num(correct), b: num(faces.length) })}</p>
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
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr(topic.action.title)}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{tr(topic.action.long)}</p>
        <ul className="know-steps-list">
          {topic.action.how.map((h, i) => (
            <li key={i}>{tr(h)}</li>
          ))}
        </ul>
        {list.length > 0 && <p className="hint">{tr("الأيام: {x}", { x: list.join(" · ") })}</p>}
        <p className="know-action-progress">{tr("اتعمل {a} من {b} أيام", { a: num(list.length), b: num(ACTION_DAYS) })}</p>
        {complete ? (
          <p className="know-mastered">{tr("بقى عادة ✓ اتعمل في {a} أيام", { a: num(list.length) })}</p>
        ) : doneToday ? (
          <button className="cta" disabled>{tr("اتسجل النهاردة")}</button>
        ) : (
          <button className="cta" onClick={onDone}>{list.length ? tr("سجّل يوم كمان") : tr(topic.action.cta)}</button>
        )}
        <p className="hint">{tr("الإتقان ما بيتحسبش من ضغط الشاشة. بيتحسب من الفعل ده لما يتعمل في تلات أيام مختلفة.")}</p>
      </div>
    </motion.section>
  );
}

function ReportView({ store, onBack }) {
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr("تقرير ولي الأمر")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        {KNOW_TOPICS.map((t) => {
          const st = topicState(store, t);
          return (
            <div className="know-report-row" key={t.id}>
              <span className="know-report-name"><span className="know-report-ico"><NavIcon name={t.iconName} size={22} /></span> {tr(t.name)}</span>
              <span className="know-report-state">
                {t.soon
                  ? tr("لسه بنجهزها")
                  : st.mastered
                  ? tr("متقن")
                  : st.doneCount
                  ? tr("خطوة {a} من {b}", { a: num(st.doneCount), b: num(t.steps.length) })
                  : tr("ما بدأش")}
                {t.soon ? "" : st.action ? tr(" · الفعل {d}", { d: st.action.at }) : tr(" · الفعل لسه")}
                {t.soon ? "" : st.last ? tr(" · آخر مرة {d}", { d: st.last }) : ""}
              </span>
              {t.photosPending && <span className="know-pending">{tr(t.photosPending)}</span>}
            </div>
          );
        })}
        <p className="hint">{tr("الحالة بتتغير لما تعملوا الخطوات والفعل، مش لما تميم يدوس على الشاشة لوحده.")}</p>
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
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label={tr("رجوع")}><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{tr("خطة عشر دقايق")}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{tr("تلات حاجات بس، بالترتيب. مراجعة، وخطوة جديدة، وفعل بره الشاشة.")}</p>
        {items.length === 0 && <p className="hint">{tr("مفيش حاجة ناقصة في الموضوعات اللي بنيناها.")}</p>}
        {items.map((it, i) => (
          <button key={i} className="know-step next" onClick={() => { sfx.tap(); onOpen(it.topic); }}>
            <span className="n">{i + 1}</span>
            <span className="know-step-text">
              <span className="t">{tr("{topic} — {item}", { topic: tr(it.topic.name), item: tr(it.kind === "action" ? it.topic.action.title : it.step.title) })}</span>
              <span className="s">{tr(it.kind === "action" ? "فعل بره الشاشة" : it.step.sub)}</span>
            </span>
          </button>
        ))}
      </div>
    </motion.section>
  );
}
