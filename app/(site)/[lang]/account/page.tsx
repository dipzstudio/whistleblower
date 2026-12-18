import { getLang, type P } from "@/lib/page";
import AccountView from "@/components/AccountView";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("My account", "আমার অ্যাকাউন্ট"), robots: { index: false } }; }

export default async function Account({ params }: P) {
  const { lang } = await getLang(params);
  return <AccountView lang={lang} />;
}
