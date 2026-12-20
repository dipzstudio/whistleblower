import { getLang, type P } from "@/lib/page";
import CampaignView from "@/components/CampaignView";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Support a fundraiser", "একটি তহবিলে সাহায্য করুন"), robots: { index: false } }; }

export default async function Give({ params }: P) {
  const { lang } = await getLang(params);
  return <CampaignView lang={lang} />;
}
