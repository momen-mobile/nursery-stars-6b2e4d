/* ============================================================
   content.js — كل بيانات اللعبة ومحتواها.
   عدّل هنا بس لو عايز تضيف حيوانات أو كلمات أو تغيّر الاسم.
   ============================================================ */

var CONFIG = {
  // اسم الطفل — بيظهر في الكلام والمدح بس. مش في عنوان الصفحة.
  childName: "تميم",

  // الجملة اللي بتتقال على شاشة البداية
  greeting: "يلا بينا نذاكر يا تميم",

  // كل مستوى بيكمل بعد كام إجابة صح
  levels: {
    1: { goal: 8, options: 3 },
    2: { goal: 10, options: 3 },
    3: { goal: 12, options: 4 }
  }
};

var LEVEL_NAMES = { 1: "المستوى الأول", 2: "المستوى التاني", 3: "المستوى التالت" };

var LEVEL_HINTS = {
  1: "ألوان وأشكال وحيوانات وعد لحد ٣",
  2: "عكوس وربط وحروف إنجليزي وعد لحد ٥",
  3: "أصعب شوية: حروف كتير وعد لحد ١٠",
};

// المدح — بيتقال بالاسم
var PRAISE = [
  "شاطر يا " + CONFIG.childName,
  "برافو عليك يا " + CONFIG.childName,
  "عاش يا " + CONFIG.childName,
  "تحية كبيرة يا " + CONFIG.childName,
  "إنت بطل يا " + CONFIG.childName,
];

// التصحيح — بيرجع يحاول تاني على نفس السؤال
var CORRECTION = [
  "ركز يا " + CONFIG.childName + "، الإجابة دي مش صح",
  "استنى يا " + CONFIG.childName + "، جرب تاني",
  "قربت يا " + CONFIG.childName + "، جرب كمان مرة",
];

var COLORS = [
  { id: "red", name: "أحمر", hex: "#e23b3b" },
  { id: "blue", name: "أزرق", hex: "#2f7fd6" },
  { id: "yellow", name: "أصفر", hex: "#f7c31c" },
  { id: "green", name: "أخضر", hex: "#3aa64b" },
  { id: "orange", name: "برتقالي", hex: "#f47b20" },
  { id: "purple", name: "بنفسجي", hex: "#8a54d6" },
  { id: "pink", name: "وردي", hex: "#ef6ea8" },
  { id: "brown", name: "بني", hex: "#8b5a2b" },
  { id: "black", name: "أسود", hex: "#2b2b2b" },
  { id: "white", name: "أبيض", hex: "#fdfbf5" },
];

var SHAPES = [
  { id: "circle", name: "دايرة" },
  { id: "square", name: "مربع" },
  { id: "triangle", name: "مثلث" },
  { id: "star", name: "نجمة" },
  { id: "heart", name: "قلب" },
  { id: "rect", name: "مستطيل" },
];

// مسارات الأشكال في مربع 100×100
var SHAPE_SVG = {
  circle: '<circle cx="50" cy="50" r="44"/>',
  square: '<rect x="8" y="8" width="84" height="84" rx="6"/>',
  triangle: '<polygon points="50,6 94,92 6,92"/>',
  star: '<polygon points="50,4 62,38 98,38 69,60 80,95 50,73 20,95 31,60 2,38 38,38"/>',
  heart:
    '<path d="M50 90 C10 62 6 36 24 24 C38 15 50 26 50 36 C50 26 62 15 76 24 C94 36 90 62 50 90 Z"/>',
  rect: '<rect x="4" y="26" width="92" height="48" rx="6"/>',
};

var ANIMALS = [
  { id: "cat", name: "القطة", emoji: "🐱", sound: "مياو" },
  { id: "dog", name: "الكلب", emoji: "🐶", sound: "هَو هَو" },
  { id: "duck", name: "البطة", emoji: "🦆", sound: "بَط بَط" },
  { id: "cow", name: "البقرة", emoji: "🐮", sound: "مُو" },
  { id: "sheep", name: "الخروف", emoji: "🐑", sound: "مَاع" },
  { id: "mouse", name: "الفار", emoji: "🐭", sound: "بيص بيص" },
  { id: "lion", name: "الأسد", emoji: "🦁", sound: "أررر" },
  { id: "elephant", name: "الفيل", emoji: "🐘", sound: "بارر" },
  { id: "rooster", name: "الديك", emoji: "🐓", sound: "كوكوكو" },
  { id: "horse", name: "الحصان", emoji: "🐴", sound: "هيهيهي" },
  { id: "bird", name: "العصفورة", emoji: "🐦", sound: "زقزقة" },
  { id: "frog", name: "الضفدع", emoji: "🐸", sound: "كواك" },
  { id: "monkey", name: "القرد", emoji: "🐵", sound: "أُو أُو" },
  { id: "bee", name: "النحلة", emoji: "🐝", sound: "زززز" },
];

