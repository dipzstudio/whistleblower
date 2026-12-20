import { HI as HI0 } from "./hi";
import { HI_NEW } from "./hi-fund";
const HI: Record<string, string> = { ...HI0, ...HI_NEW };

export const langs = ["en", "bn", "hi"] as const;
export type Lang = (typeof langs)[number];
export const isLang = (l: string): l is Lang => (langs as readonly string[]).includes(l);

type Pair = { en: string; bn: string; hi: string };
export const pick = (p: Pair, l: Lang) => p[l];

// How each language is written in the language picker.
export const LANG_NAME: Record<Lang, string> = { en: "English", bn: "বাংলা", hi: "हिन्दी" };

// Inline text for pages: tr(lang, "English", "বাংলা"). Hindi is looked up from lib/hi.ts by the English text.
export const tr = (l: Lang, en: string, bn: string) => (l === "bn" ? bn : l === "hi" ? HI[en] ?? en : en);

export const ORG: Pair = { en: "Whistle Blower Association", bn: "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন", hi: "व्हिसल ब्लोअर एसोसिएशन" };

// Shared interface strings (header, footer, buttons, chat).
export const ui = {
  skip: { en: "Skip to content", bn: "মূল অংশে যান", hi: "मुख्य भाग पर जाएँ" },
  nav: {
    home: { en: "Home", bn: "হোম", hi: "होम" },
    work: { en: "What we do", bn: "আমাদের কাজ", hi: "हमारा काम" },
    help: { en: "Get help", bn: "সাহায্য চাই", hi: "मदद चाहिए" },
    adopt: { en: "Adoption", bn: "দত্তক", hi: "गोद लेना" },
    fundraise: { en: "Fundraise", bn: "তহবিল সংগ্রহ", hi: "धन संग्रह" },
    about: { en: "About us", bn: "আমাদের কথা", hi: "हमारे बारे में" },
    donate: { en: "Donate", bn: "দান করুন", hi: "दान करें" },
    signin: { en: "Sign in", bn: "লগ ইন", hi: "साइन इन" },
    account: { en: "My account", bn: "আমার অ্যাকাউন্ট", hi: "मेरा खाता" },
    menu: { en: "Menu", bn: "মেনু", hi: "मेन्यू" },
  },
  foot: {
    find: { en: "Find our office", bn: "আমাদের অফিস", hi: "हमारा कार्यालय" },
    childline: { en: "A child in danger? Childline 1098", bn: "শিশু বিপদে? চাইল্ডলাইন ১০৯৮", hi: "बच्चा खतरे में? चाइल्डलाइन 1098" },
    festival: { en: "Festival giving drives", bn: "উৎসবে দান কর্মসূচি", hi: "त्योहार दान अभियान" },
    volunteer: { en: "Volunteer", bn: "স্বেচ্ছাসেবক হন", hi: "स्वयंसेवक बनें" },
    contact: { en: "Contact", bn: "যোগাযোগ", hi: "संपर्क" },
    transparency: { en: "Accounts and registration", bn: "হিসাব ও নিবন্ধন", hi: "हिसाब-किताब और पंजीकरण" },
    faq: { en: "Questions", bn: "প্রশ্নোত্তর", hi: "प्रश्न" },
    tag: { en: "West Bengal · Children, families, community", bn: "পশ্চিমবঙ্গ · শিশু, পরিবার, সমাজ", hi: "पश्चिम बंगाल · बच्चे, परिवार, समाज" },
    all: { en: "All pages", bn: "সব পাতা", hi: "सभी पेज" },
  },
};

export const PHONE = "033 0000 0000"; // placeholder
export const EMAIL = "hello@example.org"; // placeholder
