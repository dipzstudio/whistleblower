import { getLang, type P } from "@/lib/page";
import StartFundraiser from "@/components/StartFundraiser";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Start a fundraiser", "তহবিল শুরু করুন"), robots: { index: false } }; }

export default async function Start({ params }: P) {
  const { lang, t } = await getLang(params);
  return (
    <section className="band">
      <div className="wrap fr-wrap">
        <p className="kicker">{t("Start a fundraiser", "তহবিল শুরু করুন")}</p>
        <StartFundraiser lang={lang} />
      </div>
    </section>
  );
}
