/* محتوى اللعبة — نفس محتوى النسخة القديمة بالحرف */
/* ============================================================
   content.js — كل بيانات اللعبة ومحتواها.
   عدّل هنا بس لو عايز تضيف حيوانات أو كلمات أو تغيّر الاسم.
   ============================================================ */

const CONFIG = {
  // اسم الطفل — بيظهر في الكلام والمدح بس. مش في عنوان الصفحة.
  childName: "",

  // الجملة اللي بتتقال على شاشة البداية
  greeting: "يلا بينا نذاكر يا تميم",

  // كل مستوى بيكمل بعد كام إجابة صح
  levels: {
    1: { goal: 8, options: 3 },
    2: { goal: 10, options: 3 },
    3: { goal: 12, options: 4 },
    4: { goal: 10, options: 3 },
    5: { goal: 12, options: 3 },
    6: { goal: 14, options: 4 }
  }
};

const LEVEL_NAMES = {
  1: "المستوى الأول",
  2: "المستوى التاني",
  3: "المستوى التالت",
  4: "المستوى الرابع",
  5: "المستوى الخامس",
  6: "المستوى السادس"
};

const LEVEL_HINTS = {
  1: "ألوان وأشكال وحيوانات",
  2: "عكوس وربط وحروف",
  3: "أصعب شوية وعد لحد ١٠",
  4: "إنجليزي وأحاسيس",
  5: "أسئلة الحضانة وقصة",
  6: "إنجليزي وقصص أصعب شوية",
};

/* اسم الطفل الحقيقى، ولو لسه مش معروف بنستخدم كلمة محايدة.
   ممنوع يتحط اسم طفل جاهز فى النصوص: كل اسم بيتقرا من حساب الأسرة. */
const NEUTRAL_KID = "طفلك";
export function kid() {
  const n = String(CONFIG.childName || "").trim();
  return n || NEUTRAL_KID;
}
/** بيملا {x} باسم الطفل الحقيقى. */
export function fillName(line) {
  return String(line).replace(/\{x\}/g, kid());
}

// المدح — بيتقال بالاسم (بيتملى وقت العرض)
const PRAISE = [
  "شاطر يا {x}",
  "برافو عليك يا {x}",
  "عاش يا {x}",
  "تحية كبيرة يا {x}",
  "إنت بطل يا {x}",
];

// التصحيح — بيرجع يحاول تاني على نفس السؤال
const CORRECTION = [
  "ركز يا {x}، الإجابة دي مش صح",
  "استنى يا {x}، جرب تاني",
  "قربت يا {x}، جرب كمان مرة",
];

