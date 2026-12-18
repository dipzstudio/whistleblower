import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import Form from "@/components/Form";
import FormPage from "@/components/FormPage";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Volunteer", "স্বেচ্ছাসেবক হন") }; }

export default async function Volunteer({ params }: P) {
  const { t } = await getLang(params);
  const x = f(t);
  return (
    <FormPage
      kicker={t("Volunteer", "স্বেচ্ছাসেবক")}
      title={t("A few hours can change a week for a child.", "কয়েক ঘণ্টা একটি শিশুর পুরো সপ্তাহ বদলে দিতে পারে।")}
      lede={t("You must be 18 or older. Because we work with children, every volunteer is introduced to the team and never left alone with a child.", "বয়স ১৮ বা তার বেশি হতে হবে। আমরা শিশুদের নিয়ে কাজ করি বলে প্রতিটি স্বেচ্ছাসেবকের সঙ্গে দলের পরিচয় করানো হয়, আর কাউকে শিশুর সঙ্গে একা রাখা হয় না।")}
    >
      <Form endpoint="/api/submit" extra={{ type: "volunteer" }} {...submitText(t)} fields={[
        x.name, x.phone, x.email, x.place,
        { name: "how", label: t("How would you like to help?", "কীভাবে সাহায্য করতে চান?"), type: "multi", required: true, options: [
          { v: "teach", l: t("Teaching", "পড়ানো") }, { v: "health", l: t("Health or first aid", "স্বাস্থ্য বা প্রাথমিক চিকিৎসা") },
          { v: "cook", l: t("Cooking or food", "রান্না বা খাবার") }, { v: "drive", l: t("Transport", "যাতায়াত") },
          { v: "office", l: t("Paperwork or computers", "কাগজের কাজ বা কম্পিউটার") }, { v: "other", l: t("Something else", "অন্য কিছু") } ] },
        x.message(t("When are you free?", "কখন সময় পাবেন?")),
      ]} />
    </FormPage>
  );
}
