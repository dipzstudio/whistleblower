import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import DonateForm from "@/components/DonateForm";
import AuthGuard from "@/components/AuthGuard";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Donate", "দান করুন") }; }

export default async function Donate({ params }: P) {
  const { lang, t, L } = await getLang(params);
  return (
    <section className="band">
      <div className="wrap split">
        <div className="c-5">
          <p className="kicker">{t("Donate", "দান করুন")}</p>
          <h1 style={{ fontSize: "clamp(2rem,4.2vw,3.2rem)" }}>{t("Give a child a steady month.", "একটি শিশুকে একটি নিশ্চিন্ত মাস দিন।")}</h1>
          <p className="lede">{t("A monthly gift lets us plan ahead. A single gift helps today. Both matter.", "মাসিক দান আমাদের আগে থেকে পরিকল্পনা করতে দেয়। একবারের দান আজ কাজে লাগে। দুটোই দরকার।")}</p>
          <ul className="rows" style={{ marginTop: "1.5rem" }}>
            {[["₹500", t("Meals for a child for a week", "একটি শিশুর এক সপ্তাহের খাবার")], ["₹1,500", t("Books and uniform for a year", "এক বছরের বই ও ইউনিফর্ম")], ["₹5,000", t("A month of shelter and care", "এক মাসের আশ্রয় ও যত্ন")]].map(([a, d]) => (
              <li key={a} style={{ gridTemplateColumns: "90px 1fr" }}><b>{a}</b><span>{d}</span></li>
            ))}
          </ul>
          <p className="small">{t("Sample figures to be replaced with real costs.", "নমুনা অঙ্ক, আসল খরচ দিয়ে বদলানো হবে।")}</p>
          <h3 style={{ marginTop: "2rem" }}>{t("Other ways to give", "দেওয়ার অন্য উপায়")}</h3>
          <ul className="ticks">
            <li>{t("UPI and QR code [to be added]", "UPI ও QR কোড [যোগ করা হবে]")}</li>
            <li>{t("Bank transfer or cheque [details to be added]", "ব্যাংক ট্রান্সফার বা চেক [বিবরণ যোগ করা হবে]")}</li>
            <li><Link href={L("/festival")}>{t("Food, clothes and supplies, through a festival drive", "উৎসব কর্মসূচির মাধ্যমে খাবার, জামাকাপড় ও সামগ্রী")}</Link></li>
            <li><Link href={L("/volunteer")}>{t("Your time, as a volunteer", "স্বেচ্ছাসেবক হিসেবে আপনার সময়")}</Link></li>
          </ul>
          <p className="small">{t("We never ask for donations in cash without a receipt, and we never ask for your card number or OTP by phone.", "রসিদ ছাড়া আমরা কখনও নগদ দান নিই না, আর ফোনে আপনার কার্ড নম্বর বা OTP কখনও চাই না।")}</p>
          <p className="small">
            {t("Tax receipts (80G), UPI and card payments will be added once registration and the payment gateway are set up. See ", "৮০জি কর-রসিদ, UPI ও কার্ড পেমেন্ট নিবন্ধন ও পেমেন্ট গেটওয়ে চালু হলে যোগ হবে। দেখুন ")}
            <Link href={L("/transparency")}>{t("accounts and registration", "হিসাব ও নিবন্ধন")}</Link>.
          </p>
        </div>
        <div className="c-6" style={{ gridColumn: "7 / span 6" }}>
          <AuthGuard lang={lang} why={t("Giving needs a free account, so your receipt and your giving history are always saved for you.", "দান করতে বিনামূল্যের অ্যাকাউন্ট লাগে, যাতে আপনার রসিদ ও দানের ইতিহাস সবসময় সংরক্ষিত থাকে।")}>
            <DonateForm lang={lang} />
          </AuthGuard>
        </div>
      </div>
    </section>
  );
}
