import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import { ContactInfo } from "@/components/Live";
import Form from "@/components/Form";
import FormPage from "@/components/FormPage";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Contact", "যোগাযোগ") }; }

export default async function Contact({ params }: P) {
  const { t, lang } = await getLang(params);
  const x = f(t);
  return (
    <FormPage
      kicker={t("Contact", "যোগাযোগ")}
      title={t("Write to us, or call.", "লিখুন, বা ফোন করুন।")}
      lede={t("We answer in Bangla, Hindi and English.", "আমরা বাংলা, হিন্দি ও ইংরেজিতে উত্তর দিই।")}
      aside={<ContactInfo lang={lang} none={t("Office address and hours to be added.", "অফিসের ঠিকানা ও সময় পরে যোগ হবে।")} />}
    >
      <Form endpoint="/api/submit" extra={{ type: "contact" }} {...submitText(t)} fields={[x.name, x.phoneOpt, x.email, x.message(t("Your message", "আপনার বার্তা"))]} />
    </FormPage>
  );
}
