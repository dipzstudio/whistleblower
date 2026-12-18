import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import Form from "@/components/Form";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Fundraise for someone in need", "অভাবীদের জন্য তহবিল সংগ্রহ") }; }

export default async function Fundraise({ params }: P) {
  const { t } = await getLang(params);
  const x = f(t);
  const cases: [string, string][] = [
    [t("Medical treatment", "চিকিৎসা"), t("Surgery, long illness, medicines or hospital bills a family cannot meet.", "অস্ত্রোপচার, দীর্ঘ অসুখ, ওষুধ বা হাসপাতালের বিল, যা পরিবার মেটাতে পারে না।")],
    [t("A child’s education", "শিশুর পড়াশোনা"), t("School or college fees, books and exam costs, so a child does not have to drop out.", "স্কুল বা কলেজের ফি, বই ও পরীক্ষার খরচ, যাতে শিশুকে পড়া ছাড়তে না হয়।")],
    [t("Emergencies and disasters", "জরুরি অবস্থা ও দুর্যোগ"), t("A fire, flood, cyclone or sudden loss that leaves a family without a home or income.", "আগুন, বন্যা, ঘূর্ণিঝড় বা আকস্মিক ক্ষতি, যাতে পরিবার ঘর ও আয় হারায়।")],
    [t("Food and basic needs", "খাবার ও মৌলিক প্রয়োজন"), t("Help for people who have gone without food, clothing or shelter.", "যাঁরা খাবার, কাপড় বা মাথা গোঁজার ঠাঁই ছাড়া আছেন তাঁদের সাহায্য।")],
  ];
  const process: [string, string][] = [
    [t("You tell us", "আপনি আমাদের জানান"), t("Send the details below: who needs help, what happened, and about how much is needed.", "নিচে বিবরণ পাঠান: কার সাহায্য দরকার, কী হয়েছে, আর আনুমানিক কত টাকা লাগবে।")],
    [t("We verify", "আমরা যাচাই করি"), t("Our team calls, visits the family where possible, and checks documents such as ID, medical reports and estimates.", "আমাদের দল ফোন করে, সম্ভব হলে পরিবারের কাছে গিয়ে দেখা করে এবং পরিচয়পত্র, চিকিৎসার রিপোর্ট ও খরচের হিসাবের মতো কাগজ যাচাই করে।")],
    [t("We publish", "আমরা প্রকাশ করি"), t("A verified case is shared on this website and with our supporters, with the family’s consent.", "যাচাই হওয়া ঘটনাটি পরিবারের সম্মতিতে এই ওয়েবসাইটে ও আমাদের সমর্থকদের মধ্যে প্রকাশ করা হয়।")],
    [t("Money goes to the real cost", "টাকা যায় আসল খরচে"), t("Where possible, money is paid straight to the hospital, school or supplier, and the donors are told how it was used. [Final process to be confirmed by the association.]", "যতদূর সম্ভব টাকা সরাসরি হাসপাতাল, স্কুল বা সরবরাহকারীকে দেওয়া হয়, আর দাতাদের জানানো হয় কীভাবে ব্যবহার হল। [চূড়ান্ত প্রক্রিয়া সংস্থা নিশ্চিত করবে।]")],
  ];
  return (
    <>
      <section className="band">
        <div className="wrap split">
          <div className="c-7">
            <p className="kicker">{t("Fundraise", "তহবিল সংগ্রহ")}</p>
            <h1>{t("Help someone raise money, the honest way.", "সৎভাবে কারও জন্য টাকা তুলতে সাহায্য করুন।")}</h1>
            <p className="lede">{t("When a family faces a cost it cannot meet, strangers are often willing to help, if they can trust the appeal. We make that trust possible by checking every case before it goes public.", "কোনো পরিবার সামলাতে না পারা খরচের মুখে পড়লে অচেনা মানুষও সাহায্য করতে চান, যদি আবেদনটিতে ভরসা রাখতে পারেন। জনসমক্ষে আনার আগে প্রতিটি ঘটনা যাচাই করে আমরা সেই ভরসা তৈরি করি।")}</p>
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
        <div className="wrap split">
          <div className="c-5">
            <h2>{t("Tell us about the case", "ঘটনাটি আমাদের জানান")}</h2>
            <p>{t("Please be honest and specific. We will ask for documents later, never in this form.", "অনুগ্রহ করে সত্যি ও নির্দিষ্টভাবে লিখুন। কাগজপত্র আমরা পরে চাইব, এই ফর্মে নয়।")}</p>
            <p className="note">{t("Never send bank details, passwords or OTPs through this form.", "এই ফর্মে ব্যাংকের তথ্য, পাসওয়ার্ড বা OTP কখনও পাঠাবেন না।")}</p>
          </div>
          <div className="c-6" style={{ gridColumn: "7 / span 6" }}>
            <Form endpoint="/api/submit" extra={{ type: "fundraise" }} {...submitText(t)} fields={[
              x.name, x.phone, x.place,
              { name: "kind", label: t("Type of need", "প্রয়োজনের ধরন"), type: "select", required: true, options: [
                { v: "medical", l: t("Medical treatment", "চিকিৎসা") }, { v: "education", l: t("Education", "পড়াশোনা") },
                { v: "emergency", l: t("Emergency or disaster", "জরুরি অবস্থা বা দুর্যোগ") }, { v: "basic", l: t("Food and basic needs", "খাবার ও মৌলিক প্রয়োজন") } ] },
              { name: "for", label: t("Who needs the money?", "কার জন্য টাকা দরকার?"), required: true },
              { name: "amount", label: t("About how much is needed (₹)", "আনুমানিক কত টাকা দরকার (₹)") },
              { name: "story", label: t("What happened, and what is the money for?", "কী হয়েছে, আর টাকা কীসের জন্য?"), type: "textarea", required: true },
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
