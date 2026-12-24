// بيانات تبويبَي «سوشيال ميديا» و«صلصال».
// كل لينك اتأكدنا منه قبل ما يدخل الملف، وكل كارت ليه كود أربع حروف ثابت
// (مشتق من نص اللينك نفسه، ومن غير 0/O و1/I عشان يتقرا ويتكتب على ريموت التلفزيون).

export const PLATFORMS = {
  yt: { label: "يوتيوب", short: "YT" },
  tt: { label: "تيك توك", short: "TT" },
  ig: { label: "إنستجرام", short: "IG" },
  fb: { label: "فيسبوك", short: "FB" },
};

export const SOCIAL_SECTIONS = [
  {
    id: "practical",
    title: "الحياة العملية",
    blurb: "أنشطة الطفل يعملها بإيده لوحده: صب، نقل، فرز، لبس. الغلط فيها بيبان لوحده من غير ما حد يقول «غلط».",
    tags: [
      { p: "tt", tag: "انشطة_منتسوري", url: "https://www.tiktok.com/tag/انشطة_منتسوري" },
      { p: "tt", tag: "الحياة_العملية", url: "https://www.tiktok.com/tag/الحياة_العملية" },
      { p: "ig", tag: "انشطة_منتسوري", url: "https://www.instagram.com/explore/tags/انشطة_منتسوري/" },
      { p: "fb", tag: "انشطة_منتسوري", url: "https://www.facebook.com/hashtag/انشطة_منتسوري" },
      { p: "yt", tag: "نشاط صب الماء للاطفال", url: "https://www.youtube.com/results?search_query=نشاط+صب+الماء+للاطفال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "86BG", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/1009624585522652/", t: "نشاط حركي حسّي", d: "نشاط من الحضانة بيجمع الحركة واللمس، لتنمية الإحساس والتركيز عند الطفل.", n: "أدوات من الحضانة", a: "روضة نور الصباح", l: "ar" },
        { c: "6SYW", p: "fb", u: "https://www.facebook.com/masha.garden.nursery/videos/1200986655716101/", t: "نشاط يدوي", d: "نشاط يدوي بسيط من يوم الحضانة، الطفل بيعمله بإيده من الأول للآخر.", n: "أدوات بسيطة من البيت", a: "Masha Garden Nursery", l: "ar" },
        { c: "Y94U", p: "fb", u: "https://www.facebook.com/NadjibaMegaache/videos/1533673098619275/", t: "مهارات ما قبل الكتابة", d: "تمارين بتمهّد إيد الطفل للكتابة قبل ما يمسك القلم.", n: "أدوات من البيت", a: "Nadjiba Megaache", l: "ar" },
        { c: "2PT7", p: "ig", u: "https://www.instagram.com/reel/DcgOtimueU8/", t: "Favourite practical life activities", d: "A run through the practical life activities children come back to again and again.", n: "Everyday kitchen and home items", a: "Our Montessori Life", l: "en" },
        { c: "L287", p: "ig", u: "https://www.instagram.com/reel/DbZ0ka6s4LA/", t: "Practical life at home", d: "One practical life activity set up at home, from pouring to wiping.", n: "A tray and a jug", a: "little_rey_montessori", l: "en" },
        { c: "NV2X", p: "ig", u: "https://www.instagram.com/reel/DfkEk32JioN/", t: "Pouring, the classic", d: "Pouring from a jug into a cup, the first practical life exercise.", n: "Jug + cup + tray", a: "The Montessori Way", l: "en" },
        { c: "XC3L", p: "ig", u: "https://www.instagram.com/reel/DTELwi9GCFT/", t: "Practical life is fun", d: "Practical life work the way children meet it in a Montessori room.", n: "Montessori room materials", a: "Guidepost Montessori", l: "en" },
        { c: "D9QB", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/1124336079969126/", t: "مهارات حركية دقيقة", d: "نشاط من الحضانة لتنمية المهارات الحركية الدقيقة والتآزر البصري الحركي بخطوات صغيرة.", n: "أدوات بسيطة من البيت", a: "روضة نور الصباح" },
        { c: "4AMR", p: "fb", u: "https://www.facebook.com/chamaci.ch/videos/949010625496053/", t: "نشاط مونتيسوري مسلي", d: "نشاط فني بالورق والألوان الطفل بيعمله بإيده من الأول للآخر.", n: "ورق مقوى + ألوان + صمغ", a: "Chamaci" },
        { c: "NN9F", p: "fb", u: "https://www.facebook.com/MarwaRakhaArticles/videos/1114027238099900/", t: "يعني إيه بيئة منظمة", d: "مروة رخا تشرح البيئة المنظمة في المونتيسوري وإزاي تظبطيها في البيت.", n: "رفوف قليلة + أدوات الطفل", a: "مروة رخا - Montessori Egypt" },
        { c: "ME25", p: "fb", u: "https://www.facebook.com/MarwaRakhaArticles/videos/2279059722883733/", t: "البيئة والاستقلال", d: "إزاي بيئة البيت بتخلي الطفل يعمل حاجاته بنفسه بدل ما يستنى حد.", n: "رف في متناول الطفل", a: "مروة رخا - Montessori Egypt" },
        { c: "22RK", p: "fb", u: "https://www.facebook.com/MarwaRakhaArticles/videos/1559516742165159/", t: "أقدّم الأنشطة على أساس إيه", d: "مروة رخا تجاوب: أقدم للطفل النشاط على أساس إيه وفي أي سن.", n: "لا حاجة", a: "مروة رخا - Montessori Egypt" },
        { c: "BXLX", p: "ig", u: "https://www.instagram.com/reel/C3GI_yZtTtQ/", t: "صب السوائل", d: "صب السوائل من إبريق لكوب، نشاط حياة عملية لتقوية التحكم في اليد.", n: "إبريق + كوب + صينية", a: "Teacher.lubna" },
        { c: "BYFV", p: "ig", u: "https://www.instagram.com/reel/DLusVKmM0dz/", t: "لبس الجوارب", d: "نشاط لبس الجوارب خطوة بخطوة، من أسهل مهارات الاستقلال للطفل.", n: "جوارب الطفل", a: "جيني دورمش" },
      ] },
      { k: "صب الماء", items: [
        { c: "5TVM", p: "yt", u: "https://www.youtube.com/watch?v=bWaPEiOLYT0", t: "سكب الماء ١", d: "درس سكب الماء من إبريق لكوب، خطوة بخطوة بأسلوب مونتيسوري.", n: "إبريق ماء + كوب + صينية", a: "My Works Montessori" },
        { c: "Y725", p: "yt", u: "https://www.youtube.com/watch?v=ukGcDGRhEPU", t: "سكب الماء ٢", d: "الجزء التاني: سكب من إبريق لأكتر من كوب، وتنشيف اللي يتكب.", n: "إبريق + أكواب + سفرة", a: "My Works Montessori" },
        { c: "GEQS", p: "yt", u: "https://www.youtube.com/watch?v=Tbyv7zpE8EU", t: "صب الماء وأهدافه", d: "شرح نشاط صب الماء وهدفه، وأنشطة مياه تانية تعملها.", n: "إبريق + طبق + مية", a: "إبداع التدريس" },
        { c: "XRVG", p: "yt", u: "https://www.youtube.com/watch?v=8OVCRRXuL6c", t: "صب السوائل | مونتيسوري ١٠١", d: "حلقة قصيرة بأدوات البيت: إزاي تبدأ صب السوائل مع طفلك.", n: "كوبين + إبريق من مطبخك", a: "Enab Baladi" },
        { c: "E89M", p: "yt", u: "https://www.youtube.com/watch?v=86nQSJ-BENY", t: "صب في ثلاث أوعية", d: "سكب من إبريق لثلاث أوعية بأحجام مختلفة، تمرين تحكم في اليد.", n: "إبريق + ٣ أوعية", a: "Hania's Montessori World" },
      ] },
      { k: "نقل", items: [
        { c: "LXSK", p: "yt", u: "https://www.youtube.com/watch?v=Ho5OMpz8s9w", t: "النقل بالملعقة وبالإيد", d: "نقل حبوب جافة بالملعقة وبعدها بالإيد، من ركن الحياة العملية.", n: "ملعقة + بولة + حبوب", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "8WAN", p: "yt", u: "https://www.youtube.com/watch?v=6JyeiYRNDRs", t: "تمرين النقل بالملعقة", d: "عرض تمرين النقل بالملعقة من مدربة مونتيسوري معتمدة.", n: "ملعقة + وعاءين", a: "قناة مونتيسوري GMK&MTI" },
        { c: "KAG7", p: "yt", u: "https://www.youtube.com/watch?v=1tyfqT3RGtY", t: "نقل بالملقط وبعدها فرز", d: "نقل حبوب بالملقط وبعدين فرزها، تمرين دقة الصوابع.", n: "ملقط + حبوب بلونين", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "F48B", p: "yt", u: "https://www.youtube.com/watch?v=TQEC4ONmKP0", t: "النقل بالملقط", d: "تمرين النقل بالملقط خطوة بخطوة.", n: "ملقط + كرات", a: "قناة مونتيسوري GMK&MTI" },
        { c: "KVMQ", p: "yt", u: "https://www.youtube.com/watch?v=VMOQxSWdq9A", t: "نقل كرات صوف بملقط", d: "نقل كرات صوف بملقط طعام، نشاط تجهزه في دقايق.", n: "ملقط مطبخ + كرات صوف", a: "Arabic Montessori" },
        { c: "VSQ9", p: "yt", u: "https://www.youtube.com/watch?v=wKp-_8VeKYM", t: "استخدام الملعقة", d: "شرح نشاط الملعقة وهدفه في استقلال الطفل.", n: "ملعقة + وعاءين", a: "Wonderful World of Montessori" },
        { c: "96QD", p: "yt", u: "https://www.youtube.com/watch?v=FqDveYADo0M", t: "النقل الجاف بالملعقة", d: "نشاط نقل جاف بالملعقة من قناة طرق التربية الحديثة.", n: "ملعقة + بولة + حبوب", a: "قناة طرق التربية الحديثة" },
      ] },
      { k: "فرز", items: [
        { c: "49NV", p: "yt", u: "https://www.youtube.com/watch?v=puSFlxdtns4", t: "فرز الأشكال", d: "فرز الأشكال الخشبية وربط كل شكل باسمه.", n: "فارز أشكال خشب", a: "عالم كلماتي" },
        { c: "3K67", p: "yt", u: "https://www.youtube.com/watch?v=pJ44n4gL9Z4", t: "أنشطة الفرز والتطابق", d: "أفكار فرز وتصنيف تزوّد انتباه الطفل وإدراكه.", n: "أزرار أو أشكال + أطباق", a: "استاذة سناء" },
        { c: "G7AU", p: "yt", u: "https://www.youtube.com/watch?v=xF2sm2ZZ0NE", t: "فرز أزرار الأشكال", d: "فرز أزرار بأشكال مختلفة: دقة حركة وإدراك بصري.", n: "أزرار بأشكال + علبة", a: "childcareland" },
        { c: "VZNH", p: "yt", u: "https://www.youtube.com/watch?v=6beaURbLGkw", t: "اعمل فارز أشكال بنفسك", d: "تصنيع فارز أشكال مونتيسوري من خامات بسيطة.", n: "كرتون + أشكال + مقص", a: "Craft Chutney" },
      ] },
      { k: "لبس وإطارات", items: [
        { c: "AYFM", p: "yt", u: "https://www.youtube.com/watch?v=rEcvsRu3z48", t: "إطارات الملابس", d: "شرح إطار السوستة والأزرار وهدفه وإزاي تعمله في البيت.", n: "إطار خشب + سوستة أو زرار", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "QSVL", p: "yt", u: "https://www.youtube.com/watch?v=f9_MVFF8HV8", t: "نشاط ربط الحذاء", d: "تعليم ربط الحذاء خطوة بخطوة كرعاية ذاتية.", n: "جزمة بحلقات", a: "دكتورة ماما" },
        { c: "MX9Q", p: "yt", u: "https://www.youtube.com/watch?v=qLXazWwR7Nw", t: "ارتداء وخلع + أزرار", d: "مهارة اللبس والخلع وقفل الأزرار في تمرين واحد.", n: "قميص بأزرار", a: "ايميل الشعبة" },
        { c: "2TJB", p: "yt", u: "https://www.youtube.com/watch?v=SW5uEc7tqno", t: "تعليم ربط الحذاء", d: "طريقة تعليم ربط الحذاء بالخطوات من غير عصبية.", n: "جزمة", a: "أ. بشائر الشريف" },
      ] },
      { k: "قص وتلميع", items: [
        { c: "UNK2", p: "yt", u: "https://www.youtube.com/watch?v=w77okWacuKo", t: "مهارة القص", d: "قص بالمقص لتقوية عضلات الإيد قبل الكتابة.", n: "مقص أطفال + ورق", a: "Activity Time" },
        { c: "ZYEB", p: "yt", u: "https://www.youtube.com/watch?v=PWooCAjowHM", t: "قص وتشكيل بالورق", d: "نشاط ورقي بسيط للقص والتشكيل.", n: "ورق + مقص + صمغ", a: "دروس هاند ميد" },
        { c: "KXRZ", p: "yt", u: "https://www.youtube.com/watch?v=nKh2hCUEluY", t: "تلميع الأحذية", d: "درس تلميع حذاء: دهان، فرشاة، وتلميع لحد اللمعان.", n: "جزمة + فرشاة + ملمّع", a: "Little Morokot" },
        { c: "XS6W", p: "yt", u: "https://www.youtube.com/watch?v=lkJXhF-rlz0", t: "تلميع النحاس", d: "تلميع نحاس بقطنة وليمون: تركيز وتنسيق يد وعين.", n: "قطعة نحاس + ليمون + قطن", a: "My First Montessori" },
      ] },
      { k: "قوة اليد", items: [
        { c: "Z2ZH", p: "tt", u: "https://www.tiktok.com/@daliamontessori.c/video/7601568036604103956", t: "تقوية مسكة القلم", d: "نشاط حياة عملية بيقوّي عضلات الصوابع قبل ما يمسك القلم.", n: "مشابك أو ملقط + كرات", a: "dalia montessori" },
        { c: "LRGS", p: "tt", u: "https://www.tiktok.com/@bloomakids/video/7625959290523733255", t: "تحدي اليد والتركيز", d: "نشاط مونتيسوري بيخلي الطفل يتحدى نفسه ويزوّد تركيزه العميق.", n: "أدوات بسيطة من البيت", a: "bloomakids" },
      ] },
      { k: "أفكار مجمعة", items: [
        { c: "RTMB", p: "yt", u: "https://www.youtube.com/watch?v=sBHY5bi3GoE", t: "أنشطة ١٢–١٨ شهر", d: "أنشطة حياة عملية مناسبة من سنة لسنة ونص.", n: "أدوات المطبخ والبيت", a: "Hazie and Motherhood" },
        { c: "3JEQ", p: "yt", u: "https://www.youtube.com/watch?v=ZTOHyaAtnmk", t: "١٠ أنشطة ١٨–٢٤ شهر", d: "عشر مهام منزلية الطفل يقدر يعملها بنفسه.", n: "أدوات البيت", a: "Hazie and Motherhood" },
        { c: "343J", p: "yt", u: "https://www.youtube.com/watch?v=Fmagl6p5sLo", t: "ركن الحياة العملية بالتفصيل", d: "شرح شامل لأقسام الحياة العملية وأدوات كل قسم.", n: "لا حاجة — فيديو شرح", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "6RHT", p: "yt", u: "https://www.youtube.com/watch?v=PPmc6taWo5A", t: "٦٠ فكرة لعب هادف", d: "ستين فكرة لعب هادف لعمر ١٦–١٨ شهر.", n: "خامات البيت", a: "Maria and Montessori" },
        { c: "WRUS", p: "yt", u: "https://www.youtube.com/watch?v=hCT7pr6R544", t: "لعبة متاهة خشبية", d: "لعبة متاهة بتنمي التفكير وحل المشكلات عند الطفل.", n: "لعبة متاهة", a: "اللؤلؤ المنثور" },
      ] },
    ],
  },
  {
    id: "sensory",
    title: "حسّي",
    blurb: "أطباق وأدوات بتشغّل الحواس: لمس، سمع، بصر. أهم تبويب في المونتيسوري قبل أي حاجة تانية.",
    tags: [
      { p: "tt", tag: "انشطة_حسية", url: "https://www.tiktok.com/tag/انشطة_حسية" },
      { p: "ig", tag: "انشطة_حسية", url: "https://www.instagram.com/explore/tags/انشطة_حسية/" },
      { p: "yt", tag: "انشطة حسية للاطفال", url: "https://www.youtube.com/results?search_query=انشطة+حسية+للاطفال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "TFAU", p: "fb", u: "https://www.facebook.com/61584717124587/videos/2369776173842939/", t: "Shapes song", d: "A short song that names the shapes with the child, one shape at a time.", n: "Nothing, just watch and sing", a: "Fun learning", l: "en" },
        { c: "JXGH", p: "ig", u: "https://www.instagram.com/reel/DfxPPTszZSQ/", t: "Black bean sensory play", d: "A sensory bin of black beans with scoops and cups.", n: "Black beans + scoops + bin", a: "Little Hands Growing Minds", l: "en" },
        { c: "R8ZU", p: "ig", u: "https://www.instagram.com/reel/Dgh0pXhBMgj/", t: "Learning through the senses", d: "Sensorial work: the hand teaches the mind.", n: "Sensorial materials", a: "Montessori with Areej", l: "en" },
        { c: "G9YZ", p: "ig", u: "https://www.instagram.com/reel/DfBxSMlhiir/", t: "Sensorial activities", d: "Sensorial activities from a Montessori classroom.", n: "Sensorial materials", a: "Prime Montessori Batam", l: "en" },
        { c: "KHAF", p: "ig", u: "https://www.instagram.com/reel/DgKtdJRzdMO/", t: "The red rods", d: "Red rods: length and order, laid out by the child.", n: "Red rods", a: "Kids Atelier", l: "en" },
        { c: "A7X7", p: "ig", u: "https://www.instagram.com/reel/DbqlpQvI3Kj/", t: "Shape sorting", d: "Sorting shapes into their places, one at a time.", n: "Shape sorter", a: "We Are Creative", l: "en" },
        { c: "VLF6", p: "ig", u: "https://www.instagram.com/reel/DgtvhfJNz_H/", t: "Sorting for little minds", d: "A simple sorting set up for preschoolers.", n: "Objects to sort + bowls", a: "Playtime Galaxy", l: "en" },
        { c: "JHGH", p: "ig", u: "https://www.instagram.com/reel/Df61S0TBI8x/", t: "Easy sensorial idea", d: "An easy sensorial activity to set up at home.", n: "Things from the house", a: "Montessori Mom's Corner", l: "en" },
        { c: "9F74", p: "fb", u: "https://www.facebook.com/masha.garden.nursery/videos/27949299578100040/", t: "نشاط بسيط بفوائد كبيرة", d: "نشاط قصير بالقطع الملونة: فرز ومطابقة وتسمية، وأقل من نصف دقيقة.", n: "قطع أو مكعبات ملونة", a: "Masha Garden Nursery" },
        { c: "2FVZ", p: "fb", u: "https://www.facebook.com/NadjibaMegaache/videos/3684099495062032/", t: "فن وحسّي في نشاط واحد", d: "نشاط بيجمع التعلم واللعب: الطفل بيشتغل بإيده وبيلاحظ وهو بيعمل.", n: "ورق + صمغ + خامات من البيت", a: "Nadjiba Megaache" },
        { c: "66LK", p: "ig", u: "https://www.instagram.com/reel/DgIZGvEReR3/", t: "قص ولصق", d: "قص ولصق: نشاط حسي وتربوي بيقوّي عضلات الإيد والتنسيق.", n: "مقص أطفال + ورق + صمغ", a: "Crèche Little Bloom" },
        { c: "NBA3", p: "ig", u: "https://www.instagram.com/reel/C4IvyRoNHSF/", t: "ماء وكرات", d: "نشاط حسي بالماء والكرات: تصفية وتحويل، وآمن من عمر صغير.", n: "مصفاة + كرات + طبق مية", a: "دكتورة مرح" },
        { c: "XWYE", p: "ig", u: "https://www.instagram.com/reel/DE9oJjwsMfL/", t: "نقل وتصنيف", d: "نقل وتصنيف في علبة مقسومة أقسام: تركيز وترتيب ودقة.", n: "علبة أقسام + ملعقة", a: "دكتورة مرح" },
        { c: "RVSJ", p: "ig", u: "https://www.instagram.com/reel/DKor-ArIio5/", t: "لعبة حسية مع الطفل", d: "لعبة حسية تلعبيها مع طفلك من أدوات البيت، من غير شراء حاجة.", n: "أدوات من البيت", a: "Sensorial Life" },
        { c: "6FMB", p: "ig", u: "https://www.instagram.com/reel/Da-9ZsRRtTU/", t: "ألوان وعجين", d: "نشاط بالألوان والعجين داخل الصف، خطوات بسيطة الطفل يبدأ بيها.", n: "عجين أو صلصال + ألوان", a: "Bright Minds" },
      ] },
      { k: "أطباق وأدوات", items: [
        { c: "H3T4", p: "yt", u: "https://www.youtube.com/watch?v=7e7QzOVKl-Y", t: "١٠ أنشطة حسية للرضع", d: "عشر أفكار حسية من خامات البيت للرضع.", n: "أطباق + خامات أكل آمنة", a: "The Hidden Gem" },
        { c: "34ZU", p: "yt", u: "https://www.youtube.com/watch?v=OkA78Ulneso", t: "١٠ أنشطة حسية للصغار", d: "نفس الفكرة لعمر أكبر شوية وبخطوات أبسط.", n: "أطباق + خامات البيت", a: "The Hidden Gem" },
        { c: "ET7P", p: "yt", u: "https://www.youtube.com/watch?v=HM9t0sPK9Yc", t: "أنشطة ٦–٩ أشهر", d: "أنشطة مونتيسوري للزحف واللمس من ٦ لـ٩ شهور.", n: "ألعاب حسية بسيطة", a: "Hazie and Motherhood" },
        { c: "MH23", p: "yt", u: "https://www.youtube.com/watch?v=QJTByJjg5yM", t: "أنشطة الحواس الخمسة", d: "أدوات وأنشطة لكل حاسة على حدة.", n: "أدوات حسية", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "2YKD", p: "yt", u: "https://www.youtube.com/watch?v=Zi8QL_KPFJk", t: "٧ ألعاب من خامات البيت", d: "سبع ألعاب تتعمل من حاجات موجودة في كل بيت.", n: "خامات البيت", a: "اختراع" },
        { c: "AZ2N", p: "yt", u: "https://www.youtube.com/watch?v=YemNqFQre-0", t: "أنشطة لعمر السنتين", d: "أنشطة لزيادة التركيز والإدراك البصري.", n: "خامات البيت", a: "Family Nest" },
        { c: "FHEG", p: "tt", u: "https://www.tiktok.com/@z.7mc/video/7576316981364739346", t: "أنشطة للتنظيم الذاتي", d: "أنشطة حسية تهدي الطفل وتساعده ينظّم نفسه.", n: "خامات البيت", a: "زيد الدلبحي - معالج وظيفي" },
        { c: "XF68", p: "tt", u: "https://www.tiktok.com/@speechtherapy_kid/video/7713541434971802887", t: "أنشطة حسية للتواصل", d: "أنشطة حسية من أخصائي نطق لتحفيز التواصل.", n: "خامات البيت", a: "أخصائي نطق" },
        { c: "X45M", p: "tt", u: "https://www.tiktok.com/@daliamontessori.c/video/7616420792703749396", t: "فقاعات", d: "أكتر نشاط بيحبوه: فقاعات صابون لتدريب النفس والتركيز.", n: "صابون + عصاية فقاعات", a: "dalia montessori" },
      ] },
      { k: "صناديق وألوان", items: [
        { c: "J57G", p: "yt", u: "https://www.youtube.com/watch?v=Ux-e8MWU708", t: "صندوق الألوان الأول", d: "تقديم الألوان بالمطابقة وبعدها الدرس الثلاثي.", n: "٣ أزواج ألوان", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "28W8", p: "yt", u: "https://www.youtube.com/watch?v=rgWe2Aq0HEc", t: "تقديم صندوق الألوان", d: "طريقة تقديم صندوق الألوان رقم ١ خطوة بخطوة.", n: "أقراص ألوان", a: "El Método Montessori" },
        { c: "L4NT", p: "yt", u: "https://www.youtube.com/watch?v=YQPsClmTHd4", t: "الألوان — حاسة البصر", d: "نشاط حاسة البصر: صندوق الألوان الأول.", n: "أقراص ألوان", a: "منتسوري بالعربي" },
        { c: "32YU", p: "yt", u: "https://www.youtube.com/watch?v=fN5E-53HxHc", t: "اسطوانات السمع", d: "أسطوانات صوت من ركن الحسيات: مطابقة الأصوات.", n: "علب + حبوب مختلفة", a: "Ahedalsoulak" },
      ] },
    ],
  },
  {
    id: "language",
    title: "لغة",
    blurb: "من أصوات الحروف للحروف المصنفرة لصندوق الكلمات. اللغة عند مونتيسوري تبدأ من الإيد والأذن، مش من الكتابة.",
    tags: [
      { p: "tt", tag: "تعليم_الحروف", url: "https://www.tiktok.com/tag/تعليم_الحروف" },
      { p: "ig", tag: "تعليم_الحروف", url: "https://www.instagram.com/explore/tags/تعليم_الحروف/" },
      { p: "yt", tag: "تعليم الحروف العربية للاطفال", url: "https://www.youtube.com/results?search_query=تعليم+الحروف+العربية+للاطفال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "WVRB", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1526525363016346/", t: "Alphabet song", d: "The alphabet sung slowly, letter by letter, with the sound of each letter.", n: "Nothing, just watch and sing", a: "Fun learning", l: "en" },
        { c: "7LTL", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1936858404142628/", t: "Learn the alphabet", d: "Letters shown one by one with their sound, for the first time.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "LTPM", p: "fb", u: "https://www.facebook.com/NadjibaMegaache/videos/1693364369195176/", t: "كتابة الحروف العربية", d: "نشاط كتابة الحروف العربية: الطفل بيكتب الحرف بإيده بعد ما يشوفه.", n: "ورقة + قلم", a: "Nadjiba Megaache", l: "ar" },
        { c: "UVJ2", p: "fb", u: "https://www.facebook.com/NadjibaMegaache/videos/30199394529646780/", t: "ألصق الحرف", d: "نشاط لصق الحرف اللي بيبدأ بيه اسم الحاجة، ربط الحرف بالصوت.", n: "ورق + صمغ + صور", a: "Nadjiba Megaache", l: "ar" },
        { c: "24XV", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/2568488403677661/", t: "مراجعة الحروف", d: "مراجعة حروف في الحضانة مع أطفال KG3، حرف حرف.", n: "بطاقات حروف", a: "روضة نور الصباح", l: "ar" },
        { c: "UJQM", p: "ig", u: "https://www.instagram.com/reel/DdyuXjgTQRA/", t: "A to Z phonics", d: "Letter sounds from A to Z, with the action that goes with each.", n: "Nothing, just watch and join in", a: "Preschool Fun Time", l: "en" },
        { c: "ZSRL", p: "ig", u: "https://www.instagram.com/reel/DeYcmsLzsbQ/", t: "A to Z letter sounds", d: "Every letter with its sound, said slowly.", n: "Nothing", a: "Sharmi's Learning Hub", l: "en" },
        { c: "NQ3W", p: "ig", u: "https://www.instagram.com/reel/DfC4MjEh3_D/", t: "The letter S", d: "A preschool class meeting the letter S and its sound.", n: "Nothing", a: "Novira Preschool", l: "en" },
        { c: "27HP", p: "ig", u: "https://www.instagram.com/reel/Df2cFXuSIcP/", t: "One sound at a time", d: "One letter sound, practised slowly with the child.", n: "Nothing", a: "Numu Learning", l: "en" },
        { c: "N6XP", p: "ig", u: "https://www.instagram.com/reel/Deyq6WVxhPa/", t: "The letter O", d: "The letter O and the sound it makes.", n: "Nothing", a: "Numu Learning", l: "en" },
        { c: "EBGG", p: "ig", u: "https://www.instagram.com/reel/DgU-k2ihHv9/", t: "ABC letters and sounds", d: "Letters and sounds with a song and a movement.", n: "Nothing", a: "Shimmy and Shake Phonics", l: "en" },
        { c: "AY62", p: "fb", u: "https://www.facebook.com/61570403454850/videos/2156807901575996/", t: "تتبّع على الورق", d: "تمرين تتبّع الخطوط على الورق، تمهيد لإمساك القلم قبل الكتابة.", n: "ورقة + قلم رصاص", a: "روضة وحضانة مونتيسوري الأهلية" },
        { c: "ZAEF", p: "fb", u: "https://www.facebook.com/reel/1081178344212173/", t: "أعضاء الجسم بالإشارة", d: "الطفلة بتسمّي أعضاء جسمها بالإشارة، تقوية مفردات وجسم.", n: "لا حاجة — فيديو قصير", a: "أكاديمية مونتيسوري" },
        { c: "U3GB", p: "ig", u: "https://www.instagram.com/reel/DeHvOlro0Bt/", t: "حرف في صينية رمل", d: "كتابة الحرف في صينية رمل، تمهيد للكتابة بحركة الإيد قبل القلم.", n: "صينية رمل + كارت حرف", a: "Busy Little Hands" },
        { c: "JUWD", p: "ig", u: "https://www.instagram.com/reel/DehUe3bIQFy/", t: "حروف من غير ورقة", d: "تعليم الحروف من غير ورقة وقلم، بالحركة واللعب.", n: "خامات من البيت", a: "أنشطة أطفال" },
        { c: "9C8G", p: "ig", u: "https://www.instagram.com/reel/DX9k7_St0wc/", t: "الحروف بحركة الفتحة", d: "نطق الحروف العربية بحركة الفتحة، صوت وشكل مع بعض.", n: "لا حاجة", a: "تعلم - Learn" },
        { c: "QVUQ", p: "ig", u: "https://www.instagram.com/reel/DePPPyrCYBP/", t: "بطاقات الحروف", d: "بطاقات الحروف من الألف للسين مع النطق، تمرين تأسيس.", n: "بطاقات حروف", a: "Maha Rayan kids" },
      ] },
      { k: "كلمات إنجليزي", items: [
        { c: "PR8C", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1209490018446303/", t: "Opposites song", d: "Opposites sung in pairs: big and small, up and down.", n: "Nothing, just watch and sing", a: "Fun learning", l: "en" },
        { c: "BXUE", p: "fb", u: "https://www.facebook.com/61584717124587/videos/3199447280225553/", t: "The seven days of the week", d: "The days of the week in a song, in order.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "RPJV", p: "fb", u: "https://www.facebook.com/61584717124587/videos/29577642585178490/", t: "Greetings and feelings", d: "How to say hello and how to name what you feel.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "SUDX", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1646711793436615/", t: "Vegetables", d: "Vegetable names said slowly with the picture of each.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "MFTY", p: "fb", u: "https://www.facebook.com/61584717124587/videos/29807255568929058/", t: "Body parts", d: "Body parts named one by one, pointing at each.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "D5CW", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1836015384306485/", t: "What is good for your brain", d: "Everyday things that help the brain and things that do not.", n: "Nothing", a: "Fun learning", l: "en" },
        { c: "NXZG", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1354514466773336/", t: "Farm animals", d: "Farm animals and the sound each one makes.", n: "Nothing", a: "Fun learning", l: "en" },
      ] },
      { k: "حروف", items: [
        { c: "U28D", p: "yt", u: "https://www.youtube.com/watch?v=ZH2Xor4Cva8", t: "الحروف بأبسط طريقة", d: "تقديم الحروف حسب منهج مونتيسوري خطوة بخطوة.", n: "بطاقات حروف", a: "نجاحي من بيتي" },
        { c: "ZBPK", p: "yt", u: "https://www.youtube.com/watch?v=aBR4ykCUuwk", t: "صندوق الحروف العربية", d: "صندوق حروف ورقي للطباعة: تركيب الكلمات.", n: "ورق مطبوع + مقص", a: "Alyamama kids" },
        { c: "M2KU", p: "yt", u: "https://www.youtube.com/watch?v=-IogQfmq8ZM", t: "بطاقات الحروف المصنفرة", d: "صناعة بطاقات الحروف المصنفرة في البيت.", n: "ورق صنفرة + كرتون", a: "في بيتنا كنز" },
        { c: "KG3T", p: "yt", u: "https://www.youtube.com/watch?v=_pA8rYlZMGM", t: "كتابة الحروف على الملح", d: "كتابة الحروف بإصبع الطفل على ملح أو رمل.", n: "صينية + ملح", a: "نجوى فادي" },
        { c: "8ZKH", p: "yt", u: "https://www.youtube.com/watch?v=AEHJqatke6E", t: "أصوات حروف العربية", d: "نطق أصوات الحروف مش أسمائها، وده اللي بيوصّل للقراءة.", n: "لا حاجة — استمع بس", a: "قناة السلام العالمية" },
        { c: "A28T", p: "yt", u: "https://www.youtube.com/watch?v=68T5RB0yhNs", t: "أصوات الحروف الهجائية", d: "تمرين سماع صوت الحرف وأوله في الكلمة.", n: "لا حاجة — استمع بس", a: "Alaa Gazmawi" },
        { c: "A5XS", p: "tt", u: "https://www.tiktok.com/@qeraa_jood3/video/7690871496218004743", t: "حفظ الحروف بالتكرار", d: "تكرار كل حرف ٣ مرات لحد ما يثبت.", n: "بطاقات حروف", a: "براعم القراءة مع جود" },
        { c: "6MCT", p: "tt", u: "https://www.tiktok.com/@basem_kids/video/7702158429296528661", t: "حروف بالتشكيل والتعبئة", d: "نشاط تعبئة الحروف بالصلصال أو الخرز لحد ما يشكلها.", n: "صلصال أو خرز + كرتون", a: "سفراء الطفولة" },
      ] },
      { k: "منهج اللغة", items: [
        { c: "R6BK", p: "yt", u: "https://www.youtube.com/watch?v=UsyDvwOESZE", t: "اللغة العربية ٠–٦ (ج١)", d: "خطة اللغة العربية من صفر لست سنين، الجزء الأول.", n: "لا حاجة — خطة للأب", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "Q8LK", p: "yt", u: "https://www.youtube.com/watch?v=uM8EGn-ECKA", t: "اللغة في البيت", d: "طريقة بسيطة لتطبيق ركن اللغة في البيت.", n: "أدوات بسيطة", a: "مريم شفيق - شمس المونتيسوري" },
        { c: "F3XA", p: "yt", u: "https://www.youtube.com/watch?v=kbJ7b3LaPz4", t: "٣ أنشطة لغوية للكلام", d: "سلة المفردات والكتب والحوار: ثلاث طرق لتسريع الكلام.", n: "سلة + أشياء حقيقية + كتب", a: "Baby Melons" },
      ] },
    ],
  },
  {
    id: "movement",
    title: "حركة",
    blurb: "الحركة الكبيرة بتفرّغ الطاقة وبتظبط التوازن، وكل حركة بتتحوّل لتركيز بعدها.",
    tags: [
      { p: "tt", tag: "انشطة_حركية", url: "https://www.tiktok.com/tag/انشطة_حركية" },
      { p: "ig", tag: "انشطة_حركية", url: "https://www.instagram.com/explore/tags/انشطة_حركية/" },
      { p: "yt", tag: "انشطة حركية للاطفال", url: "https://www.youtube.com/results?search_query=انشطة+حركية+للاطفال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "AJFY", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/1196297879725772/", t: "نشاط حركي إيقاعي", d: "نشاط حركة على إيقاع، بيظبط التوازن والإحساس بالجسم.", n: "مساحة للحركة", a: "روضة نور الصباح", l: "ar" },
        { c: "D72E", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/3279944895529680/", t: "نشاط حركي تفاعلي", d: "نشاط حركة جماعي بيتفاعل فيه الأطفال مع بعض.", n: "مساحة للحركة", a: "روضة نور الصباح", l: "ar" },
        { c: "ND5C", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/29052160194482767/", t: "نتعلم في روضة نور الصباح", d: "لقطة من يوم تعليمي في الحضانة: الأطفال بيتعلموا وبيتحركوا.", n: "لا حاجة", a: "روضة نور الصباح", l: "ar" },
        { c: "YE4K", p: "fb", u: "https://www.facebook.com/masha.garden.nursery/videos/1521901726481763/", t: "تسلاية آخر النهار", d: "تسلاية حركة آخر النهار بتفضّي طاقة الطفل قبل ما يمشي.", n: "مساحة للحركة", a: "Masha Garden Nursery", l: "ar" },
        { c: "MUP9", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/1189737570669628/", t: "نشاط الاتجاهات", d: "فوق وتحت: الطفل بيحدد الاتجاه بجسمه.", n: "مساحة للحركة", a: "روضة نور الصباح", l: "ar" },
        { c: "4ERP", p: "fb", u: "https://www.facebook.com/61584546638843/videos/1103619115655525/", t: "نشاط حركي قصير", d: "عشر ثواني نشاط حركي داخل الحضانة، سهل تقلده في البيت.", n: "مساحة فاضية", a: "الأكاديمية مونتيسوري" },
      ] },
      { k: "المشي على الخط", items: [
        { c: "X2P8", p: "yt", u: "https://www.youtube.com/watch?v=ofe6WGrtn7Q", t: "المشي على الخط", d: "نشاط حركة كبرى: المشي على خط لاصق أو حبل.", n: "شريط لاصق أو حبل", a: "MarriedtotheFarm" },
        { c: "DWCF", p: "yt", u: "https://www.youtube.com/watch?v=Yuizyo_0pKU", t: "المشي على خط مستقيم", d: "تطبيق نشاط المشي على الخط في الحضانة.", n: "شريط لاصق", a: "روضة مواهب وأفكار" },
        { c: "7UT2", p: "yt", u: "https://www.youtube.com/watch?v=KiC2lT7v2Os", t: "حركة مع موسيقى", d: "حركة مع موسيقى: تفريغ طاقة وضبط إيقاع.", n: "موسيقى + مساحة", a: "روضة بيتي الثاني" },
      ] },
      { k: "توازن وتمارين", items: [
        { c: "WPLM", p: "yt", u: "https://www.youtube.com/watch?v=1Apoz4F0BqU", t: "تحسين التوازن", d: "شرح مهارات التوازن وأفضل الأنشطة لتحسينها.", n: "وسادة أو خط", a: "Generate Skill" },
        { c: "6Q56", p: "yt", u: "https://www.youtube.com/watch?v=ECH4J0Hcy2w", t: "١٠ دقايق قوة وتوازن", d: "تمرين منزلي ١٠ دقايق للقوة والتوازن.", n: "مساحة فاضية", a: "Kids Workout" },
        { c: "V34N", p: "yt", u: "https://www.youtube.com/watch?v=nQRvvaGJhNA", t: "رياضة في البيت", d: "تمرين ١٠ دقايق من غير أي أدوات.", n: "مساحة فاضية", a: "Kids Workout" },
        { c: "5D3D", p: "yt", u: "https://www.youtube.com/watch?v=gddwAr9VeNs", t: "لعبة الحركات", d: "امشي، اقفز، صفّق، ولما تسمع «قف» تجمّد.", n: "مساحة فاضية", a: "أنغام الأطفال" },
        { c: "4XPB", p: "yt", u: "https://www.youtube.com/watch?v=vu-WfMkrD3U", t: "حان وقت الحركة", d: "أغنية حركة قصيرة تفصل بين نشاط ونشاط.", n: "مساحة فاضية", a: "arabicwithdina" },
      ] },
    ],
  },
  {
    id: "calm",
    title: "هدوء وتركيز",
    blurb: "أنشطة بتعلّم الطفل يسكت ويسمع نفسه. دي اللي بتفرق في البيت أكتر من أي حاجة.",
    tags: [
      { p: "tt", tag: "العاب_تركيز", url: "https://www.tiktok.com/tag/العاب_تركيز" },
      { p: "ig", tag: "العاب_تركيز", url: "https://www.instagram.com/explore/tags/العاب_تركيز/" },
      { p: "yt", tag: "العاب تركيز للاطفال", url: "https://www.youtube.com/results?search_query=العاب+تركيز+للاطفال" },
    ],
    topics: [
      { k: "لعبة الصمت", items: [
        { c: "7EKG", p: "yt", u: "https://www.youtube.com/watch?v=rPn28B5VRg0", t: "لعبة الصمت", d: "شرح لعبة الصمت: إزاي تبدأها وقد إيه مدتها.", n: "لا حاجة", a: "Sunshine Teachers Training" },
        { c: "MMTE", p: "yt", u: "https://www.youtube.com/watch?v=j37QLgYJkQs", t: "لعبة الصمت — درس", d: "عرض درس لعبة الصمت بأسلوب مونتيسوري.", n: "لا حاجة", a: "Elizabeth Park" },
        { c: "BY3F", p: "yt", u: "https://www.youtube.com/watch?v=__1DrMXzk2M", t: "لعبة الصمت في البيت", d: "نشاط حسي هادي يتعمل في البيت بأدوات بسيطة.", n: "أدوات بسيطة", a: "Montessori Academy" },
        { c: "2D5R", p: "yt", u: "https://www.youtube.com/watch?v=v0hHyg6Sx5U", t: "السكون والصوت", d: "نشاط سمعي: الطفل يسمع السكون الأول وبعدين الصوت.", n: "لا حاجة", a: "مركز التأهيل الاسري" },
      ] },
      { k: "استرخاء وتنفس", items: [
        { c: "GGJ4", p: "yt", u: "https://www.youtube.com/watch?v=tGrb7jmdhT4", t: "تمرين استرخاء", d: "تمرين استرخاء قصير يهدي الطفل ويظبط مشاعره.", n: "مكان هادي", a: "Ismael Aldraemly" },
        { c: "NT3P", p: "yt", u: "https://www.youtube.com/watch?v=6W-mns_ENpk", t: "يوغا للأطفال ٧ دقايق", d: "جلسة يوغا قصيرة للتركيز والتهدئة.", n: "سجادة", a: "Yoga For You" },
        { c: "LN47", p: "yt", u: "https://www.youtube.com/watch?v=INxb0UO7yGY", t: "تنفس عميق ٥ دقايق", d: "جلسة تنفس عميق تتعمل مع الطفل قبل النوم.", n: "مكان هادي", a: "ثيتا" },
        { c: "CBNW", p: "yt", u: "https://www.youtube.com/watch?v=8YdzlurHzvQ", t: "٥ أنشطة تركيز", d: "خمس أنشطة مونتيسوري من خامات البيت للتركيز والانتباه.", n: "خامات البيت", a: "ريري المبدعة" },
        { c: "DLLW", p: "yt", u: "https://www.youtube.com/watch?v=LdKQpFbj7y0", t: "موسيقى لضبط التركيز", d: "مقطع إيقاعي بيستخدم لتهدئة فرط الحركة وضبط التركيز.", n: "سماعة", a: "Éduca_chama" },
      ] },
    ],
  },
];

export const CLAY_SECTIONS = [
  {
    id: "animals",
    title: "حيوانات",
    blurb: "ابدأ بكتلة واحدة صغيرة: كورة، بعدين راس، بعدين أرجل. الحيوانات أسهل حاجة يبدأ بيها الطفل.",
    tags: [
      { p: "tt", tag: "صلصال_حيوانات", url: "https://www.tiktok.com/tag/صلصال_حيوانات" },
      { p: "ig", tag: "صلصال", url: "https://www.instagram.com/explore/tags/صلصال/" },
      { p: "yt", tag: "صلصال حيوانات للاطفال", url: "https://www.youtube.com/results?search_query=صلصال+حيوانات+للاطفال" },
    ],
    topics: [
      { k: "حيوانات صغيرة", items: [
        { c: "WX39", p: "yt", u: "https://www.youtube.com/watch?v=i324L1ITKL8", t: "سلحفاة بمعجون", d: "سلحفاة من معجون أطفال في دقايق.", n: "معجون بلونين", a: "معجون اطفال" },
        { c: "DLZZ", p: "yt", u: "https://www.youtube.com/watch?v=xOIPwI1noMQ", t: "سمكة بمعجون", d: "سمكة من معجون أطفال، خطوات بسيطة.", n: "معجون + سكينة بلاستيك", a: "معجون اطفال" },
        { c: "XHM7", p: "yt", u: "https://www.youtube.com/watch?v=izFPW62yXG4", t: "سلحفاة بالصلصال", d: "سلحفاة سهلة خطوة بخطوة.", n: "صلصال أخضر + بني", a: "Drawings In Action" },
        { c: "5Y8C", p: "yt", u: "https://www.youtube.com/watch?v=_FoD3HrOsVU", t: "فأر", d: "فأر من أربع ألوان صلصال بخطوات قصيرة.", n: "صلصال ٤ ألوان", a: "Claytoon" },
        { c: "CH56", p: "yt", u: "https://www.youtube.com/watch?v=sN-x_EX4Jxk", t: "٥ حيوانات من كتلة واحدة", d: "حلزون وأخطبوط وعصفور وفراشة ودودة بدون قوالب.", n: "صلصال + إيدين", a: "معهد و روضة الإبداع" },
        { c: "RSBS", p: "tt", u: "https://www.tiktok.com/@tarekartnia/video/7639722373826006273", t: "الفار من صلصال الفوم", d: "لعبة الفار من صلصال الفوم مع طارق ارتنيا.", n: "صلصال فوم رمادي + وردي", a: "Tarek Artnia" },
      ] },
      { k: "حيوانات خطوة بخطوة", items: [
        { c: "SLMB", p: "yt", u: "https://www.youtube.com/watch?v=InQEXGZxkeE", t: "٥ حيوانات سهلة #١", d: "خمس حيوانات صغيرة للمبتدئين في فيديو واحد.", n: "صلصال بألوان", a: "Clueless Crafts" },
        { c: "P2JF", p: "yt", u: "https://www.youtube.com/watch?v=ya39eLG0nyU", t: "٥ حيوانات سهلة #٣", d: "خمس حيوانات تانية بنفس الطريقة السهلة.", n: "صلصال بألوان", a: "Clueless Crafts" },
        { c: "7KFA", p: "yt", u: "https://www.youtube.com/watch?v=D5Arm-4mC7o", t: "٤ حيوانات سهلة #٧", d: "أربع حيوانات بأربع طرق مختلفة.", n: "صلصال بألوان", a: "Clueless Crafts" },
        { c: "7W5H", p: "yt", u: "https://www.youtube.com/watch?v=6d2WBEIBnjk", t: "حصان", d: "حصان صغير من الطين بخطوات واضحة.", n: "صلصال بني + أسود", a: "Clueless Crafts" },
        { c: "2CVG", p: "yt", u: "https://www.youtube.com/watch?v=k4MIF8cG8Ow", t: "منحوتة حيوان بالطين الهوائي", d: "منحوتة حيوان بالطين اللي بينشف في الهوا، للمبتدئين.", n: "طين إير دراي + مية", a: "Red Rocking Bird" },
        { c: "FNUA", p: "yt", u: "https://www.youtube.com/watch?v=Ljs36xh6RuA", t: "حيواناتك المفضلة", d: "خطوات سهلة لعمل حيوانات بالصلصال.", n: "صلصال بألوان", a: "Lollipop kids" },
      ] },
      { k: "حيوانات البحر", items: [
        { c: "SRWC", p: "yt", u: "https://www.youtube.com/watch?v=P47rR2xKL4s", t: "حيوانات بحرية وأسماؤها", d: "تشكيل حيوانات بحرية مع تعلم أسمائها.", n: "صلصال بألوان", a: "The Crazy Color TV" },
        { c: "PV4M", p: "yt", u: "https://www.youtube.com/watch?v=GQqi6vlVwTc", t: "حيوانات البحر (فيديو طويل)", d: "فيديو طويل: حوت وأخطبوط وأسماك مع أسمائها.", n: "صلصال بألوان", a: "Light Hippo" },
        { c: "PVYZ", p: "yt", u: "https://www.youtube.com/watch?v=ayEu-xLnDM4", t: "أشكال وحيوانات وألوان", d: "أشكال وحيوانات مع تعليم الألوان بالعربي والإنجليزي.", n: "صلصال بألوان", a: "Lollipop kids" },
      ] },
    ],
  },
  {
    id: "food",
    title: "أكل",
    blurb: "الأكل أسهل مدخل للصلصال: الطفل عارف شكل الموزة والبطيخة، فبيتحمس يطلعها بإيده.",
    tags: [
      { p: "tt", tag: "صلصال_فواكه", url: "https://www.tiktok.com/tag/صلصال_فواكه" },
      { p: "ig", tag: "صلصال_اكل", url: "https://www.instagram.com/explore/tags/صلصال_اكل/" },
      { p: "yt", tag: "صلصال اكل للاطفال", url: "https://www.youtube.com/results?search_query=صلصال+اكل+للاطفال" },
    ],
    topics: [
      { k: "فواكه وخضار", items: [
        { c: "W8EE", p: "yt", u: "https://www.youtube.com/watch?v=CMs1tXNR9Z8", t: "بطيخ", d: "قطعة بطيخ من المعجون في دقايق.", n: "معجون أحمر + أخضر", a: "Jessy Toys 911" },
        { c: "C4DL", p: "yt", u: "https://www.youtube.com/watch?v=3q7hK_Sz-gI", t: "١٠ أشكال فواكه", d: "عشر فواكه بصلصال الفوم، أفكار سهلة وسريعة.", n: "صلصال فوم بألوان", a: "عالم دنيا" },
        { c: "R5AS", p: "yt", u: "https://www.youtube.com/watch?v=qhsFPkau60s", t: "فراولة وجزر وأناناس وبطيخ", d: "أربع أشكال فواكه سهلة جدا.", n: "صلصال فوم", a: "اخلاص ياسر" },
        { c: "4YSY", p: "yt", u: "https://www.youtube.com/watch?v=SWCN-4O6lAE", t: "فواكه بالصلصال", d: "طريقة تشكيل الفواكه مع أسمائها وألوانها.", n: "صلصال أو طين اصطناعي", a: "Ardi Lab" },
        { c: "AED4", p: "tt", u: "https://www.tiktok.com/@farhjaeqepf/video/7599571756734532871", t: "صحن فواكه", d: "صحن فواكه من صلصال الفوم.", n: "صلصال فوم بألوان", a: "Fatima Clay Art" },
      ] },
      { k: "أكل وشطائر", items: [
        { c: "9MD4", p: "yt", u: "https://www.youtube.com/watch?v=CEM8NM8ybhc", t: "آيس كريم", d: "تشكيل آيس كريم بالصلصال.", n: "صلصال بألوان", a: "العاب فرافيرو" },
        { c: "8PYX", p: "yt", u: "https://www.youtube.com/watch?v=Uy4SU-sd9aI", t: "بيتزا", d: "بيتزا من معجون الأطفال خطوة بخطوة.", n: "معجون أحمر + بيج", a: "معجون اطفال" },
        { c: "WVJJ", p: "yt", u: "https://www.youtube.com/watch?v=0hNBlKu7xkw", t: "بيتزا بألوان قوس قزح", d: "بيتزا ملونة بالصلصال، لعبة تشكيل ممتعة.", n: "صلصال بألوان", a: "العاب فرافيرو" },
        { c: "BC8D", p: "yt", u: "https://www.youtube.com/watch?v=C-G7sigdL_0", t: "فطار بالمعجون", d: "تحضير طبق فطار كامل من الصلصال.", n: "معجون + أدوات بلاستيك", a: "Jessy Toys 911" },
      ] },
    ],
  },
  {
    id: "letters",
    title: "حروف وأرقام",
    blurb: "الحرف اللي الطفل شكّله بإيده بيفضل في دماغه. هنا الحروف والأرقام بتتعمل من الصلصال نفسه.",
    tags: [
      { p: "tt", tag: "حروف_بالصلصال", url: "https://www.tiktok.com/tag/حروف_بالصلصال" },
      { p: "ig", tag: "حروف_بالصلصال", url: "https://www.instagram.com/explore/tags/حروف_بالصلصال/" },
      { p: "yt", tag: "حروف بالصلصال", url: "https://www.youtube.com/results?search_query=حروف+بالصلصال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "XQ4M", p: "fb", u: "https://www.facebook.com/nouralsabahkindergarten/videos/1135342752699727/", t: "نشاط العدد ٤", d: "نشاط عن العدد أربعة في الحضانة: الطفل بيعد وبيحط العدد الصح.", n: "أدوات عد بسيطة", a: "روضة نور الصباح", l: "ar" },
        { c: "USPZ", p: "fb", u: "https://www.facebook.com/61584717124587/videos/1462873919345845/", t: "Counting song", d: "Counting out loud in a song, one number after another.", n: "Nothing, just watch and sing", a: "Fun learning", l: "en" },
        { c: "KGFZ", p: "ig", u: "https://www.instagram.com/reel/DgmtW4WJ3-w/", t: "Counting: number 5", d: "Counting up to five with objects in hand.", n: "Small objects to count", a: "Kids Park", l: "en" },
        { c: "HV6L", p: "ig", u: "https://www.instagram.com/reel/DcQuKmNzxp_/", t: "Listen and respond: numbers", d: "A number game where the child listens and moves.", n: "Nothing", a: "Teacher Innovation Ideas", l: "en" },
        { c: "AEV2", p: "ig", u: "https://www.instagram.com/reel/DViJ8JzE5Zx/", t: "Counting 1 to 10", d: "Counting from one to ten out loud together.", n: "Nothing", a: "Small Steps2", l: "en" },
        { c: "FHHP", p: "ig", u: "https://www.instagram.com/reel/Dg1V8tVhXq7/", t: "Count and jump", d: "Counting with a jump for every number.", n: "Space to move", a: "Smart Kids Worksheets", l: "en" },
      ] },
      { k: "حروف", items: [
        { c: "3GDE", p: "yt", u: "https://www.youtube.com/watch?v=DoCXtGXAkXs", t: "الحروف بالصلصال", d: "تعلّم الحروف العربية بالصلصال بطريقة سهلة ومحببة.", n: "صلصال + كروت حروف", a: "Dodo toys" },
        { c: "YCVX", p: "yt", u: "https://www.youtube.com/watch?v=pr7h0dWg_S4", t: "الحروف العربية بالصلصال", d: "تشكيل الحروف حرف حرف بالصلصال.", n: "صلصال بألوان", a: "M&S" },
        { c: "ECFA", p: "yt", u: "https://www.youtube.com/watch?v=RC2x7IFJrqc", t: "الحروف الأبجدية + أنشودة", d: "الحروف بالصلصال مع أنشودة الحروف في الآخر.", n: "صلصال بألوان", a: "HappyKid Arabic" },
      ] },
      { k: "أرقام وعد", items: [
        { c: "78MS", p: "yt", u: "https://www.youtube.com/watch?v=iK7j8c_Vjhw", t: "الأرقام بالصلصال", d: "تعلّم الأرقام والعد بالألوان بالصلصال.", n: "صلصال بألوان", a: "عالم كلماتي" },
        { c: "JECN", p: "yt", u: "https://www.youtube.com/watch?v=8RbjfS25MyA", t: "الأرقام والعد والأشكال", d: "نشاط أرقام وعد وأشكال بالصلصال.", n: "صلصال بألوان", a: "عالم كلماتي" },
      ] },
    ],
  },
  {
    id: "free",
    title: "لعب حر",
    blurb: "من غير هدف محدد: خلط ألوان، أدوات، وأشكال من خيال الطفل. وكمان إزاي تعمل الصلصال نفسه في البيت.",
    tags: [
      { p: "tt", tag: "صلصال_فوم", url: "https://www.tiktok.com/tag/صلصال_فوم" },
      { p: "ig", tag: "صلصال_فوم", url: "https://www.instagram.com/explore/tags/صلصال_فوم/" },
      { p: "fb", tag: "صلصال", url: "https://www.facebook.com/hashtag/صلصال" },
      { p: "yt", tag: "صلصال فوم للاطفال", url: "https://www.youtube.com/results?search_query=صلصال+فوم+للاطفال" },
    ],
    topics: [
      { k: "من فيسبوك وانستجرام", items: [
        { c: "6LSM", p: "ig", u: "https://www.instagram.com/reel/Dc3kuZQMv2s/", t: "صلصال آمن في البيت", d: "أسهل طريقة لعمل صلصال آمن للطفل بمكونات من المطبخ.", n: "دقيق + ملح + مية + زيت", a: "Julie Raafat" },
        { c: "FB2H", p: "ig", u: "https://www.instagram.com/reel/DgfuqTbO_o3/", t: "صلصال بمكونات بسيطة", d: "صلصال آمن بمكونات بسيطة، تعمليه في البيت في دقايق.", n: "دقيق + ملح + مية", a: "اختراع" },
        { c: "74KQ", p: "ig", u: "https://www.instagram.com/reel/DO8siW6k8k8/", t: "ليه اللعب بالصلصال مهم", d: "فوائد اللعب بالصلصال للطفل، وإنه مش تسلية بس.", n: "صلصال بألوان", a: "meme kidsactivities" },
        { c: "9GJM", p: "ig", u: "https://www.instagram.com/reel/DaiSoVBA0Jh/", t: "حروف بالصلصال", d: "تشكيل حروف بالصلصال: حرف مع كل كتلة، وربط الشكل بالصوت.", n: "صلصال + كارت حرف", a: "Salsal and Huroof" },
        { c: "ES88", p: "ig", u: "https://www.instagram.com/reel/De0O97FswjP/", t: "صلصال وحروف وأرقام", d: "حروف وأرقام بالصلصال في نشاط واحد، تشكيل وعدّ.", n: "صلصال + بطاقات", a: "سارا سبيس" },
      ] },
      { k: "اعمل الصلصال في البيت", items: [
        { c: "HHUK", p: "yt", u: "https://www.youtube.com/watch?v=F_H_qoaBQeY", t: "صلصال منزلي آمن", d: "طريقة عمل صلصال آمن للأطفال في البيت مع ريتا فضول.", n: "دقيق + ملح + مية + زيت", a: "سوبر ماما" },
        { c: "Y5H7", p: "yt", u: "https://www.youtube.com/watch?v=Nn7KCy1urdo", t: "صلصال من الملح والدقيق", d: "وصفة صلصال من الملح والدقيق سهلة وصحية.", n: "دقيق + ملح + مية", a: "Eman khaled" },
        { c: "CNRL", p: "tt", u: "https://www.tiktok.com/@om_khalid98/video/7650949474847690002", t: "صلصال اقتصادي وآمن", d: "صلصال منزلي اقتصادي وآمن وما بيلزقش في الإيد.", n: "دقيق + ملح + مية + زيت", a: "أم خالد" },
      ] },
      { k: "أشكال وبراويز", items: [
        { c: "5H6S", p: "yt", u: "https://www.youtube.com/watch?v=cD5Y9BEygjo", t: "٣ براويز بصلصال الفوم", d: "ثلاث براويز تتعلق في أوضة الطفل بصلصال الفوم.", n: "صلصال فوم + إطار كرتون", a: "Mommy's craft" },
        { c: "TQS3", p: "yt", u: "https://www.youtube.com/watch?v=Xe2H6P3JebU", t: "فازة بصلصال الفوم", d: "فازة من صلصال الفوم في دقايق.", n: "صلصال فوم + برطمان", a: "Mommy's craft" },
        { c: "RDEC", p: "yt", u: "https://www.youtube.com/watch?v=M3ItpxV98gc", t: "دبدوب بصلصال الفوم", d: "دبدوب كيوت من صلصال الفوم خطوة بخطوة.", n: "صلصال فوم بني + أبيض", a: "Mommy's craft" },
        { c: "P9TY", p: "yt", u: "https://www.youtube.com/watch?v=ENjKvtD5oAM", t: "بيت وورود وشخصية", d: "بيت وورود وشخصية ظريفة من الصلصال.", n: "صلصال بألوان", a: "Lollipop kids" },
        { c: "KTGT", p: "yt", u: "https://www.youtube.com/watch?v=8VcYwQEXSeg", t: "أشكال طبيعية بدون قوالب", d: "وردة وشمس وفراشة بدون قوالب وبدون خلط ألوان.", n: "صلصال بألوان", a: "معهد و روضة الإبداع" },
        { c: "44Y2", p: "yt", u: "https://www.youtube.com/watch?v=M5R3n_exLUM", t: "بطيخة بصلصال الفوم", d: "بطيخة من صلصال الفوم أو الإير دراي.", n: "صلصال فوم أحمر وأخضر", a: "دنيتي polymer clay" },
        { c: "6QRH", p: "yt", u: "https://www.youtube.com/watch?v=6Z_MSJyRUEk", t: "ألعاب الصلصال والأشكال", d: "ألعاب صلصال لتعلّم الأشكال والحيوانات.", n: "صلصال بألوان", a: "OMA TV" },
        { c: "2YLR", p: "tt", u: "https://www.tiktok.com/@create_and_learn/video/7698287804362657056", t: "تحدي ٣٠ فكرة", d: "أول فكرة من تحدي ٣٠ فكرة بصلصال الفوم.", n: "صلصال فوم بألوان", a: "اصنع وتعلم" },
        { c: "SWWN", p: "tt", u: "https://www.tiktok.com/@a5tra3/video/7392299396383247624", t: "أشكال بسيطة", d: "أشكال بسيطة وسهلة من صلصال الفوم.", n: "صلصال فوم بألوان", a: "اختراع" },
        { c: "NRDY", p: "tt", u: "https://www.tiktok.com/@nerveenramadan/video/7520870382996409617", t: "أفكار من صلصال الفوم", d: "أفكار إبداعية من صلصال الفوم بتخلّي اللعب وسيلة تعلّم.", n: "صلصال فوم بألوان", a: "Nerveen Ramadan" },
        { c: "YHSM", p: "tt", u: "https://www.tiktok.com/@clay_art25/video/7702148392339770631", t: "من كتلة لتحفة", d: "من شوية صلصال لتحفة فنية: تشكيل حر.", n: "صلصال بألوان", a: "clay_art25" },
      ] },
    ],
  },
];

export const ALL_ITEMS = [...SOCIAL_SECTIONS, ...CLAY_SECTIONS].flatMap((s) =>
  s.topics.flatMap((t) => t.items.map((i) => ({ ...i, section: s.title, topic: t.k })))
);

const BY_CODE = new Map(ALL_ITEMS.map((i) => [i.c, i]));

export function findByCode(raw) {
  const code = String(raw || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  return BY_CODE.get(code) || null;
}
