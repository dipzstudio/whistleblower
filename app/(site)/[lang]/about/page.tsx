import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("About us", "আমাদের কথা") }; }

export default async function About({ params }: P) {
  const { t, L } = await getLang(params);
  const values: [string, string][] = [
    [t("Child first", "শিশুই আগে"), t("Safety, dignity and a chance to grow come before everything else.", "নিরাপত্তা, মর্যাদা ও বেড়ে ওঠার সুযোগ সবকিছুর আগে।")],
    [t("Lawful", "আইনসম্মত"), t("We work within child protection and adoption law, and with the government’s official systems.", "আমরা শিশু সুরক্ষা ও দত্তক আইন এবং সরকারি ব্যবস্থার মধ্যে থেকে কাজ করি।")],
    [t("Transparent", "স্বচ্ছ"), t("Receipts for every gift, published accounts, and honest reporting, even when results are slow.", "প্রতিটি দানের রসিদ, প্রকাশিত হিসাব, আর ধীরগতির ফলেও সৎ প্রতিবেদন।")],
    [t("Respectful", "সম্মানজনক"), t("People we help are partners, not subjects. We ask before we photograph, and listen before we act.", "যাঁদের সাহায্য করি তাঁরা সঙ্গী, দেখানোর বিষয় নয়। ছবি তোলার আগে অনুমতি চাই, কাজের আগে শুনি।")],
  ];
  return (
    <>
      <section className="band">
        <div className="wrap split">
          <div className="c-8">
            <p className="kicker">{t("About us", "আমাদের কথা")}</p>
            <h1>{t("A small association with a simple belief.", "একটি ছোট সংস্থা, একটি সহজ বিশ্বাস।")}</h1>
            <p className="lede">{t("Every child deserves safety, food, health and school, and every community has people willing to help if they know how. We connect the two.", "প্রতিটি শিশুর নিরাপত্তা, খাবার, স্বাস্থ্য ও স্কুল পাওয়ার অধিকার আছে, আর প্রতিটি সমাজে এমন মানুষ আছেন যাঁরা কীভাবে সাহায্য করবেন জানলে এগিয়ে আসবেন। আমরা এই দুইকে জুড়ি।")}</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-6">
            <h2>{t("Our story", "আমাদের গল্প")}</h2>
            <p>{t("[To be written by the association: when and why it began, the founders, the first children it sheltered, and how it has grown.]", "[সংস্থা লিখবে: কবে ও কেন শুরু, প্রতিষ্ঠাতারা, প্রথম যে শিশুদের আশ্রয় দিয়েছিল, আর কীভাবে বেড়েছে।]")}</p>
            <h2 style={{ marginTop: "2rem" }}>{t("Why “Whistle Blower”", "কেন “হুইসেল ব্লোয়ার”")}</h2>
            <p>{t("[To be written by the association: the meaning of the name, and the idea of speaking up for children who cannot.]", "[সংস্থা লিখবে: নামের অর্থ, এবং যে শিশুরা নিজে বলতে পারে না তাদের হয়ে কথা বলার ভাবনা।]")}</p>
          </div>
          <div className="c-5" style={{ gridColumn: "8 / span 5" }}>
            <Pic name="team" alt={t("Our team and volunteers", "আমাদের দল ও স্বেচ্ছাসেবকরা")} />
          </div>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap split">
          <div className="c-4">
            <p className="kicker">{t("What guides us", "যা আমাদের পথ দেখায়")}</p>
            <h2>{t("Four values.", "চারটি মূল্যবোধ।")}</h2>
          </div>
          <ul className="rows c-8" style={{ gridColumn: "span 8" }}>
            {values.map(([h, d]) => (<li key={h} style={{ gridTemplateColumns: "180px 1fr" }}><h3>{h}</h3><p>{d}</p></li>))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-4">
            <p className="kicker">{t("Who we are", "আমরা কারা")}</p>
            <h2>{t("People", "মানুষজন")}</h2>
          </div>
          <div className="c-8" style={{ gridColumn: "span 8" }}>
            <p>{t("[To be filled in: the governing board, the managers, caregivers, social workers and key volunteers, with a photo and a line each (with consent).]", "[পূরণ করা হবে: পরিচালন সমিতি, ম্যানেজার, যত্নকর্মী, সমাজকর্মী ও মূল স্বেচ্ছাসেবকদের ছবি ও এক লাইনের পরিচয় (সম্মতি নিয়ে)।]")}</p>
            <p><Link href={L("/transparency")}>{t("See registration and accounts →", "নিবন্ধন ও হিসাব দেখুন →")}</Link></p>
          </div>
        </div>
      </section>
    </>
  );
}
