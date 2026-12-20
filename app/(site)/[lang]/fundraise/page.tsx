import { getLang, type P } from "@/lib/page";
import Link from "next/link";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Fundraise for someone in need", "অভাবীদের জন্য তহবিল সংগ্রহ") }; }

export default async function Fundraise({ params }: P) {
  const { t, L } = await getLang(params);
  const cases: [string, string][] = [
    [t("Medical treatment", "চিকিৎসা"), t("Surgery, long illness, medicines or hospital bills a family cannot meet.", "অস্ত্রোপচার, দীর্ঘ অসুখ, ওষুধ বা হাসপাতালের বিল, যা পরিবার মেটাতে পারে না।")],
    [t("A child’s education", "শিশুর পড়াশোনা"), t("School or college fees, books and exam costs, so a child does not have to drop out.", "স্কুল বা কলেজের ফি, বই ও পরীক্ষার খরচ, যাতে শিশুকে পড়া ছাড়তে না হয়।")],
    [t("Emergencies and disasters", "জরুরি অবস্থা ও দুর্যোগ"), t("A fire, flood, cyclone or sudden loss that leaves a family without a home or income.", "আগুন, বন্যা, ঘূর্ণিঝড় বা আকস্মিক ক্ষতি, যাতে পরিবার ঘর ও আয় হারায়।")],
    [t("Food and basic needs", "খাবার ও মৌলিক প্রয়োজন"), t("Help for people who have gone without food, clothing or shelter.", "যাঁরা খাবার, কাপড় বা মাথা গোঁজার ঠাঁই ছাড়া আছেন তাঁদের সাহায্য।")],
  ];
  const process: [string, string][] = [
    [t("Sign in", "লগ ইন করুন"), t("Use your free account, or create one in a minute. It keeps every fundraiser honest and traceable.", "আপনার বিনামূল্যের অ্যাকাউন্টে ঢুকুন, বা এক মিনিটে খুলে নিন। এতে প্রতিটি তহবিল সৎ ও যাচাইযোগ্য থাকে।")],
    [t("Tell the story", "কাহিনি বলুন"), t("Four short steps: what it is for, who needs help and how much, your story, and a final check.", "চারটি ছোট ধাপ: কীসের জন্য, কার সাহায্য ও কত টাকা, আপনার কাহিনি, আর শেষ দেখে নেওয়া।")],
    [t("Get your QR code", "QR কোড পান"), t("You get a QR code and a link to a donation page. Anyone who scans it can give.", "আপনি একটি QR কোড ও দানের পাতার লিংক পাবেন। যিনি স্ক্যান করবেন তিনিই দিতে পারবেন।")],
    [t("Share in one tap", "এক ট্যাপে শেয়ার"), t("Post it on Facebook, Instagram, X or WhatsApp with a ready message. We verify the case and add a Verified badge.", "তৈরি বার্তাসহ ফেসবুক, ইনস্টাগ্রাম, X বা হোয়াটসঅ্যাপে পোস্ট করুন। আমরা ঘটনাটি যাচাই করে “যাচাইকৃত” চিহ্ন দিই।")],
  ];
  return (
    <>
      <section className="band">
        <div className="wrap split">
          <div className="c-7">
            <p className="kicker">{t("Fundraise", "তহবিল সংগ্রহ")}</p>
            <h1>{t("Help someone raise money, the honest way.", "সৎভাবে কারও জন্য টাকা তুলতে সাহায্য করুন।")}</h1>
            <p className="lede">{t("When a family faces a cost it cannot meet, strangers are often willing to help, if they can trust the appeal. We make that trust possible by checking every case before it goes public.", "কোনো পরিবার সামলাতে না পারা খরচের মুখে পড়লে অচেনা মানুষও সাহায্য করতে চান, যদি আবেদনটিতে ভরসা রাখতে পারেন। জনসমক্ষে আনার আগে প্রতিটি ঘটনা যাচাই করে আমরা সেই ভরসা তৈরি করি।")}</p>
            <p style={{ marginTop: "1.4rem" }}><Link className="btn donate" href={L("/fundraise/start")}>{t("Start a fundraiser", "তহবিল শুরু করুন")}</Link></p>
            <p className="small">{t("Free to start. You will be asked to sign in first.", "শুরু করা বিনামূল্যে। আগে লগ ইন করতে হবে।")}</p>
          </div>
          <div className="c-5"><Pic name="fundraise" alt={t("A donation jar with coins and a heart", "মুদ্রা ও হৃদয়ের ছবি-সহ দানের বয়াম")} /></div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div className="c-5">
            <h2>{t("Who we raise funds for", "কাদের জন্য আমরা তহবিল তুলি")}</h2>
            <ul className="rows">{cases.map(([h, d]) => (<li key={h} style={{ gridTemplateColumns: "1fr" }}><h3>{h}</h3><p>{d}</p></li>))}</ul>
          </div>
          <div className="c-6" style={{ gridColumn: "7 / span 6" }}>
            <h2>{t("How it works", "কীভাবে হয়")}</h2>
            <ol className="steps">{process.map(([h, d], i) => (<li key={i}><b>{h}.</b> {d}</li>))}</ol>
          </div>
        </div>
      </section>
      <section className="band tint">
        <div className="wrap" style={{ textAlign: "center" }}>
          <h2>{t("Ready? It takes about five minutes.", "তৈরি? পাঁচ মিনিটের মতো লাগবে।")}</h2>
          <p style={{ marginInline: "auto" }}>{t("Never share bank details, passwords or OTPs on this site. People give to the QR code and the page we create for you.", "এই সাইটে ব্যাংকের তথ্য, পাসওয়ার্ড বা OTP কখনও দেবেন না। মানুষ আপনার QR কোড ও আমাদের তৈরি পাতাতেই দান করেন।")}</p>
          <Link className="btn donate" href={L("/fundraise/start")}>{t("Start a fundraiser", "তহবিল শুরু করুন")}</Link>
        </div>
      </section>
    </>
  );
}