// حاجات للعد والتصنيف
var COUNT_ITEMS = [
  { emoji: "🍎", one: "تفاحة" },
  { emoji: "🍌", one: "موزة" },
  { emoji: "🍓", one: "فراولة" },
  { emoji: "🎈", one: "بالونة" },
  { emoji: "⭐", one: "نجمة" },
  { emoji: "🐟", one: "سمكة" },
  { emoji: "🌸", one: "وردة" },
  { emoji: "🚗", one: "عربية" },
  { emoji: "🥚", one: "بيضة" },
  { emoji: "🧸", one: "دب" },
];

// حاجات زي بعضها — للتوأم والمطابقة
var SAME_POOL = [
  { emoji: "🍎", name: "تفاحة" },
  { emoji: "🍌", name: "موزة" },
  { emoji: "🐱", name: "قطة" },
  { emoji: "🐶", name: "كلب" },
  { emoji: "🚗", name: "عربية" },
  { emoji: "🌸", name: "وردة" },
  { emoji: "⭐", name: "نجمة" },
  { emoji: "🎈", name: "بالونة" },
  { emoji: "🦆", name: "بطة" },
  { emoji: "🧸", name: "دب" },
  { emoji: "🍇", name: "عنب" },
  { emoji: "🌞", name: "شمس" },
];

// حاجات بتروح مع بعض
var RELATED = [
  { a: { emoji: "🐟", name: "السمكة" }, b: { emoji: "🌊", name: "البحر" } },
  { a: { emoji: "🪥", name: "فرشاة السنان" }, b: { emoji: "🧴", name: "المعجون" } },
  { a: { emoji: "✏️", name: "القلم" }, b: { emoji: "📒", name: "الكراسة" } },
  { a: { emoji: "🔑", name: "المفتاح" }, b: { emoji: "🚪", name: "الباب" } },
  { a: { emoji: "🌞", name: "الشمس" }, b: { emoji: "☁️", name: "السما" } },
  { a: { emoji: "🥛", name: "الكوباية" }, b: { emoji: "💧", name: "الماية" } },
  { a: { emoji: "👟", name: "الجزمة" }, b: { emoji: "🧦", name: "الشراب" } },
  { a: { emoji: "🐦", name: "العصفورة" }, b: { emoji: "🪹", name: "العش" } },
  { a: { emoji: "🐝", name: "النحلة" }, b: { emoji: "🌻", name: "الوردة" } },
  { a: { emoji: "🛏️", name: "السرير" }, b: { emoji: "🛌", name: "المخدة" } },
  { a: { emoji: "🚂", name: "القطر" }, b: { emoji: "🛤️", name: "السكة" } },
  { a: { emoji: "🍽️", name: "الطبق" }, b: { emoji: "🥄", name: "المعلقة" } },
  { a: { emoji: "🧼", name: "الصابون" }, b: { emoji: "🚿", name: "الدش" } },
  { a: { emoji: "📚", name: "الكتاب" }, b: { emoji: "🎒", name: "الشنطة" } },
];

// تصنيفات — للغريب اللي مش زي التانيين
var CATEGORIES = [
  {
    id: "fruit",
    label: "فواكه",
    items: [
      { emoji: "🍎", name: "تفاحة" },
      { emoji: "🍌", name: "موزة" },
      { emoji: "🍇", name: "عنب" },
      { emoji: "🍉", name: "بطيخ" },
      { emoji: "🍊", name: "برتقان" },
      { emoji: "🍓", name: "فراولة" },
    ],
  },
  {
    id: "animal",
    label: "حيوانات",
    items: [
      { emoji: "🐱", name: "قطة" },
      { emoji: "🐶", name: "كلب" },
      { emoji: "🐮", name: "بقرة" },
      { emoji: "🐑", name: "خروف" },
      { emoji: "🐘", name: "فيل" },
      { emoji: "🐸", name: "ضفدع" },
    ],
  },
  {
    id: "vehicle",
    label: "مواصلات",
    items: [
      { emoji: "🚗", name: "عربية" },
      { emoji: "🚌", name: "أتوبيس" },
      { emoji: "🚲", name: "عجلة" },
      { emoji: "✈️", name: "طيارة" },
      { emoji: "🚂", name: "قطر" },
      { emoji: "🚢", name: "مركب" },
    ],
  },
  {
    id: "clothes",
    label: "هدوم",
    items: [
      { emoji: "👕", name: "تيشيرت" },
      { emoji: "👖", name: "بنطلون" },
      { emoji: "🧦", name: "شراب" },
      { emoji: "👟", name: "جزمة" },
      { emoji: "🧢", name: "كاب" },
      { emoji: "🧥", name: "جاكت" },
    ],
  },
  {
    id: "school",
    label: "أدوات مدرسة",
    items: [
      { emoji: "✏️", name: "قلم" },
      { emoji: "📚", name: "كتاب" },
      { emoji: "🎒", name: "شنطة" },
      { emoji: "🖍️", name: "ألوان" },
      { emoji: "📏", name: "مسطرة" },
      { emoji: "✂️", name: "مقص" },
    ],
  },
];

