/* قاموس الترجمة كله في مكان واحد: الواجهة، محتوى content.js، وأنشطة practical.js.
   المفاتيح هي النصوص العربية بالحرف، فمفيش مفتاح مخترع ولا نص عربي بيتوه. */
import UI from "./i18n.dict.ui.js";
import CONTENT from "./i18n.dict.content.js";
import PRACTICAL from "./i18n.dict.practical.js";

const EN = { ...CONTENT, ...PRACTICAL, ...UI };

export default EN;
