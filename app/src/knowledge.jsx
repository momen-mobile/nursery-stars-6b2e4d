import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { KNOW_TOPICS, KNOW_FACES, KNOW_SITUATIONS } from "./content.js";
import { say, sfx, unlockAudio } from "./audio.js";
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

function topicState(store, topic) {
  const t = store[topic.id] || {};
  const steps = t.steps || {};
  const doneCount = topic.steps.filter((s) => steps[s.id] && steps[s.id].done).length;
  const allSteps = doneCount === topic.steps.length;
  const action = t.action || null;
  // الإتقان مش من الضغط على الشاشة لوحده: لازم الخطوات + الفعل اللي بره الشاشة
  const mastered = allSteps && !!action;
  return { steps, doneCount, allSteps, action, mastered, last: t.last || null };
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
      next[topicId].action = { at: today() };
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
        done={topicState(store, topic).action}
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
                  {st.mastered ? "اتقنه" : st.doneCount ? `خطوة ${st.doneCount} من ${t.steps.length}` : "لسه ما بدأش"}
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
  return (
    <motion.section className="screen tabpage-wrap screen-in" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="reader-top">
        <button className="icon" onClick={() => { sfx.tap(); onBack(); }} aria-label="رجوع"><NavIcon name="back" size={22} /></button>
        <h2 className="h2">{topic.name}</h2>
        <span className="icon ghost" />
      </div>
      <div className="tabpage know-page">
        <p className="hint">{topic.goal}</p>
        {topic.steps.map((s) => {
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
              <span className="n">{done ? "✓" : s.id}</span>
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
                onClick={() => { sfx.tap(); if (f.key) say(f.key, f.name); setSeen((s) => ({ ...s, [f.id]: true })); }}
              >
                <span className="know-face-pic"><Ill e={f.emoji} img={`faces/${f.id}`} eager /></span>
                <span className="know-face-name">{f.name}</span>
              </button>
            ))}
          </div>
          <button className="cta" disabled={!all} onClick={onPass}>خلصنا الخطوة</button>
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
        <div className="know-big-face"><Ill e={target.emoji} img={`faces/${target.id}`} eager /></div>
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

function ActionView({ topic, done, onBack, onDone }) {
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
        {done ? (
          <p className="know-mastered">عملناها يوم {done.at} ✓</p>
        ) : (
          <button className="cta" onClick={onDone}>{topic.action.cta}</button>
        )}
        <p className="hint">الإتقان ما بيتحسبش من ضغط الشاشة. بيتحسب من الفعل ده لما تعمله معاه.</p>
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
                {st.mastered ? "متقن" : st.doneCount ? `خطوة ${st.doneCount} من ${t.steps.length}` : "ما بدأش"}
                {st.action ? ` · الفعل ${st.action.at}` : " · الفعل لسه"}
                {st.last ? ` · آخر مرة ${st.last}` : ""}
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