// العكوس
var OPPOSITE_PAIRS = [
  { id: "big", ask: "كبير", a: { label: "كبير", w: "92%", h: "92%", color: "#f4a259" }, b: { label: "صغير", w: "34%", h: "34%", color: "#8ecae6" } },
  { id: "small", ask: "صغير", a: { label: "كبير", w: "92%", h: "92%", color: "#f4a259" }, b: { label: "صغير", w: "34%", h: "34%", color: "#8ecae6" } },
  { id: "long", ask: "طويل", a: { label: "طويل", w: "96%", h: "18%", color: "#8ec27a" }, b: { label: "قصير", w: "38%", h: "18%", color: "#e59ec4" } },
  { id: "short", ask: "قصير", a: { label: "طويل", w: "96%", h: "18%", color: "#8ec27a" }, b: { label: "قصير", w: "38%", h: "18%", color: "#e59ec4" } },
  { id: "thick", ask: "تخين", a: { label: "تخين", w: "36%", h: "88%", color: "#c9a0dc" }, b: { label: "رفيع", w: "10%", h: "88%", color: "#f4d35e" } },
  { id: "thin", ask: "رفيع", a: { label: "تخين", w: "36%", h: "88%", color: "#c9a0dc" }, b: { label: "رفيع", w: "10%", h: "88%", color: "#f4d35e" } },
];

var HOT_COLD = {
  ask: "سخن",
  a: { emoji: "🌞", label: "سخن" },
  b: { emoji: "❄️", label: "بارد" },
};

var ARABIC_LETTERS = [
  { l: "أ", n: "ألف" },
  { l: "ب", n: "باء" },
  { l: "ت", n: "تاء" },
  { l: "ث", n: "ثاء" },
  { l: "ج", n: "جيم" },
  { l: "ح", n: "حاء" },
  { l: "خ", n: "خاء" },
  { l: "د", n: "دال" },
  { l: "ذ", n: "ذال" },
  { l: "ر", n: "راء" },
  { l: "ز", n: "زاي" },
  { l: "س", n: "سين" },
  { l: "ش", n: "شين" },
  { l: "ص", n: "صاد" },
  { l: "ض", n: "ضاد" },
  { l: "ط", n: "طاء" },
  { l: "ظ", n: "ظاء" },
  { l: "ع", n: "عين" },
  { l: "غ", n: "غين" },
  { l: "ف", n: "فاء" },
  { l: "ق", n: "قاف" },
  { l: "ك", n: "كاف" },
  { l: "ل", n: "لام" },
  { l: "م", n: "ميم" },
  { l: "ن", n: "نون" },
  { l: "ه", n: "هاء" },
  { l: "و", n: "واو" },
  { l: "ي", n: "ياء" },
];

// كلمات وأول حرف فيها
var FIRST_LETTER_WORDS = [
  { w: "تفاحة", l: "ت" },
  { w: "بطة", l: "ب" },
  { w: "شمس", l: "ش" },
  { w: "قمر", l: "ق" },
  { w: "موزة", l: "م" },
  { w: "كتاب", l: "ك" },
  { w: "جمل", l: "ج" },
  { w: "سمكة", l: "س" },
  { w: "حصان", l: "ح" },
  { w: "ديك", l: "د" },
  { w: "عصفورة", l: "ع" },
  { w: "نحلة", l: "ن" },
];

var ENGLISH_LETTERS = [
  { l: "A", n: "إيه" },
  { l: "B", n: "بي" },
  { l: "C", n: "سي" },
  { l: "D", n: "دي" },
  { l: "E", n: "إي" },
  { l: "F", n: "إف" },
  { l: "G", n: "جي" },
  { l: "H", n: "إتش" },
  { l: "I", n: "آي" },
  { l: "J", n: "جيه" },
];

var NUM_WORDS = {
  1: "واحد",
  2: "اتنين",
  3: "تلاتة",
  4: "أربعة",
  5: "خمسة",
  6: "ستة",
  7: "سبعة",
  8: "تمانية",
  9: "تسعة",
  10: "عشرة",
};

// توزيع أنواع الأسئلة على المستويات (التكرار = وزن أكبر)
var TYPE_PLAN = {
  1: [
    "color", "color", "color",
    "shape", "shape", "shape",
    "animalSound", "animalSound",
    "animalName", "animalName",
    "same", "same",
    "count", "count", "count",
    "arabicLetter",
  ],
  2: [
    "color", "shape",
    "animalSound", "animalName",
    "same", "same",
    "count", "count",
    "numberName",
    "arabicLetter", "arabicLetter",
    "englishLetter",
    "opposite", "opposite",
    "related", "related",
    "oddOne",
  ],
  3: [
    "opposite", "opposite",
    "related", "related", "related",
    "oddOne", "oddOne",
    "count", "count",
    "numberName", "numberName",
    "arabicLetter", "arabicLetter",
    "englishLetter",
    "firstLetter", "firstLetter",
    "moreLess", "moreLess",
    "same",
    "shape",
  ],
};
