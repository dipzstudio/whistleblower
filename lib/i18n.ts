export const langs = ["en", "bn"] as const;
export type Lang = (typeof langs)[number];
export const isLang = (l: string): l is Lang => (langs as readonly string[]).includes(l);

type Pair = { en: string; bn: string };
export const pick = (p: Pair, l: Lang) => p[l];

export const ORG: Pair = { en: "Whistle Blower Association", bn: "হুইসেল ব্লোয়ার অ্যাসোসিয়েশন" };

// Shared interface strings (header, footer, buttons, chat).
export const ui = {
  skip: { en: "Skip to content", bn: "মূল অংশে যান" },
  nav: {
    home: { en: "Home", bn: "হোম" },
    work: { en: "What we do", bn: "আমাদের কাজ" },
    help: { en: "Get help", bn: "সাহায্য চাই" },
    adopt: { en: "Adoption", bn: "দত্তক" },
    fundraise: { en: "Fundraise", bn: "তহবিল সংগ্রহ" },
    about: { en: "About us", bn: "আমাদের কথা" },
    donate: { en: "Donate", bn: "দান করুন" },
    signin: { en: "Sign in", bn: "লগ ইন" },
    account: { en: "My account", bn: "আমার অ্যাকাউন্ট" },
    menu: { en: "Menu", bn: "মেনু" },
    otherLang: { en: "বাংলা", bn: "English" },
  },
  foot: {
    find: { en: "Find our office", bn: "আমাদের অফিস" },
    help: { en: "Need help?", bn: "সাহায্য চান?" },
    childline: { en: "A child in danger? Childline 1098", bn: "শিশু বিপদে? চাইল্ডলাইন ১০৯৮" },
    more: { en: "Also", bn: "আরও" },
    festival: { en: "Festival giving drives", bn: "উৎসবে দান কর্মসূচি" },
    volunteer: { en: "Volunteer", bn: "স্বেচ্ছাসেবক হন" },
    contact: { en: "Contact", bn: "যোগাযোগ" },
    transparency: { en: "Accounts and registration", bn: "হিসাব ও নিবন্ধন" },
    faq: { en: "Questions", bn: "প্রশ্নোত্তর" },
    address: { en: "Office address to be added", bn: "অফিসের ঠিকানা এখানে বসবে" },
    draft: {
      en: "Draft site. Text, numbers and photographs are placeholders.",
      bn: "এটি খসড়া সাইট। লেখা, সংখ্যা ও ছবি সবই নমুনা।",
    },
  },
  chat: {
    open: { en: "Ask me", bn: "জিজ্ঞাসা করুন" },
    title: { en: "Ask us anything", bn: "যা জানতে চান, জিজ্ঞাসা করুন" },
    sub: {
      en: "Automated answers from this website. For anything urgent, call us.",
      bn: "এই ওয়েবসাইটের তথ্য থেকে স্বয়ংক্রিয় উত্তর। জরুরি হলে ফোন করুন।",
    },
    placeholder: { en: "Type your question", bn: "আপনার প্রশ্ন লিখুন" },
    send: { en: "Send", bn: "পাঠান" },
    close: { en: "Close", bn: "বন্ধ করুন" },
    thinking: { en: "Looking it up…", bn: "খুঁজে দেখছি…" },
    error: { en: "Sorry, something went wrong. Please call us.", bn: "দুঃখিত, কিছু একটা সমস্যা হয়েছে। অনুগ্রহ করে ফোন করুন।" },
    hello: {
      en: "Hello. I can help with getting help, adoption, donations, fundraising, volunteering and your account. What would you like to know?",
      bn: "নমস্কার। সাহায্য চাওয়া, দত্তক, দান, তহবিল সংগ্রহ, স্বেচ্ছাসেবা বা আপনার অ্যাকাউন্ট নিয়ে আমি সাহায্য করতে পারি। কী জানতে চান?",
    },
    suggestions: [
      { en: "How do I donate?", bn: "কীভাবে দান করব?" },
      { en: "How does adoption work?", bn: "দত্তক নেওয়ার নিয়ম কী?" },
      { en: "I need help for a child", bn: "একটি শিশুর জন্য সাহায্য চাই" },
    ],
  },
};

export const PHONE = "033 0000 0000"; // placeholder
export const EMAIL = "hello@example.org"; // placeholder
