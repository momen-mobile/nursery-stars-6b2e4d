/* اسم البراند فى مكان واحد.
   القرار (٢٣ ديسمبر ٢٠٢٦): الوش العام اسمه «نجمة».
   أى تغيير للاسم = السطرين دول، وكل الشاشات بتقرا منهم. */
export const BRAND = "نجمة";
export const BRAND_EN = "Negma";

/** الاسم حسب اللغة: العربي «نجمة»، والإنجليزي «Negma». */
export function brand(isEn) {
  return isEn ? BRAND_EN : BRAND;
}
