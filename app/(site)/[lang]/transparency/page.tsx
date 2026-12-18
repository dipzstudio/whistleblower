import { getLang, type P } from "@/lib/page";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Accounts and registration", "হিসাব ও নিবন্ধন") }; }

export default async function Transparency({ params }: P) {
  const { t } = await getLang(params);
  const rows: [string, string][] = [
    [t("Registered as", "নিবন্ধিত"), t("[Society / Trust, registration number, year]", "[সোসাইটি / ট্রাস্ট, নিবন্ধন নম্বর, সাল]")],
    [t("Tax exemption (80G / 12A)", "কর ছাড় (৮০জি / ১২এ)"), t("[Numbers and validity dates]", "[নম্বর ও মেয়াদ]")],
    [t("PAN", "প্যান"), t("[PAN]", "[প্যান]")],
    [t("Foreign contribution (FCRA)", "বিদেশি অনুদান (FCRA)"), t("[If applicable]", "[প্রযোজ্য হলে]")],
    [t("Audited accounts", "অডিট করা হিসাব"), t("[Yearly PDF downloads]", "[বছরওয়ারি পিডিএফ]")],
    [t("Annual report", "বার্ষিক প্রতিবেদন"), t("[Yearly PDF downloads]", "[বছরওয়ারি পিডিএফ]")],
    [t("Governing board", "পরিচালন সমিতি"), t("[Names and roles]", "[নাম ও দায়িত্ব]")],
    [t("Child protection policy", "শিশু সুরক্ষা নীতি"), t("[Document]", "[নথি]")],
  ];
  return (
    <section className="band">
      <div className="wrap">
        <p className="kicker">{t("Transparency", "স্বচ্ছতা")}</p>
        <h1>{t("Accounts and registration", "হিসাব ও নিবন্ধন")}</h1>
        <p className="lede">{t("Donors have a right to know who we are and where the money goes. These details will be filled in by the association before launch.", "দাতাদের জানার অধিকার আছে আমরা কারা আর টাকা কোথায় যায়। চালুর আগে সংস্থা এই তথ্যগুলি বসাবে।")}</p>
        <ul className="rows" style={{ marginTop: "2rem" }}>
          {rows.map(([k, v]) => (<li key={k}><h3>{k}</h3><p>{v}</p></li>))}
        </ul>
      </div>
    </section>
  );
}
