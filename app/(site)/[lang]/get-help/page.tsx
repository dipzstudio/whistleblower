import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import { PHONE } from "@/lib/i18n";
import { LiveText } from "@/components/Live";
import Form from "@/components/Form";
import FormPage from "@/components/FormPage";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Get help", "সাহায্য চাই") }; }

export default async function GetHelp({ params }: P) {
  const { t, lang } = await getLang(params);
  const x = f(t);
  return (
    <FormPage
      kicker={t("Get help", "সাহায্য চাই")}
      title={t("Tell us what is happening.", "কী হচ্ছে, আমাদের জানান।")}
      lede={t("Shelter, treatment, food, schooling. Write in English, Bangla or Hindi. A person, not a machine, will call you back.", "আশ্রয়, চিকিৎসা, খাবার, স্কুল। বাংলা, হিন্দি বা ইংরেজিতে লিখুন। একজন মানুষ, যন্ত্র নয়, আপনাকে ফোন করবেন।")}
      aside={
        <>
          <div className="warn">
            <b>{t("If a child is in danger right now,", "কোনো শিশু এখনই বিপদে থাকলে,")}</b>{" "}
            <LiveText text={lang === "hi" ? `पहले चाइल्डलाइन 1098 या पुलिस 112 को फ़ोन करें, फिर हमें ${PHONE} पर।` : t(`call Childline 1098 or police 112 first, then us on ${PHONE}.`, `আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন, তারপর আমাদের ${PHONE}-এ।`)} />
          </div>
          <h3 style={{ marginTop: "2rem" }}>{t("What happens next", "এরপর কী হয়")}</h3>
          <ol className="steps">
            <li>{t("We read your message the same day.", "আমরা একই দিনে আপনার বার্তা পড়ি।")}</li>
            <li>{t("A person calls you to understand the situation.", "পরিস্থিতি বুঝতে একজন মানুষ আপনাকে ফোন করেন।")}</li>
            <li>{t("We tell you honestly what we can do, and who else can help if it is not us.", "আমরা কী করতে পারি, না পারলে আর কে সাহায্য করতে পারেন, তা সৎভাবে জানাই।")}</li>
          </ol>
          <p className="small">{t("[Response times to be confirmed by the association.]", "[সাড়া দেওয়ার সময় সংস্থা নিশ্চিত করবে।]")}</p>
        </>
      }
    >
      <Form
        endpoint="/api/submit"
        extra={{ type: "help" }}
        {...submitText(t)}
        fields={[
          x.name, x.phone, x.place,
          { name: "need", label: t("What do you need?", "কী সাহায্য দরকার?"), type: "select", required: true, options: [
            { v: "shelter", l: t("Shelter for a child", "শিশুর আশ্রয়") },
            { v: "health", l: t("Medical help", "চিকিৎসার সাহায্য") },
            { v: "food", l: t("Food", "খাবার") },
            { v: "education", l: t("Schooling", "স্কুলের খরচ ও পড়াশোনা") },
            { v: "other", l: t("Something else", "অন্য কিছু") },
          ] },
          x.message(t("Tell us more", "আরও বলুন")),
        ]}
      />
      <p className="small">{t("We use these details only to help you. We do not share them.", "এই তথ্য শুধু আপনাকে সাহায্য করতেই ব্যবহার করি। কাউকে দিই না।")}</p>
    </FormPage>
  );
}
