import type { Lang } from "./i18n";
// Inline text for the account and fundraiser screens: t3(lang)("English", "বাংলা", "हिन्दी").
export const t3 = (l: Lang) => (en: string, bn: string, hi: string) => (l === "bn" ? bn : l === "hi" ? hi : en);
export const rupees = (n: number) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const CAT_ICON: Record<string, string> = {
  medical: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 8v8 M8 12h8",
  education: "M4 5.5A1.5 1.5 0 0 1 5.5 4H20v14H5.5A1.5 1.5 0 0 0 4 19.5z M4 19.5A1.5 1.5 0 0 0 5.5 21H20",
  emergency: "M12 3 2.5 20h19z M12 10v4 M12 17v.4",
  basic: "M3 11 12 3l9 8 M5 10v10h14V10 M10 20v-5h4v5",
  other: "M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z",
};
export const catName = (l: Lang, c: string) => {
  const t = t3(l);
  return ({
    medical: t("Medical treatment", "চিকিৎসা", "इलाज"),
    education: t("Education", "পড়াশোনা", "पढ़ाई"),
    emergency: t("Emergency or disaster", "জরুরি অবস্থা বা দুর্যোগ", "आपातकाल या आपदा"),
    basic: t("Food and basic needs", "খাবার ও মৌলিক প্রয়োজন", "भोजन और बुनियादी ज़रूरतें"),
    other: t("Something else", "অন্য কিছু", "कुछ और"),
  } as Record<string, string>)[c] || c;
};
