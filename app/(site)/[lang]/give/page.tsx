import { getLang, type P } from "@/lib/page";
import GoPay from "@/components/GoPay";

export const metadata = { robots: { index: false } };

export default async function Give({ params }: P) {
  const { lang } = await getLang(params);
  return <GoPay lang={lang} />;
}
