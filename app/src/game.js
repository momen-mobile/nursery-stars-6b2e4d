/* محرّك الأسئلة — مولّدات الأسئلة نفسها اللي في النسخة القديمة */
import {
  CONFIG, TYPE_PLAN, EASY_TYPES, COLORS, SHAPES, ANIMALS, COUNT_ITEMS, SAME_POOL, RELATED, CATEGORIES,
  OPPOSITE_PAIRS, HOT_COLD, ARABIC_LETTERS, FIRST_LETTER_WORDS, ENGLISH_LETTERS,
  NUM_WORDS, EN_COLORS, EN_NUMBERS, EN_OBJECTS, FACES, USE_OBJECTS, PERSONAL,
  SAY_IT, PREPOSITIONS, STORIES, MATCH_ASKS, MATCH_DONE, JOBS, WEATHER_ITEMS, BODY_PARTS,
} from "./content.js";
import { t as tr, isEn } from "./i18n.js";

function rnd(n) {
  return Math.floor(Math.random() * n);
}
function pick(a) {
  return a[rnd(a.length)];
}
function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    const t = b[i];
    b[i] = b[j];
    b[j] = t;
  }
  return b;
}
function sampleExcept(arr, n, exclude) {
  const pool = arr.filter((x) => exclude.indexOf(x) === -1);
  return shuffle(pool).slice(0, n);
}
function indexOfId(list, id) {
  for (let i = 0; i < list.length; i++) if (list[i].id === id) return i;
  return 0;
}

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
      return { id: "c-" + c.id, kind: "swatch", hex: c.hex, label: tr(c.name) };
    });
    return {
      type: "color",
      key: "q_color_" + t.id,
      prompt: tr("دوس على اللون {x}", { x: tr(t.name) }),
      speak: tr("دوس على اللون {x}", { x: tr(t.name) }),
      answerId: "c-" + t.id,
      options: opts,
    };
  }

  function genShape(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(SHAPES);
    var others = sampleExcept(SHAPES, n - 1, [t]);
    var opts = [t].concat(others).map(function (s) {
      return { id: "sh-" + s.id, kind: "shape", shape: s.id, label: tr(s.name) };
    });
    return {
      type: "shape",
      key: "q_shape_" + t.id,
      prompt: tr("دوس على ال{x}", { x: tr(t.name) }),
      speak: tr("دوس على ال{x}", { x: tr(t.name) }),
      answerId: "sh-" + t.id,
      options: opts,
    };
  }

  function genAnimalSound(level) {
    var n = CONFIG.levels[level].options;
    var a = pick(ANIMALS);
    var others = sampleExcept(ANIMALS, n - 1, [a]);
    var opts = [a].concat(others).map(function (x) {
      return { id: "an-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "animalSound",
      key: "q_asound_" + a.id,
      prompt: tr('مين اللي بيقول "{x}"؟', { x: tr(a.sound) }),
      speak: tr('مين اللي بيقول "{x}"؟', { x: tr(a.sound) }),
      answerId: "an-" + a.id,
      options: opts,
    };
  }

  function genAnimalName(level) {
    var n = CONFIG.levels[level].options;
    var a = pick(ANIMALS);
    var others = sampleExcept(ANIMALS, n - 1, [a]);
    var opts = [a].concat(others).map(function (x) {
      return { id: "an-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "animalName",
      key: "q_aname_" + a.id,
      prompt: tr("فين {x}؟", { x: tr(a.name) }),
      speak: tr("فين {x}؟", { x: tr(a.name) }),
      answerId: "an-" + a.id,
      options: opts,
    };
  }

  function genSame(level) {
    var n = CONFIG.levels[level].options;
    var t = pick(SAME_POOL);
    var others = sampleExcept(SAME_POOL, n - 1, [t]);
    var opts = [t].concat(others).map(function (x, i) {
      return { id: "sm-" + i, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "same",
      key: "q_same",
      prompt: tr("دوس على الحاجة اللي زي دي"),
      speak: tr("دوس على الحاجة اللي زي دي"),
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
      return { id: "od-" + i, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    opts.push({ id: "od-out", kind: "emoji", emoji: outsider.emoji, label: tr(outsider.name) });
    return {
      type: "oddOne",
      key: "q_odd",
      prompt: tr("مين اللي مش زي التانيين؟"),
      speak: tr("مين اللي مش زي التانيين؟"),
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
      return { id: "rl-" + i, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "related",
      key: "q_related_" + pad2(RELATED.indexOf(p) + 1),
      prompt: tr("إيه اللي بيروح مع {x}؟", { x: tr(p.a.name) }),
      speak: tr("إيه اللي بيروح مع {x}؟", { x: tr(p.a.name) }),
      answerId: "rl-0",
      options: opts,
      board: { kind: "items", emoji: p.a.emoji, n: 1, big: true },
    };
  }

  function genOpposite(level) {
    if (Math.random() < 0.22) {
      var askHot = Math.random() < 0.5;
      var hot = { id: "op-hot", kind: "emoji", emoji: HOT_COLD.a.emoji, label: tr(HOT_COLD.a.label) };
      var cold = { id: "op-cold", kind: "emoji", emoji: HOT_COLD.b.emoji, label: tr(HOT_COLD.b.label) };
      return {
        type: "opposite",
        key: askHot ? "q_hot" : "q_cold",
        prompt: tr("مين {x}؟", { x: tr(askHot ? "السخن" : "البارد") }),
        speak: tr("مين {x}؟", { x: tr(askHot ? "السخن" : "البارد") }),
        answerId: askHot ? "op-hot" : "op-cold",
        options: [hot, cold],
      };
    }
    var p = pick(OPPOSITE_PAIRS);
    var a = { id: "op-a", kind: "size", w: p.a.w, h: p.a.h, color: p.a.color, label: tr(p.a.label) };
    var b = { id: "op-b", kind: "size", w: p.b.w, h: p.b.h, color: p.b.color, label: tr(p.b.label) };
    return {
      type: "opposite",
      key: "q_opp_" + p.id,
      prompt: tr("مين {x}؟", { x: tr(p.ask) }),
      speak: tr("مين {x}؟", { x: tr(p.ask) }),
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
      prompt: tr("كام {x}؟", { x: tr(item.one), pl: item.enPl }),
      speak: tr("كام {x}؟", { x: tr(item.one), pl: item.enPl }),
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
      prompt: tr("دوس على رقم {x}", { x: tr(NUM_WORDS[n]) }),
      speak: tr("دوس على رقم {x}", { x: tr(NUM_WORDS[n]) }),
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
      return { id: "ar-" + i, kind: "glyph", text: x.l, label: tr(x.n) };
    });
    return {
      type: "arabicLetter",
      key: "q_arletter_" + pad2(ARABIC_LETTERS.indexOf(t) + 1),
      prompt: tr("فين حرف {x}؟", { x: tr(t.n) }),
      speak: tr("فين حرف {x}؟", { x: tr(t.n) }),
      answerId: "ar-0",
      options: opts,
    };
  }

  function genEnglishLetter(level) {
    var poolSize = level <= 2 ? 8 : level === 3 ? 14 : ENGLISH_LETTERS.length;
    var pool = ENGLISH_LETTERS.slice(0, poolSize);
    var t = pick(pool);
    var others = sampleExcept(pool, CONFIG.levels[level].options - 1, [t]);
    var opts = [t].concat(others).map(function (x, i) {
      return { id: "en-" + i, kind: "glyph", text: x.l, latin: true, label: isEn() ? x.l : x.n };
    });
    return {
      type: "englishLetter",
      key: "q_enletter_" + String(t.l).toLowerCase(),
      prompt: tr("دوس على حرف {x}", { x: t.l }),
      speak: tr("فين حرف {x}؟", { x: tr(t.n) }),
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
      return { id: "fl-" + i, kind: "glyph", text: x.l, label: tr(x.n) };
    });
    return {
      type: "firstLetter",
      key: "q_firstletter_" + pad2(FIRST_LETTER_WORDS.indexOf(w) + 1),
      prompt: tr("إيه أول حرف في كلمة {x}؟", { x: w.w }),
      speak: tr("إيه أول حرف في كلمة {x}؟", { x: w.w }),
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
      prompt: askMore ? tr("مين فيهم أكتر؟") : tr("مين فيهم أقل؟"),
      speak: askMore ? tr("مين فيهم أكتر؟") : tr("مين فيهم أقل؟"),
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
      return { id: "ec-" + c.id, kind: "swatch", hex: c.hex, label: tr(c.name) };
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
      return { id: "ea-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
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
      return { id: "eo-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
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
      return { id: "fc-" + f.id, kind: "emoji", emoji: f.emoji, label: tr(f.name) };
    });
    return {
      type: "face",
      key: "q_face_" + t.id,
      prompt: tr("مين {x}؟", { x: tr(t.name) }),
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
      { id: "yn-yes", kind: "emoji", emoji: "✅", label: tr("أيوه") },
      { id: "yn-no", kind: "emoji", emoji: "❌", label: tr("لأ") },
    ];
    return {
      type: "yesNo",
      key: "q_yn_" + pad2(SAME_POOL.indexOf(a) + 1),
      prompt: tr("ده {x}؟", { x: tr(a.name) }),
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
      return { id: "us-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "use",
      key: "q_use_" + t.id,
      prompt: tr("إيه اللي {x}؟", { x: tr(t.use) }),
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
      return { id: "ct-" + i, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "category",
      key: "q_cat_" + cat.id,
      prompt: tr("دوس على حاجة من {x}", { x: tr(cat.label) }),
      answerId: "ct-0",
      options: opts,
    };
  }

  function genPreposition(level) {
    var t = pick(PREPOSITIONS);
    var others = sampleExcept(PREPOSITIONS, CONFIG.levels[level].options - 1, [t]);
    var opts = [t].concat(others).map(function (p) {
      return { id: "pp-" + p.id, kind: "scene", pos: p.id, label: tr(p.name) };
    });
    return {
      type: "preposition",
      key: "q_prep_" + t.id,
      prompt: tr("فين الكورة اللي {x}؟", { x: tr(t.name) }),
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
      prompt: tr(st.question),
      answerId: st.answerId,
      options: st.options.map(function (o) {
        return o.label ? { ...o, label: tr(o.label) } : o;
      }),
      board: { kind: "story", lines: st.lines.map(function (l) { return tr(l); }), storyId: st.id },
    };
  }

  function genSayIt(level) {
    var it = pick(SAY_IT);
    return {
      type: "sayIt",
      key: it.key,
      prompt: tr(it.prompt),
      answerId: "say-ok",
      options: [{ id: "say-ok", kind: "sayok", label: tr("قلتها") }],
      board: { kind: "say", emoji: "🗣️" },
    };
  }

  function genPersonal(level) {
    var p = pick(PERSONAL);
    return {
      type: "personal",
      key: p.key,
      prompt: tr(p.prompt),
      answerId: p.answerId,
      options: p.options.map(function (o) {
        var c = { ...o };
        if (c.label) c.label = tr(c.label);
        if (c.text) c.text = tr(c.text);
        return c;
      }),
    };
  }

  function matchRound(type, askKey, askText, pairs) {
    return {
      type: type,
      match: true,
      key: askKey,
      prompt: tr(askText),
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
          left: { kind: "emoji", emoji: it.emoji, label: tr(it.name) },
          right: { kind: "emoji", emoji: it.emoji, label: tr(it.name) },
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
          left: { kind: "emoji", emoji: it.emoji, label: tr(it.name) },
          right: { kind: "emoji", emoji: it.emoji, label: tr(it.name), shadow: true },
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
          left: { kind: "emoji", emoji: p.a.emoji, label: tr(p.a.name) },
          right: { kind: "emoji", emoji: p.b.emoji, label: tr(p.b.name) },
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
          left: { kind: "glyph", text: w.l, label: tr(w.w) },
          right: { kind: "emoji", emoji: w.e, label: tr(w.w) },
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

  function genJobName(level) {
    var n = CONFIG.levels[level] ? CONFIG.levels[level].options : 3;
    var j = pick(JOBS);
    var others = sampleExcept(JOBS, n - 1, [j]);
    var opts = [j].concat(others).map(function (x) {
      return { id: "jb-" + x.id, kind: "emoji", emoji: x.fallbackEmoji, img: x.img, label: tr(x.name) };
    });
    return {
      type: "jobName",
      key: "q_job_" + j.id,
      prompt: tr("فين {x}؟", { x: tr(j.name) }),
      speak: tr("فين {x}؟", { x: tr(j.name) }),
      answerId: "jb-" + j.id,
      options: opts,
    };
  }

  function genJobRole(level) {
    var n = CONFIG.levels[level] ? CONFIG.levels[level].options : 3;
    var j = pick(JOBS);
    var others = sampleExcept(JOBS, n - 1, [j]);
    var opts = [j].concat(others).map(function (x) {
      return { id: "jr-" + x.id, kind: "emoji", emoji: x.fallbackEmoji, img: x.img, label: tr(x.name) };
    });
    return {
      type: "jobRole",
      key: "q_jobrole_" + j.id,
      prompt: tr("مين اللي {x}؟", { x: tr(j.role) }),
      speak: tr("مين اللي {x}؟", { x: tr(j.role) }),
      answerId: "jr-" + j.id,
      options: opts,
    };
  }

  function genWeather(level) {
    var n = Math.min(WEATHER_ITEMS.length, CONFIG.levels[level] ? CONFIG.levels[level].options : 3);
    var w = pick(WEATHER_ITEMS);
    var others = sampleExcept(WEATHER_ITEMS, n - 1, [w]);
    var opts = [w].concat(others).map(function (x) {
      return { id: "wt-" + x.id, kind: "emoji", emoji: x.emoji, img: x.img, label: tr(x.name) };
    });
    return {
      type: "weather",
      key: "q_weather_" + w.id,
      prompt: tr("فين {x}؟", { x: tr(w.name) }),
      speak: tr("فين {x}؟", { x: tr(w.name) }),
      answerId: "wt-" + w.id,
      options: opts,
    };
  }

  function genBodyPart(level) {
    var n = Math.min(BODY_PARTS.length, CONFIG.levels[level] ? CONFIG.levels[level].options : 3);
    var b = pick(BODY_PARTS);
    var others = sampleExcept(BODY_PARTS, n - 1, [b]);
    var opts = [b].concat(others).map(function (x) {
      return { id: "bp-" + x.id, kind: "emoji", emoji: x.emoji, label: tr(x.name) };
    });
    return {
      type: "bodyPart",
      key: "q_body_" + b.id,
      prompt: tr("إيه اللي {x}؟", { x: tr(b.use) }),
      speak: tr("إيه اللي {x}؟", { x: tr(b.use) }),
      answerId: "bp-" + b.id,
      options: opts,
    };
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
    jobName: genJobName,
    jobRole: genJobRole,
    weather: genWeather,
    bodyPart: genBodyPart,
  };


export const TOPIC_MODES = [
  { id: "animals", label: "الحيوانات", icon: "🦁", img: "animals/lion", color: "#58b957", types: ["animalName", "animalSound", "enAnimal"] },
  { id: "jobs", label: "الوظائف والمهن", icon: "👨", img: "jobs/doctor", color: "#2f7fd6", types: ["jobName", "jobRole"] },
  { id: "colors", label: "ألوان وأشكال", icon: "🖍️", img: "", color: "#3b9ae1", types: ["color", "shape", "enColor"] },
  { id: "numbers", label: "الأرقام والعد", icon: "⭐", img: "", color: "#9b5de5", types: ["count", "numberName", "moreLess", "matchCount"] },
  { id: "arabic", label: "الحروف العربي", icon: "📚", img: "objects/book", color: "#f08c2b", types: ["arabicLetter", "firstLetter", "matchLetter"] },
  { id: "english", label: "إنجليزي A-Z", icon: "📖", img: "", color: "#20b2aa", types: ["englishLetter", "enColor", "enAnimal", "enObject", "enNumber", "enCount"] },
  { id: "world", label: "الطقس والجسم", icon: "🌞", img: "weather/rainbow", color: "#00a896", types: ["weather", "bodyPart", "face", "use"] },
  { id: "match", label: "ألعاب التوصيل", icon: "🧩", img: "", color: "#e85d8a", types: ["matchSame", "matchShadow", "matchRelated", "matchLetter", "matchCount"] },
  { id: "thinking", label: "ذكاء وقصص", icon: "🧸", img: "objects/teddy", color: "#e6a817", types: ["same", "oddOne", "related", "opposite", "category", "preposition", "story"] },
];

export function newQuestion(level, lastType, correctSoFar = 0, topicId = null) {
  let plan = TYPE_PLAN[level] || TYPE_PLAN[1];
  if (topicId) {
    const topic = TOPIC_MODES.find((t) => t.id === topicId);
    if (topic) plan = topic.types;
  } else if (correctSoFar < 2 && EASY_TYPES && EASY_TYPES.length > 0) {
    plan = EASY_TYPES;
  }
  let type = lastType;
  let tries = 0;
  do {
    type = pick(plan);
    tries++;
  } while (type === lastType && tries < 12);
  const q = GENERATORS[type](level);
  if (!q.match) {
    q.options = shuffle(q.options);
    q.answerIndex = indexOfId(q.options, q.answerId);
  }
  return q;
}

export { GENERATORS, TYPE_PLAN, shuffle, pick, indexOfId, pad2, MATCH_ASKS, MATCH_DONE };
