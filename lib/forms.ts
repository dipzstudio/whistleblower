import type { Field } from "@/components/Form";

type T = (en: string, bn: string) => string;

export const f = (t: T) => ({
  name: { name: "name", label: t("Your name", "আপনার নাম"), required: true, auto: "name" } as Field,
  phone: { name: "phone", label: t("Phone number", "ফোন নম্বর"), type: "tel", required: true, auto: "tel" } as Field,
  phoneOpt: { name: "phone", label: t("Phone number (optional)", "ফোন নম্বর (ঐচ্ছিক)"), type: "tel", auto: "tel" } as Field,
  email: { name: "email", label: t("Email (optional)", "ইমেল (ঐচ্ছিক)"), type: "email", auto: "email" } as Field,
  place: { name: "place", label: t("Town or village, and district", "শহর বা গ্রাম, এবং জেলা"), required: true } as Field,
  message: (label: string): Field => ({ name: "message", label, type: "textarea" }),
});

export const submitText = (t: T) => ({
  submit: t("Send", "পাঠান"),
  ok: t("Thank you. We have received it and a person from our team will contact you.", "ধন্যবাদ। আপনার বার্তা পেয়েছি, আমাদের দলের একজন আপনার সঙ্গে যোগাযোগ করবেন।"),
  err: t("Sorry, it could not be sent. Please try again or call us.", "দুঃখিত, পাঠানো যায়নি। আবার চেষ্টা করুন বা ফোন করুন।"),
});
