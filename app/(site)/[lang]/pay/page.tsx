import { getLang, type P } from "@/lib/page";
import PayView from "@/components/PayView";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Payment", "পেমেন্ট"), robots: { index: false } }; }

export default async function Pay({ params }: P) {
  const { lang } = await getLang(params);
  return <PayView lang={lang} />;
}