const COLORS = [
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

const SHAPES = [
  { id: "circle", name: "دايرة" },
  { id: "square", name: "مربع" },
  { id: "triangle", name: "مثلث" },
  { id: "star", name: "نجمة" },
  { id: "heart", name: "قلب" },
  { id: "rect", name: "مستطيل" },
];

// مسارات الأشكال في مربع 100×100
const SHAPE_SVG = {
  circle: '<circle cx="50" cy="50" r="44"/>',
  square: '<rect x="8" y="8" width="84" height="84" rx="6"/>',
  triangle: '<polygon points="50,6 94,92 6,92"/>',
  star: '<polygon points="50,4 62,38 98,38 69,60 80,95 50,73 20,95 31,60 2,38 38,38"/>',
  heart:
    '<path d="M50 90 C10 62 6 36 24 24 C38 15 50 26 50 36 C50 26 62 15 76 24 C94 36 90 62 50 90 Z"/>',
  rect: '<rect x="4" y="26" width="92" height="48" rx="6"/>',
};

const ANIMALS = [
  { id: "cat", name: "القطة", emoji: "🐱", sound: "مياو" , en: "cat" },
  { id: "dog", name: "الكلب", emoji: "🐶", sound: "هَو هَو" , en: "dog" },
  { id: "duck", name: "البطة", emoji: "🦆", sound: "بَط بَط" , en: "duck" },
  { id: "cow", name: "البقرة", emoji: "🐮", sound: "مُو" , en: "cow" },
  { id: "sheep", name: "الخروف", emoji: "🐑", sound: "مَاع" , en: "sheep" },
  { id: "mouse", name: "الفار", emoji: "🐭", sound: "بيص بيص" , en: "mouse" },
  { id: "lion", name: "الأسد", emoji: "🦁", sound: "أررر" , en: "lion" },
  { id: "elephant", name: "الفيل", emoji: "🐘", sound: "بارر" , en: "elephant" },
  { id: "rooster", name: "الديك", emoji: "🐓", sound: "كوكوكو" , en: "rooster" },
  { id: "horse", name: "الحصان", emoji: "🐴", sound: "هيهيهي" , en: "horse" },
  { id: "bird", name: "العصفورة", emoji: "🐦", sound: "زقزقة" , en: "bird" },
  { id: "frog", name: "الضفدع", emoji: "🐸", sound: "كواك" , en: "frog" },
  { id: "monkey", name: "القرد", emoji: "🐵", sound: "أُو أُو" , en: "monkey" },
  { id: "bee", name: "النحلة", emoji: "🐝", sound: "زززز" , en: "bee" },
];

// حاجات للعد والتصنيف
const COUNT_ITEMS = [
  { emoji: "🍎", one: "تفاحة" , en: "apple", enPl: "apples" },
  { emoji: "🍌", one: "موزة" , en: "banana", enPl: "bananas" },
  { emoji: "🍓", one: "فراولة" , en: "strawberry", enPl: "strawberries" },
  { emoji: "🎈", one: "بالونة" , en: "balloon", enPl: "balloons" },
  { emoji: "⭐", one: "نجمة" , en: "star", enPl: "stars" },
  { emoji: "🐟", one: "سمكة" , en: "fish", enPl: "fish" },
  { emoji: "🌸", one: "وردة" , en: "flower", enPl: "flowers" },
  { emoji: "🚗", one: "عربية" , en: "car", enPl: "cars" },
  { emoji: "🥚", one: "بيضة" , en: "egg", enPl: "eggs" },
  { emoji: "🧸", one: "دب" , en: "teddy bear", enPl: "teddy bears" },
];

// حاجات زي بعضها — للتوأم والمطابقة
const SAME_POOL = [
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
const RELATED = [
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
const CATEGORIES = [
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
const OPPOSITE_PAIRS = [
  { id: "big", ask: "كبير", a: { label: "كبير", w: "92%", h: "92%", color: "#f4a259" }, b: { label: "صغير", w: "34%", h: "34%", color: "#8ecae6" } },
  { id: "small", ask: "صغير", a: { label: "كبير", w: "92%", h: "92%", color: "#f4a259" }, b: { label: "صغير", w: "34%", h: "34%", color: "#8ecae6" } },
  { id: "long", ask: "طويل", a: { label: "طويل", w: "96%", h: "18%", color: "#8ec27a" }, b: { label: "قصير", w: "38%", h: "18%", color: "#e59ec4" } },
  { id: "short", ask: "قصير", a: { label: "طويل", w: "96%", h: "18%", color: "#8ec27a" }, b: { label: "قصير", w: "38%", h: "18%", color: "#e59ec4" } },
  { id: "thick", ask: "تخين", a: { label: "تخين", w: "36%", h: "88%", color: "#c9a0dc" }, b: { label: "رفيع", w: "10%", h: "88%", color: "#f4d35e" } },
  { id: "thin", ask: "رفيع", a: { label: "تخين", w: "36%", h: "88%", color: "#c9a0dc" }, b: { label: "رفيع", w: "10%", h: "88%", color: "#f4d35e" } },
];

const HOT_COLD = {
  ask: "سخن",
  a: { emoji: "🌞", label: "سخن" },
  b: { emoji: "❄️", label: "بارد" },
};

const ARABIC_LETTERS = [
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
const FIRST_LETTER_WORDS = [
  { w: "تفاحة", l: "ت" , e: "🍎" },
  { w: "بطة", l: "ب" , e: "🦆" },
  { w: "شمس", l: "ش" , e: "🌞" },
  { w: "قمر", l: "ق" , e: "🌙" },
  { w: "موزة", l: "م" , e: "🍌" },
  { w: "كتاب", l: "ك" , e: "📚" },
  { w: "جمل", l: "ج" , e: "🐪" },
  { w: "سمكة", l: "س" , e: "🐟" },
  { w: "حصان", l: "ح" , e: "🐴" },
  { w: "ديك", l: "د" , e: "🐓" },
  { w: "عصفورة", l: "ع" , e: "🐦" },
  { w: "نحلة", l: "ن" , e: "🐝" },
];

const ENGLISH_LETTERS = [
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
  { l: "K", n: "كيه" },
  { l: "L", n: "إل" },
  { l: "M", n: "إم" },
  { l: "N", n: "إن" },
  { l: "O", n: "أو" },
  { l: "P", n: "بي" },
  { l: "Q", n: "كيو" },
  { l: "R", n: "آر" },
  { l: "S", n: "إس" },
  { l: "T", n: "تي" },
  { l: "U", n: "يو" },
  { l: "V", n: "في" },
  { l: "W", n: "دبليو" },
  { l: "X", n: "إكس" },
  { l: "Y", n: "واي" },
  { l: "Z", n: "زيد" },
];

const NUM_WORDS = {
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


/* ============================================================
   المستويات ٤ و٥ و٦: إنجليزي، أحاسيس، وأسئلة الحضانة
   ============================================================ */

// ألوان بالإنجليزي — الطفل يسمع الاسم الإنجليزي ويدوس على اللون
const EN_COLORS = [
  { id: "red", en: "red", name: "أحمر", hex: "#e23b3b" },
  { id: "blue", en: "blue", name: "أزرق", hex: "#2f7fd6" },
  { id: "yellow", en: "yellow", name: "أصفر", hex: "#f7c31c" },
  { id: "green", en: "green", name: "أخضر", hex: "#3aa64b" },
  { id: "orange", en: "orange", name: "برتقالي", hex: "#f47b20" },
  { id: "purple", en: "purple", name: "بنفسجي", hex: "#8a54d6" },
  { id: "pink", en: "pink", name: "وردي", hex: "#ef6ea8" },
  { id: "black", en: "black", name: "أسود", hex: "#2b2b2b" },
];

// أرقام بالإنجليزي
const EN_NUMBERS = [
  { n: 1, en: "one" },
  { n: 2, en: "two" },
  { n: 3, en: "three" },
  { n: 4, en: "four" },
  { n: 5, en: "five" },
  { n: 6, en: "six" },
  { n: 7, en: "seven" },
  { n: 8, en: "eight" },
  { n: 9, en: "nine" },
  { n: 10, en: "ten" },
];

// حاجات من البيت والحضانة بالإنجليزي
const EN_OBJECTS = [
  { id: "cup", en: "cup", emoji: "🥤", name: "كوباية" },
  { id: "spoon", en: "spoon", emoji: "🥄", name: "معلقة" },
  { id: "book", en: "book", emoji: "📕", name: "كتاب" },
  { id: "shoe", en: "shoe", emoji: "👟", name: "جزمة" },
  { id: "ball", en: "ball", emoji: "⚽", name: "كورة" },
  { id: "chair", en: "chair", emoji: "🪑", name: "كرسي" },
  { id: "apple", en: "apple", emoji: "🍎", name: "تفاحة" },
  { id: "car", en: "car", emoji: "🚗", name: "عربية" },
];

// وشوش وأحاسيس
const FACES = [
  { id: "happy", emoji: "😄", name: "مبسوط" },
  { id: "sad", emoji: "😢", name: "زعلان" },
  { id: "angry", emoji: "😠", name: "غضبان" },
  { id: "scared", emoji: "😨", name: "خايف" },
  { id: "sleepy", emoji: "😴", name: "نعسان" },
  { id: "hungry", emoji: "😋", name: "جعان" },
];

// إيه اللي بنعمل بيه الحاجة — أسئلة الاستخدام
const USE_OBJECTS = [
  { id: "cup", emoji: "🥤", name: "الكوباية", use: "بنشرب بيه" },
  { id: "spoon", emoji: "🥄", name: "المعلقة", use: "بناكل بيه" },
  { id: "pencil", emoji: "✏️", name: "القلم", use: "بنكتب بيه" },
  { id: "shoe", emoji: "👟", name: "الجزمة", use: "بنلبسها في رجلينا" },
  { id: "hat", emoji: "🧢", name: "الكاب", use: "بنحطه على دماغنا" },
  { id: "bag", emoji: "🎒", name: "الشنطة", use: "بنحط فيها الكتب" },
  { id: "brush", emoji: "🪥", name: "الفرشاة", use: "بنغسل بيها سناننا" },
  { id: "bed", emoji: "🛏️", name: "السرير", use: "بننام عليه" },
];

// أسئلة عن نفسه — أسئلة الحضانة الشخصية
const PERSONAL = [
  {
    key: "q_boygirl",
    prompt: "إنت ولد ولا بنت؟",
    answerId: "boy",
    options: [
      { id: "boy", kind: "emoji", emoji: "👦", label: "ولد" },
      { id: "girl", kind: "emoji", emoji: "👧", label: "بنت" },
    ],
  },
  {
    key: "q_age",
    prompt: "عندك كام سنة؟",
    answerId: "a3",
    options: [
      { id: "a2", kind: "glyph", text: "٢", label: "اتنين" },
      { id: "a3", kind: "glyph", text: "٣", label: "تلاتة" },
      { id: "a4", kind: "glyph", text: "٤", label: "أربعة" },
    ],
  },
  {
    key: "q_athome",
    prompt: "مين معاك في البيت؟",
    answerId: "fam",
    options: [
      { id: "fam", kind: "emoji", emoji: "👨‍👩‍👦", label: "بابا وماما" },
      { id: "alone", kind: "emoji", emoji: "🧍", label: "لوحدي" },
      { id: "dog", kind: "emoji", emoji: "🐕", label: "كلب" },
    ],
  },
];

// جمل بيقولها هو — زرار واحد بعد ما يسمعها
const SAY_IT = [
  { key: "q_say_name", prompt: "اسمك إيه؟ قول معايا: أنا {x}" },
  { key: "q_say_age", prompt: "عندك كام سنة؟ قول معايا: عندي تلات سنين" },
  { key: "q_say_please", prompt: "لو عايز حاجة تقول إيه؟ قول معايا: لو سمحت" },
];

// فوق وتحت وجوه وجنب
const PREPOSITIONS = [
  { id: "above", name: "فوق", en: "on top" },
  { id: "under", name: "تحت", en: "under" },
  { id: "inside", name: "جوه" },
  { id: "next", name: "جنب", en: "next to" },
];

// قصص قصيرة وسؤال عليها
const STORIES = [
  {
    id: "balloon",
    lines: ["القطة شافت بالونة حمرا", "البالونة طارت في السما", "القطة جريت ورا البالونة"],
    question: "البالونة كانت لونها إيه؟",
    answerId: "red",
    options: [
      { id: "red", kind: "swatch", hex: "#e23b3b", label: "أحمر" },
      { id: "blue", kind: "swatch", hex: "#2f7fd6", label: "أزرق" },
      { id: "yellow", kind: "swatch", hex: "#f7c31c", label: "أصفر" },
    ],
  },
  {
    id: "bird",
    lines: ["{x} كان بيلعب في الحديقة", "شاف عصفورة صغيرة على الأرض", "العصفورة طارت على الشجرة"],
    question: "العصفورة طارت فين؟",
    answerId: "tree",
    options: [
      { id: "tree", kind: "emoji", emoji: "🌳", label: "الشجرة" },
      { id: "sea", kind: "emoji", emoji: "🌊", label: "البحر" },
      { id: "house", kind: "emoji", emoji: "🏠", label: "البيت" },
    ],
  },
  {
    id: "food",
    lines: ["ماما عملت أكل سخن", "{x} أكل وشبع", "غسل إيده وبقى نضيف"],
    question: "{x} عمل إيه بعد الأكل؟",
    answerId: "wash",
    options: [
      { id: "wash", kind: "emoji", emoji: "🧼", label: "غسل إيده" },
      { id: "sleep", kind: "emoji", emoji: "🛏️", label: "نام" },
      { id: "ball", kind: "emoji", emoji: "⚽", label: "لعب كورة" },
    ],
  },
];


// ============================================================
// التوصيل — لعب مش أسئلة
// ============================================================
const MATCH_ASKS = {
  same: "وصّل كل حاجة باللي زيها",
  shadow: "وصّل كل حاجة بظلها",
  related: "وصّل كل حاجة باللي بتروح معاها",
  letter: "وصّل كل حرف بالكلمة اللي بتبدأ بيه",
  count: "وصّل كل رقم بالعدد بتاعه",
};

const MATCH_DONE = "شاطر يا {x}! خلصت التوصيل كله";

// توزيع أنواع الأسئلة على المستويات (التكرار = وزن أكبر)
const TYPE_PLAN = {
  // كل مستوى فيه كل المواضيع. الصعوبة في عدد الاختيارات وفي نوع السؤال، مش في الموضوع.
  1: [
    "color", "color", "shape", "shape",
    "animalName", "animalName",
    "count", "count",
    "arabicLetter",
    "enColor",
    "face", "face",
    "related", "opposite",
    "use",
    "matchSame", "same",
  ],
  2: [
    "color", "shape",
    "animalName", "animalSound",
    "count", "count", "numberName",
    "arabicLetter", "arabicLetter", "firstLetter",
    "enColor", "enAnimal",
    "face", "opposite", "opposite",
    "related", "use",
    "matchSame", "matchShadow",
    "same", "oddOne",
  ],
  3: [
    "color", "shape",
    "animalSound", "animalName",
    "count", "numberName", "numberName",
    "arabicLetter", "firstLetter", "firstLetter",
    "enColor", "enAnimal", "enNumber",
    "face", "opposite", "related", "related",
    "use", "personal", "category", "yesNo",
    "matchRelated", "matchLetter",
    "oddOne", "moreLess",
  ],
  4: [
    "color", "shape",
    "animalName", "count",
    "arabicLetter", "firstLetter",
    "enObject", "enObject", "enNumber",
    "face", "face", "opposite", "related",
    "use", "use", "personal", "category", "yesNo", "preposition",
    "story",
    "matchSame", "matchLetter",
  ],
  5: [
    "color", "shape",
    "animalSound", "count", "numberName",
    "arabicLetter", "firstLetter",
    "enObject", "enNumber", "enCount",
    "face", "opposite", "related",
    "use", "personal", "personal", "category", "preposition", "yesNo",
    "story", "story",
    "sayIt",
    "matchRelated", "matchLetter",
  ],
  6: [
    "color", "shape",
    "animalSound", "moreLess", "numberName",
    "firstLetter", "firstLetter",
    "enCount", "enCount", "enColor",
    "face", "opposite", "related",
    "use", "personal", "category", "preposition", "preposition",
    "yesNo", "yesNo",
    "story", "story",
    "sayIt",
    "matchCount", "matchShadow",
    "oddOne",
  ],
};

// أول سؤالين في كل مستوى أسهل حاجة عشان يبدأ واثق
const EASY_TYPES = ["color", "shape", "animalName"];

/* ============================================================
   المنيو، اليومية، والقرآن
   ============================================================ */

const MENU_MEALS = [
  {
    id: "breakfast",
    name: "الفطار",
    emoji: "🌅",
    items: [
      { id: "egg", name: "بيضة مسلوقة", emoji: "🥚" },
      { id: "omelette", name: "أومليت", emoji: "🍳" },
      { id: "pancake", name: "بان كيك", emoji: "🥞" },
      { id: "white_cheese", name: "جبنة بيضا", emoji: "🧀" },
      { id: "triangle_cheese", name: "جبنة مثلثات", emoji: "🧈" },
      { id: "toast", name: "توست", emoji: "🍞" },
      { id: "jam", name: "مربى", emoji: "🍓" },
      { id: "yoghurt", name: "زبادي", emoji: "🥛" },
      { id: "honey", name: "عسل", emoji: "🍯" },
    ],
  },
  {
    id: "lunch",
    name: "الغدا",
    emoji: "🍲",
    items: [
      { id: "rice", name: "رز", emoji: "🍚" },
      { id: "molokhia", name: "ملوخية", emoji: "🥬" },
      { id: "peas", name: "بسلة", emoji: "🫛" },
      { id: "pasta", name: "مكرونة", emoji: "🍝" },
      { id: "koshary", name: "كشري", emoji: "🍛" },
      { id: "potato", name: "بطاطس", emoji: "🍟" },
      { id: "chicken", name: "فراخ", emoji: "🍗" },
      { id: "soup", name: "شوربة", emoji: "🍜" },
    ],
  },
  {
    id: "dinner",
    name: "العشا",
    emoji: "🌙",
    items: [
      { id: "cheese_sandwich", name: "ساندوتش جبنة", emoji: "🥪" },
      { id: "milk", name: "لبن", emoji: "🥛" },
      { id: "fruit", name: "فاكهة", emoji: "🍎" },
      { id: "biscuit", name: "بسكوت", emoji: "🍪" },
      { id: "cornflakes", name: "كورن فليكس", emoji: "🥣" },
      { id: "banana", name: "موزة", emoji: "🍌" },
    ],
  },
  {
    id: "sweets",
    name: "حلو",
    emoji: "🍰",
    items: [
      { id: "cake", name: "كيك", emoji: "🍰" },
      { id: "chocolate", name: "شوكولاتة", emoji: "🍫" },
      { id: "icecream", name: "آيس كريم", emoji: "🍨" },
      { id: "mehalabeya", name: "مهلبية", emoji: "🍮" },
      { id: "rice_pudding", name: "رز بلبن", emoji: "🍚" },
    ],
  },
];

const DAILY_STORIES = [
  {
    id: "wudu",
    title: "الوضوء",
    lines: [
      { t: "بنقول بسم الله", e: "🤲" },
      { t: "بنغسل إيدينا", e: "🖐️" },
      { t: "بنتمضمض ونشم مية", e: "💧" },
      { t: "بنغسل وشنا", e: "😊" },
      { t: "بنغسل إيدينا للكوع", e: "🦾" },
      { t: "بنمسح راسنا وودانّا", e: "👂" },
      { t: "بنغسل رجلينا للكعب", e: "🦶" },
    ],
  },
  {
    id: "salah",
    title: "الصلاة",
    lines: [
      { t: "بنستقبل القبلة", e: "🕋" },
      { t: "بنقول الله أكبر", e: "🤲" },
      { t: "بنقرا الفاتحة", e: "📖" },
      { t: "بنركع ونقول سبحان ربي العظيم", e: "🙇" },
      { t: "بنسجد ونقول سبحان ربي الأعلى", e: "🕌" },
      { t: "وبعدين بنسلّم", e: "🤝" },
    ],
  },
  {
    id: "bath_in",
    title: "دخول الحمام",
    lines: [
      { t: "بنقول الدعاء قبل ما ندخل", e: "🤲" },
      { t: "بندخل برجلنا الشمال", e: "🚪" },
      { t: "بنقعد ونخلص", e: "🚽" },
    ],
  },
  {
    id: "bath_out",
    title: "الخروج من الحمام",
    lines: [
      { t: "بنخرج برجلنا اليمين", e: "🚪" },
      { t: "بنقول غفرانك", e: "🤲" },
      { t: "بنغسل إيدينا", e: "🧼" },
    ],
  },
  {
    id: "clothes_off",
    title: "بنقلع هدومنا",
    lines: [
      { t: "بنقلع الجزمة الأول", e: "👟" },
      { t: "بنقلع الشراب", e: "🧦" },
      { t: "بنقلع التيشيرت", e: "👕" },
      { t: "بنقلع البنطلون", e: "👖" },
    ],
  },
  {
    id: "clothes_away",
    title: "بنرتب هدومنا",
    lines: [
      { t: "الهدوم النضيفة في الدولاب", e: "🧺" },
      { t: "والهدوم الوسخة في سلة الغسيل", e: "🧼" },
      { t: "وبنقفل الدولاب", e: "🚪" },
    ],
  },
  {
    id: "tidy_mum",
    title: "بنلم مع ماما",
    lines: [
      { t: "بنلم اللعب مع ماما", e: "🧸" },
      { t: "كل لعبة في مكانها", e: "📦" },
      { t: "بنشكر ماما", e: "❤️" },
    ],
  },
  {
    id: "tidy_dad",
    title: "بنلم مع بابا",
    lines: [
      { t: "بنلم اللعب مع بابا", e: "🧸" },
      { t: "بنحطها في الصندوق", e: "📦" },
      { t: "بنشكر بابا", e: "❤️" },
    ],
  },
  {
    id: "study_dad",
    title: "بنذاكر مع بابا",
    lines: [
      { t: "بنجيب الكتاب", e: "📚" },
      { t: "بنقعد مع بابا", e: "🪑" },
      { t: "بنقرا ونلون", e: "🖍️" },
      { t: "بنقفل الكتاب ونحطه مكانه", e: "📕" },
    ],
  },
  {
    id: "toys_away",
    title: "بنلم اللعب",
    lines: [
      { t: "خلصنا لعب", e: "🧸" },
      { t: "بنلم اللعب كلها", e: "🧩" },
      { t: "بنحطها في الصندوق", e: "📦" },
      { t: "والصندوق في مكانه", e: "✅" },
    ],
  },
  {
    id: "brush_teeth",
    title: "بنغسل سناننا",
    lines: [
      { t: "بنجيب الفرشاة والمعجون", e: "🪥" },
      { t: "بنغسل سناننا فوق وتحت بشويش", e: "😊" },
      { t: "بنتمضمض بالمية وسناننا بتلمع", e: "💧" },
    ],
  },
  {
    id: "eat_manners",
    title: "آداب الأكل",
    lines: [
      { t: "بنغسل إيدينا قبل الأكل", e: "🧼" },
      { t: "بنقعد ونقول بسم الله", e: "🍽️" },
      { t: "بناكل بإيدنا اليمين ولما نخلص نقول الحمد لله", e: "🤲" },
    ],
  },
  {
    id: "bedtime",
    title: "وقت النوم",
    lines: [
      { t: "بنلبس البيجاما الحلوة", e: "👕" },
      { t: "بنغسل سناننا ونسمع حدوتة", e: "📖" },
      { t: "بنقول دعاء النوم وننام هاديين", e: "🌙" },
    ],
  },
  {
    id: "sharing",
    title: "بنشارك أصحابنا",
    lines: [
      { t: "لما نلعب مع أصحابنا بنشارك اللعب", e: "🧸" },
      { t: "لو عايز حاجة بقول لو سمحت", e: "🤝" },
      { t: "ولما حد يساعدني بقول شكراً", e: "❤️" },
    ],
  },
];

// الوظائف والمهن
const JOBS = [
  { id: "doctor", name: "الدكتور", role: "بيعالجنا لما نتعب", img: "jobs/doctor", emoji: "👨‍⚕️", fallbackEmoji: "👨" },
  { id: "firefighter", name: "رجل المطافي", role: "بيطفي النار وينقذ الناس", img: "jobs/firefighter", emoji: "🚒", fallbackEmoji: "🚗" },
  { id: "police", name: "ظابط الشرطة", role: "بيحمينا وينظم المرور", img: "jobs/police", emoji: "👮", fallbackEmoji: "👨" },
  { id: "teacher", name: "المدرّس", role: "بيعلمنا الحروف والأرقام", img: "jobs/teacher", emoji: "📚", fallbackEmoji: "📚" },
  { id: "chef", name: "الطبّاخ", role: "بيطبخ أكل لذيذ", img: "jobs/chef", emoji: "🍲", fallbackEmoji: "🍲" },
  { id: "pilot", name: "الطيّار", role: "بيسوق الطيارة في السما", img: "jobs/pilot", emoji: "✈️", fallbackEmoji: "✈️" },
  { id: "engineer", name: "المهندس", role: "بيبني البيوت والكباري", img: "jobs/engineer", emoji: "🏠", fallbackEmoji: "🏠" },
  { id: "farmer", name: "الفلاح", role: "بيزرع الفواكه والخضار", img: "jobs/farmer", emoji: "🌳", fallbackEmoji: "🌳" },
  { id: "baker", name: "الخبّاز", role: "بيعمل العيش السخن", img: "jobs/baker", emoji: "🍞", fallbackEmoji: "🍞" },
  { id: "astronaut", name: "رائد الفضاء", role: "بيطلع القمر والنجوم", img: "jobs/astronaut", emoji: "⭐", fallbackEmoji: "⭐" },
];

// الطقس والفصول
const WEATHER_ITEMS = [
  { id: "sunny", name: "الشمس", desc: "الجو مشمس ودافي", img: "weather/sunny", emoji: "🌞" },
  { id: "rainy", name: "المطر", desc: "الدنيا بتمطر مية", img: "weather/rainy", emoji: "💧" },
  { id: "snowy", name: "التلج", desc: "الجو برد وفيه تلج", img: "weather/snowy", emoji: "❄️" },
  { id: "rainbow", name: "قوس قزح", desc: "ألوان حلوة في السما بعد المطر", img: "weather/rainbow", emoji: "☁️" },
];

// أجزاء الجسم
const BODY_PARTS = [
  { id: "hand", name: "الإيد", use: "بنمسك بيها الحاجات", emoji: "🖐️" },
  { id: "ear", name: "الودن", use: "بنسمع بيها الأصوات", emoji: "👂" },
  { id: "foot", name: "الرجل", use: "بنمشي ونجري بيها", emoji: "🦶" },
  { id: "face", name: "الوش", use: "بنضحك بيه لماما وبابا", emoji: "😊" },
];

// جدول يوم تميم التفاعلي
const DAILY_CHECKLIST = [
  { id: "wake", title: "صحينا وغسلنا وشنا", emoji: "🌞" },
  { id: "teeth", title: "غسلنا سناننا بالفرشاة", emoji: "🪥" },
  { id: "breakfast", title: "فطرنا أكل صحي", emoji: "🥚" },
  { id: "toys", title: "لمّينا اللعب في الصندوق", emoji: "🧸" },
  { id: "study", title: "ذاكرنا مع بابا وماما", emoji: "📚" },
  { id: "quran", title: "سمعنا قرآن أو صلّينا", emoji: "🕌" },
  { id: "help", title: "ساعدنا ماما في البيت", emoji: "❤️" },
  { id: "sleep", title: "لبسنا البيجاما وقلنا الدعاء", emoji: "🌙" },
];

const DUAS = [
  { id: "before_food", title: "قبل الأكل", text: "بسم الله", e: "🍽️" },
  { id: "after_food", title: "بعد الأكل", text: "الحمد لله", e: "🤲" },
  { id: "bath_in", title: "دخول الحمام", text: "اللهم إني أعوذ بك من الخبث والخبائث", e: "🚪" },
  { id: "bath_out", title: "الخروج من الحمام", text: "غفرانك", e: "🚿" },
  { id: "sleep", title: "قبل النوم", text: "باسمك اللهم أموت وأحيا", e: "🌙" },
  { id: "wake", title: "الاستيقاظ", text: "الحمد لله الذي أحيانا بعد ما أماتنا وإليه النشور", e: "🌞" },
  { id: "home_in", title: "دخول البيت", text: "بسم الله ولجنا وبسم الله خرجنا وعلى الله ربنا توكلنا", e: "🏠" },
  { id: "home_out", title: "الخروج من البيت", text: "بسم الله توكلت على الله ولا حول ولا قوة إلا بالله", e: "🚪" },
];

// التلاوة من قناة داوود للأطفال — كل سورة ليها لينك يوتيوب في QURAN_SURAHS

// ===== قسم معرفة: موضوعات منهج الحضانة =====
// كل وش ليه صورته الخاصة، عشان نقدر نحط صورة تميم نفسه مكان أي وش بعدين.
export const KNOW_FACES = [
  { id: "happy", name: "فرحان", emoji: "😄", key: "feel_happy", img: "faces/happy" },
  { id: "sad", name: "زعلان", emoji: "😢", key: "feel_sad", img: "faces/sad" },
  { id: "angry", name: "غضبان", emoji: "😠", key: "feel_angry", img: "faces/angry" },
  { id: "scared", name: "خايف", emoji: "😨", key: "feel_scared", img: "faces/scared" },
  { id: "sleepy", name: "نعسان", emoji: "😴", key: "feel_sleepy", img: "faces/sleepy" },
];

export const KNOW_SITUATIONS = [
  { id: "s1", text: "اللعبة اللي بيحبها وقعت واتكسرت" },
  { id: "s2", text: "ماما سابت إيده في الشارع" },
  { id: "s3", text: "بابا رجع البيت بالليل" },
  { id: "s4", text: "صحى بدري ومش لاقي حد جنبه" },
  { id: "s5", text: "أخوه خد اللعبة من إيده" },
  { id: "s6", text: "خلص أكل وهو جعان" },
];

// عيلة تميم: كل فرد ليه صورته الخاصة في assets/img/family/<id>.jpg.
// الصور نفسها بتتحط بعد ما ولي الأمر يقرر، والخطوة بتشتغل بأيقونة لحد ما تتحط.
export const KNOW_FAMILY = [
  { id: "baba", name: "بابا", emoji: "👨", key: null, img: "family/baba" },
  { id: "mama", name: "ماما", emoji: "👩", key: null, img: "family/mama" },
  { id: "geddo", name: "جدو", emoji: "👴", key: null, img: "family/geddo" },
  { id: "teta", name: "تيتا", emoji: "👵", key: null, img: "family/teta" },
];

// أدوات البيت من صور موجودة أصلًا في التطبيق ومصادرها متسجلة في IMAGE-CREDITS.md
export const KNOW_HOME = [
  { id: "chair", name: "كرسي", emoji: "🪑", key: null, img: "objects/chair" },
  { id: "bed", name: "سرير", emoji: "🛏️", key: null, img: "objects/bed" },
  { id: "glass", name: "كوباية", emoji: "🥛", key: null, img: "objects/glass" },
  { id: "spoon", name: "معلقة", emoji: "🥄", key: null, img: "objects/spoon" },
  { id: "soap", name: "صابونة", emoji: "🧼", key: null, img: "objects/soap" },
];

// الحواس الخمس: كل حاسة ليها صورتها في assets/img/senses/<id>.jpg
// وكل حاسة ليها مقطع صوتي بيقول اسمها وبيعمل بيها إيه.
export const KNOW_SENSES = [
  { id: "eye", name: "العين", verb: "بنشوف بيها", emoji: "👁️", key: "know_senses_eye", img: "senses/eye" },
  { id: "ear", name: "الودن", verb: "بنسمع بيها", emoji: "👂", key: "know_senses_ear", img: "senses/ear" },
  { id: "nose", name: "المناخير", verb: "بنشم بيها", emoji: "👃", key: "know_senses_nose", img: "senses/nose" },
  { id: "tongue", name: "اللسان", verb: "بندوق بيه", emoji: "👅", key: "know_senses_tongue", img: "senses/tongue" },
  { id: "hand", name: "الإيد", verb: "بنلمس بيها", emoji: "🖐️", key: "know_senses_hand", img: "senses/hand" },
];

// حاجات بنعرفها بحاسة واحدة بس، عشان خطوة «بأي حاسة؟».
// اللمس مش هنا بنفس الطريقة: مفيش صورة تثبت إن الحاجة ناعمة، فاللمس بيتعلم في الفعل اللي بره الشاشة.
export const KNOW_SENSE_OBJECTS = [
  { id: "flower", name: "وردة", img: "objects/flower", emoji: "🌸", sense: "nose" },
  { id: "bird", name: "عصفورة", img: "animals/bird", emoji: "🐦", sense: "ear" },
  { id: "rainbow", name: "قوس قزح", img: "weather/rainbow", emoji: "🌈", sense: "eye" },
  { id: "honey", name: "عسل", img: "food/honey", emoji: "🍯", sense: "tongue" },
];

// الفصول الأربعة بعلاماتها، مش صور رمزية للفصل: صيف = شمس وبحر، شتا = تلج وبرد،
// ربيع = زهر، خريف = ورق أصفر على الأرض. الصور في assets/img/seasons/<id>.jpg
export const KNOW_SEASONS = [
  { id: "summer", name: "صيف", desc: "شمس وحرارة والبحر", img: "seasons/summer", emoji: "☀️", key: "know_season_summer" },
  { id: "winter", name: "شتا", desc: "مطر وبرد وهدوم تقيلة", img: "seasons/winter", emoji: "❄️", key: "know_season_winter" },
  { id: "spring", name: "ربيع", desc: "ورد وأخضر وزهر", img: "seasons/spring", emoji: "🌸", key: "know_season_spring" },
  { id: "autumn", name: "خريف", desc: "ورق بيقع وشجر من غير ورق", img: "seasons/autumn", emoji: "🍂", key: "know_season_autumn" },
];

// الطقس: الصور دي موجودة أصلًا في التطبيق وفي IMAGE-CREDITS.md
// وكل حالة ليها مقطع بيقول اسمها والجو عامل إيه.
export const KNOW_WEATHER = [
  { id: "sunny", name: "الشمس", desc: "الجو مشمس ودافي", img: "weather/sunny", emoji: "🌞", key: "know_weather_sunny" },
  { id: "rainy", name: "المطر", desc: "الدنيا بتمطر", img: "weather/rainy", emoji: "💧", key: "know_weather_rainy" },
  { id: "snowy", name: "التلج", desc: "الجو برد أوي", img: "weather/snowy", emoji: "❄️", key: "know_weather_snowy" },
  { id: "rainbow", name: "قوس قزح", desc: "ألوان في السما بعد المطر", img: "weather/rainbow", emoji: "🌈", key: "know_weather_rainbow" },
];

// الهدوم اللي في التطبيق أصلًا، وكلها صور حقيقية.
export const KNOW_CLOTHES = [
  { id: "jacket", name: "جاكيت", img: "objects/jacket", emoji: "🧥" },
  { id: "tshirt", name: "تيشيرت", img: "objects/tshirt", emoji: "👕" },
  { id: "cap", name: "كاب", img: "objects/cap", emoji: "🧢" },
];

// الجو واللبس اللي يناسبه: التلج → جاكيت، الشمس → تيشيرت، والكاب مش على الجو في الحالتين
export const KNOW_OUTFITS = [
  { id: "cold", weather: "snowy", weatherName: "التلج", askKey: "know_weather_cold", ask: "الجو برد، نلبس إيه؟", right: "jacket", options: ["jacket", "tshirt", "cap"] },
  { id: "hot", weather: "sunny", weatherName: "الشمس", askKey: "know_weather_hot", ask: "الجو حر، نلبس إيه؟", right: "tshirt", options: ["tshirt", "jacket", "cap"] },
];

// تميم نفسه: الاسم والسن وبابا وماما والسكن.
// كل كارت ليه جملة عربي وجملة إنجليزي، ولكل جملة مفتاحها ومقطعها الخاص.
// مفيش صور لتميم في التطبيق، فالكروت بتشتغل بأيقونات لحد ما تتحط صورة.
export const KNOW_ME = [
  { id: "name", name: "تميم مؤمن اللبان", en: "Tamim Momen Ellaban", emoji: "👦", img: null, key: "know_me_name", enKey: "know_me_name_en" },
  { id: "age", name: "٣ سنين", en: "three", emoji: "3️⃣", img: null, key: "know_me_age", enKey: "know_me_age_en" },
  { id: "baba", name: "بابا مؤمن", en: "Momen", emoji: "👨", img: null, key: "know_me_baba", enKey: "know_me_baba_en" },
  { id: "mama", name: "ماما نغم", en: "Nagham", emoji: "👩", img: null, key: "know_me_mama", enKey: "know_me_mama_en" },
  { id: "home", name: "ساكن في سيدي بشر", en: "Sidi Bishr", emoji: "🏠", img: null, key: "know_me_home", enKey: "know_me_home_en" },
];

// الكروت اللي بتتكلم لوحدها في خطوة معينة
const ME_ONLY = (...ids) => KNOW_ME.filter((m) => ids.indexOf(m.id) >= 0);

// التصنيف: كل مجموعة فيها تلاتة من نفس النوع وتلاتة مش من النوع.
// الحاجات الغلط مختارة من اللي ليه مقطع اسم موجود أصلاً، عشان الغلطة تقول اسم الحاجة
// اللي مش من النوع، مش مجرد صوت خطأ.
export const KNOW_SORT_GROUPS = [
  {
    id: "animals", label: "الحيوانات", en: "animals", askKey: "know_sort_animals",
    right: [
      { id: "cat", name: "قطة", en: "cat", img: "animals/cat", emoji: "🐱" },
      { id: "dog", name: "كلب", en: "dog", img: "animals/dog", emoji: "🐶" },
      { id: "bird", name: "عصفورة", en: "bird", img: "animals/bird", emoji: "🐦" },
    ],
    wrong: [
      { id: "apple", name: "تفاحة", en: "apple", img: "objects/apple", emoji: "🍎", key: "name_w01" },
      { id: "banana", name: "موزة", en: "banana", img: "objects/banana", emoji: "🍌", key: "name_w05" },
      { id: "book", name: "كتاب", en: "book", img: "objects/book", emoji: "📕", key: "name_w06" },
    ],
  },
  {
    id: "food", label: "الأكل", en: "food", askKey: "know_sort_food",
    right: [
      { id: "apple", name: "تفاحة", en: "apple", img: "objects/apple", emoji: "🍎" },
      { id: "banana", name: "موزة", en: "banana", img: "objects/banana", emoji: "🍌" },
      { id: "egg", name: "بيضة", en: "egg", img: "food/egg", emoji: "🥚" },
    ],
    wrong: [
      { id: "duck", name: "بطة", en: "duck", img: "animals/duck", emoji: "🦆", key: "name_w02" },
      { id: "sun", name: "شمس", en: "sun", img: "weather/sunny", emoji: "🌞", key: "name_w03" },
      { id: "book", name: "كتاب", en: "book", img: "objects/book", emoji: "📕", key: "name_w06" },
    ],
  },
  {
    id: "clothes", label: "الهدوم", en: "clothes", askKey: "know_sort_clothes",
    right: [
      { id: "tshirt", name: "تيشيرت", en: "t-shirt", img: "objects/tshirt", emoji: "👕" },
      { id: "pants", name: "بنطلون", en: "trousers", img: "objects/pants", emoji: "👖" },
      { id: "cap", name: "كاب", en: "cap", img: "objects/cap", emoji: "🧢" },
    ],
    wrong: [
      { id: "apple", name: "تفاحة", en: "apple", img: "objects/apple", emoji: "🍎", key: "name_w01" },
      { id: "duck", name: "بطة", en: "duck", img: "animals/duck", emoji: "🦆", key: "name_w02" },
      { id: "book", name: "كتاب", en: "book", img: "objects/book", emoji: "📕", key: "name_w06" },
    ],
  },
];

// المقاسات: نفس الصورة بالظبط، مرة كبيرة ومرة صغيرة، عشان الحجم هو الفرق الوحيد في الصورة.
export const KNOW_SIZE_PAIRS = [
  { id: "ball", name: "الكورة", en: "the ball", img: "objects/ball", emoji: "⚽" },
  { id: "cat", name: "القطة", en: "the cat", img: "animals/cat", emoji: "🐱" },
  { id: "apple", name: "التفاحة", en: "the apple", img: "objects/apple", emoji: "🍎" },
  { id: "shoe", name: "الجزمة", en: "the shoe", img: "objects/shoe", emoji: "👟" },
];

// المواضع: الكورة في الصورة نفسها، فوق الكرسي أو تحته أو جنبه.
export const KNOW_WHERE = [
  { id: "above", name: "فوق", en: "on top" },
  { id: "under", name: "تحت", en: "under" },
  { id: "next", name: "جنب", en: "next to" },
];

export const KNOW_TOPICS = [
  {
    id: "me", iconName: "me",
    name: "أنا",
    icon: "👦",
    colour: "#1f9e8a",
    goal: "يقول اسمه وسنه وبابا وماما وساكن فين",
    mastery: "يعرّف نفسه لوحده من غير ما حد يسأله",
    steps: [
      { id: 1, kind: "copy", title: "أنا", sub: "يدوس على كل كارت ويقول هو إيه", hint: "دوس على أي كارت، وتميم يقوله بالعربي وبعدين بالإنجليزي.", items: KNOW_ME },
    ],
    action: {
      title: "عرّف نفسك",
      sub: "يسلم على حد جديد ويقول اسمه وسنه وساكن فين",
      long: "لما تقابلوا حد جديد، سيبه هو يسلم ويقول اسمه لوحده. متبدأش إنت بالكلام. لو سكت، اسأله سؤال واحد صغير واستنى.",
      how: ["اسأله: إنت اسمك إيه؟", "اسأله: عندك كام سنة؟", "اسأله: ساكن فين؟", "لما يقولهم لوحده، دوس على الزر"],
      cta: "عرّف نفسه",
    },
  },
  {
    id: "feelings", iconName: "feel",
    name: "المشاعر",
    icon: "😊",
    colour: "#f08c2b",
    goal: "يسمي أربع لست مشاعر ويعرفها في وش غيره",
    mastery: "يقول «أنا زعلان» من نفسه من غير ما حد يسأله",
    steps: [
      { id: 1, kind: "copy", title: "شوف الوش", sub: "يشوف كل وش ويعمل زيه", hint: "دوس على كل وش، وتميم يعمل زيه.", items: KNOW_FACES },
      { id: 2, kind: "say", title: "قول إحساسك", sub: "موقف حصل له، يقول حاسس بإيه", ask: "اسأله: إنت حاسس بإيه؟", items: KNOW_FACES, situations: KNOW_SITUATIONS },
      { id: 3, kind: "read", title: "اقرا وش غيرك", sub: "يشوف صورة ويقول صاحبها حاسس بإيه", prompt: "شوف الوش. إيه اللي حاسس؟", items: KNOW_FACES },
    ],
    action: {
      title: "إحساس النهاردة",
      sub: "تسأله عن يومه وهو يقول إحساسه",
      long: "قبل النوم، اسأل تميم عن حاجة حصلت في يومه، واسمع هو بيسمي إحساسه إيه. متساعدوش بالكلام، استنى.",
      how: ["اسأله: إيه اللي حصل النهاردة؟", "اسأله: إنت حاسس بإيه؟", "سيب فرصة للسكوت، وبعدين دوس على الزر"],
      cta: "قال إحساسه",
    },
  },
  {
    id: "family", iconName: "family",
    name: "عائلتي وبيتي",
    icon: "👨‍👩‍👧",
    colour: "#3aa64b",
    goal: "يسمي أربعة أفراد من عيلته وأربع أدوات في البيت",
    mastery: "يسمي أربعة أفراد من غير صورة قدامه",
    photosPending: "صور العيلة لسه رسومات مؤقتة",
    steps: [
      { id: 1, kind: "copy", title: "أفراد عيلتي", hint: "دوس على كل واحد، وتميم يقول اسمه. الصور دي رسومات مؤقتة لحد ما تتحط صور العيلة.", sub: "يشوف كل فرد ويقول اسمه", items: KNOW_FAMILY },
      { id: 2, kind: "copy", title: "أدوات البيت", sub: "يشوف كل حاجة في البيت ويسميها", hint: "دوس على كل حاجة، وتميم يقول اسمها.", items: KNOW_HOME },
      { id: 3, kind: "name", title: "سمّيهم لوحدك", sub: "تسأله مين في عيلتنا وهو يسمي لوحده", hint: "اسأله: مين في عيلتنا؟ ومتساعدوش. دوس على كل اسم يقوله لوحده.", items: KNOW_FAMILY },
    ],
    action: {
      title: "على السفرة",
      sub: "تسأله مين معانا وهو يسمي كل واحد",
      long: "وإنتو قاعدين على السفرة أو قبل النوم، اسأل تميم: مين معانا؟ وخليه يسمي كل واحد بنفسه من غير ما تشاور على حد.",
      how: ["اسأله: مين معانا النهاردة؟", "استنى، ومتساعدوش بالأسماء", "لما يسمي أربعة، دوس على الزر"],
      cta: "سمّى أربعة",
    },
  },
  {
    id: "senses", iconName: "senses",
    name: "الحواس وأجزاء الجسم",
    icon: "👂",
    colour: "#8a54d6",
    goal: "يسمي الحواس الخمس ويعرف كل حاسة بتعمل إيه",
    mastery: "لو سألته بأي حاسة تعرف إن الأكل حلو، يقول التذوق",
    steps: [
      { id: 1, kind: "copy", title: "الحواس الخمسة", sub: "يشوف كل حاسة ويقول اسمها", hint: "دوس على كل حاسة، وتميم يقول اسمها وبيعمل بيها إيه.", items: KNOW_SENSES },
      { id: "point", kind: "point", title: "وريني", sub: "يسمع الاسم ويشاور على الصورة الصح من غير ما ينطق", hint: "قول الاسم مرة واحدة وهو يشاور. مش لازم ينطق. لو غلط، عيد الاسم بهدوء ومتقولوش غلط.", items: KNOW_SENSES },
      { id: 2, kind: "name", title: "سمّي الحواس", sub: "تسأله إيه الحواس اللي عندنا", hint: "اسأله: إيه الحواس اللي عندنا؟ ومتساعدوش. دوس على كل حاسة يقولها لوحده.", items: KNOW_SENSES },
      { id: 3, kind: "sense", title: "بأي حاسة؟", sub: "يشوف حاجة ويقول نعرفها بأي حاسة", askKey: "know_senses_ask", ask: "بأي حاسة تعرف ده؟", items: KNOW_SENSES, objects: KNOW_SENSE_OBJECTS },
    ],
    action: {
      title: "لعبة الحواس",
      sub: "لعبة بعين مقفولة، يشم ويلمس ويقول",
      long: "اقعد مع تميم وخليه يقفل عينه شوية. حط في إيده حاجة من غير ما يشوف (معلقة، كورة، قماش) وخليه يقول إيه هي. وبعدين خليه يشم حاجة ريحتها واضحة (ليمون، بصل، وردة) ويقول ريحتها إيه.",
      how: ["خليه يقفل عينه", "حط في إيده حاجة وخليه يقول إيه هي", "خليه يشم حاجة ويقول ريحتها", "لما يخلص، دوس على الزر"],
      cta: "لعبنا لعبة الحواس",
    },
  },
  {
    id: "seasons", iconName: "seasons",
    name: "الفصول والطقس والملابس",
    icon: "🌦️",
    colour: "#2f86cf",
    goal: "يسمي الطقس ويعرف يختار لبسه على حسب الجو",
    mastery: "يختار لبس النهاردة لوحده بعد ما يبص من الشباك",
    steps: [
      { id: 1, kind: "copy", title: "الفصول الأربعة", sub: "يشوف كل فصل ويقول اسمه", hint: "دوس على كل صورة، وتميم يقول اسم الفصل وأشهر علاماته.", items: KNOW_SEASONS },
      { id: 2, kind: "copy", title: "الطقس", sub: "يشوف كل حالة ويقول اسمها", hint: "دوس على كل صورة، وتميم يقول اسمها والجو عامل إيه.", items: KNOW_WEATHER },
      { id: "point", kind: "point", title: "وريني الطقس", sub: "يسمع اسم الجو ويشاور على صورته من غير ما ينطق", hint: "قول الاسم مرة واحدة وهو يشاور. مش لازم ينطق. لو غلط، عيد الاسم بهدوء ومتقولوش غلط.", items: KNOW_WEATHER },
      { id: 3, kind: "name", title: "سمّي الطقس", sub: "تسأله الجو عامل إيه النهاردة", hint: "اسأله: الجو عامل إيه؟ ومتساعدوش. دوس على كل حاجة يقولها لوحده.", items: KNOW_WEATHER },
      { id: 4, kind: "dress", title: "نلبس إيه؟", sub: "يشوف الجو ويختار اللبس", items: KNOW_CLOTHES, outfits: KNOW_OUTFITS },
    ],
    action: {
      title: "عند الدولاب",
      sub: "يبص من الشباك ويختار لبسه لوحده",
      long: "الصبح، خليه يبص من الشباك ويقول الجو عامل إيه، وبعدين افتح الدولاب وسيبه يختار هو اللبس. لو اختار حاجة مش على الجو، اسأله: إحنا فين رايحين؟ متقولوش غلط.",
      how: ["خليه يبص من الشباك ويقول الجو", "افتح الدولاب وسيبه يختار لوحده", "اسأله: اللبس ده ينفع في الجو ده؟", "لما يخلص، دوس على الزر"],
      cta: "اختار لبسه",
    },
  },
  {
    id: "sorting", iconName: "sorting",
    name: "التصنيف والمقاسات والمواضع",
    icon: "🧺",
    colour: "#d94677",
    goal: "يصنف الحاجات ويقارن بالحجم ويعرف المواضع",
    mastery: "يجمع ست صور في مجموعتين ويقول ليه",
    steps: [
      { id: 1, kind: "sort", title: "نصنّف", sub: "يجمع اللي زي بعضه", hint: "دوس على كل حاجة من النوع اللي بنقوله. لو دوس على حاجة تانية، هسمّيها له.", groups: KNOW_SORT_GROUPS },
      { id: 2, kind: "size", title: "كبير وصغير", sub: "يقارن بين حاجتين", hint: "نفس الحاجة مرتين، واحدة كبيرة وواحدة صغيرة. دوس على اللي نقوله.", pairs: KNOW_SIZE_PAIRS },
      { id: 3, kind: "where", title: "فين الكورة؟", sub: "يعرف فوق وتحت وجنب", hint: "بص على الصورة. الكورة فين؟", askKey: "know_where_ask", ask: "فين الكورة؟", options: KNOW_WHERE },
    ],
    action: {
      title: "صندوقين اللعب",
      sub: "يصنف لعبه لوحده ويقول ليه",
      long: "هات صندوقين أو سلة، وحط مع تميم لعبه. سيبه هو يقسمها بنفسه: مثلا العرايس في صندوق والعربيات في التاني، أو الحاجات الحمرا في ناحية والتانية في ناحية. المهم إنه هو اللي يقرر، وإنت تسأله: ليه دول مع بعض؟",
      how: ["هات صندوقين أو سلتين", "سيبه يقسم اللعب بنفسه", "اسأله: ليه دول مع بعض؟", "لما يخلص، دوس على الزر"],
      cta: "صنّف لعبه",
    },
  },
];

// تلاوة قناة داوود للأطفال من يوتيوب. yt = فيديو السورة لوحده،
// وcomp = فيديو مجمّع للسور اللي ملهاش فيديو مستقل.
const QURAN_SURAHS = [
  { n: 100, name: "سورة العاديات", yt: "tfbq6dky264" },
  { n: 101, name: "سورة القارعة", yt: "q5khY-ATcsE" },
  { n: 102, name: "سورة التكاثر", yt: "5UQmIPmTKZE" },
  { n: 103, name: "سورة العصر", yt: "3Yxkk01x2Qc" },
  { n: 105, name: "سورة الفيل", yt: "zrVLUgP9Y-s" },
  { n: 106, name: "سورة قريش", yt: "NpUIqwJuMKg" },
  { n: 107, name: "سورة الماعون", yt: "07vAsif52aM" },
  { n: 108, name: "سورة الكوثر", yt: "dZ2e0-ebRZY" },
  { n: 109, name: "سورة الكافرون", yt: "", comp: "7CLccP_tElk" },
  { n: 110, name: "سورة النصر", yt: "", comp: "7CLccP_tElk" },
  { n: 111, name: "سورة المسد", yt: "AIYD2q7p1SM" },
  { n: 112, name: "سورة الإخلاص", yt: "OquUdWeXbVc" },
  { n: 113, name: "سورة الفلق", yt: "kVoDlXwPMqc" },
  { n: 114, name: "سورة الناس", yt: "TyKwwVemYhw" },
  { n: 94, name: "سورة الشرح", yt: "RieVC9lI-M4" },
  { n: 98, name: "سورة البينة", yt: "oPwIRS_d8yk" },
  { n: 99, name: "سورة الزلزلة", yt: "4Ef3cniItqE" },
];


export { CONFIG, LEVEL_NAMES, LEVEL_HINTS, PRAISE, CORRECTION, COLORS, SHAPES, SHAPE_SVG, ANIMALS, COUNT_ITEMS, SAME_POOL, RELATED, CATEGORIES, OPPOSITE_PAIRS, HOT_COLD, ARABIC_LETTERS, FIRST_LETTER_WORDS, ENGLISH_LETTERS, NUM_WORDS, EN_COLORS, EN_NUMBERS, EN_OBJECTS, FACES, USE_OBJECTS, PERSONAL, SAY_IT, PREPOSITIONS, STORIES, MATCH_ASKS, MATCH_DONE, TYPE_PLAN, EASY_TYPES, MENU_MEALS, DAILY_STORIES, DUAS, QURAN_SURAHS, JOBS, WEATHER_ITEMS, BODY_PARTS, DAILY_CHECKLIST };
