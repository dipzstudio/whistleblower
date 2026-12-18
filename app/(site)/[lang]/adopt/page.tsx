import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import Form from "@/components/Form";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Adopt a child", "দত্তক নিন") }; }

export default async function Adopt({ params }: P) {
  const { t } = await getLang(params);
  const x = f(t);
  const steps: [string, string][] = [
    [t("Talk to us", "আমাদের সঙ্গে কথা বলুন"), t("Send the enquiry form below. A member of our team calls you, listens to your situation, and explains what adoption involves, how long it can take, and what to expect.", "নিচের অনুসন্ধান ফর্মটি পাঠান। আমাদের দলের একজন আপনাকে ফোন করে আপনার কথা শোনেন এবং দত্তকে কী কী লাগে, কত সময় লাগতে পারে ও কী আশা করা উচিত, তা বুঝিয়ে বলেন।")],
    [t("Register on the official system", "সরকারি ব্যবস্থায় নিবন্ধন"), t("Prospective parents register with the government’s Central Adoption Resource Authority (CARA) through its CARINGS portal. We help you fill it in correctly and upload the right documents.", "ভাবী অভিভাবকরা সরকারের কেন্দ্রীয় দত্তক সংস্থান কর্তৃপক্ষ (CARA)-র CARINGS পোর্টালে নিবন্ধন করেন। সঠিকভাবে ফর্ম পূরণ ও ঠিক কাগজ আপলোড করতে আমরা সাহায্য করি।")],
    [t("Home study", "পারিবারিক মূল্যায়ন"), t("A trained social worker meets your family at home. The purpose is to make sure the child will be safe, loved and well cared for. It is a conversation, not an examination.", "একজন প্রশিক্ষিত সমাজকর্মী আপনার বাড়িতে এসে পরিবারের সঙ্গে দেখা করেন, যাতে নিশ্চিত হওয়া যায় শিশুটি নিরাপদ, আদরে ও যত্নে থাকবে। এটি আলাপ, কোনো পরীক্ষা নয়।")],
    [t("Matching", "শিশুর সঙ্গে মিলন"), t("Through the official process, a legally free child is referred to you, and you spend time together before deciding. The child’s wellbeing guides every step.", "সরকারি প্রক্রিয়ার মাধ্যমে আইনত দত্তকযোগ্য একটি শিশুর তথ্য আপনাকে দেওয়া হয়, এবং সিদ্ধান্তের আগে আপনারা একসঙ্গে সময় কাটান। প্রতিটি ধাপে শিশুর মঙ্গলই মূল বিবেচনা।")],
    [t("Court order", "আদালতের আদেশ"), t("The adoption is made legal by a court order. We help with the petition and hearings.", "আদালতের আদেশে দত্তক আইনত বৈধ হয়। আবেদন ও শুনানিতে আমরা সাহায্য করি।")],
    [t("After adoption", "দত্তকের পরে"), t("There are follow-up visits for the period the rules require. We stay in touch to help the child and family settle in.", "নিয়ম অনুযায়ী নির্দিষ্ট সময় ধরে ফলো-আপ পরিদর্শন হয়। শিশু ও পরিবারকে মানিয়ে নিতে আমরা যোগাযোগ রাখি।")],
  ];
  const who = [
    t("Married couples, with the consent of both partners, and single people, can apply under the rules.", "বিবাহিত দম্পতি (দুজনের সম্মতিতে) এবং অবিবাহিত বা একক অভিভাবকরা নিয়ম অনুযায়ী আবেদন করতে পারেন।"),
    t("Parents should be physically, mentally and emotionally stable, and financially able to raise a child.", "অভিভাবকদের শারীরিক, মানসিক ও আবেগের দিক থেকে স্থিতিশীল এবং শিশুকে বড় করার আর্থিক সামর্থ্য থাকতে হবে।"),
    t("There are age and other rules that depend on the child’s age and the applicants’ circumstances. We will explain which apply to you.", "শিশুর বয়স ও আবেদনকারীর পরিস্থিতি অনুযায়ী বয়স-সহ কিছু নিয়ম আছে। আপনার ক্ষেত্রে কোনটি প্রযোজ্য, আমরা বুঝিয়ে দেব।"),
  ];
  const docs = [
    t("Identity and address proof, such as Aadhaar and PAN", "পরিচয় ও ঠিকানার প্রমাণ, যেমন আধার ও প্যান"),
    t("Proof of income", "আয়ের প্রমাণ"),
    t("Marriage certificate, for married couples", "বিবাহের শংসাপত্র (বিবাহিতদের জন্য)"),
    t("Medical fitness certificates", "শারীরিক সুস্থতার শংসাপত্র"),
    t("Recent photographs", "সাম্প্রতিক ছবি"),
  ];
  return (
    <>
      <section className="band">
        <div className="wrap split">
          <div className="c-7">
            <p className="kicker">{t("Adopt a child", "দত্তক নিন")}</p>
            <h1>{t("Adoption, done lawfully and gently.", "আইন মেনে, মমতার সঙ্গে দত্তক।")}</h1>
            <p className="lede">{t("Adopting a child is one of the biggest decisions a family can make. We help parents do it within the law, so that the child is protected and the family is secure.", "শিশু দত্তক নেওয়া একটি পরিবারের সবচেয়ে বড় সিদ্ধান্তগুলির একটি। আইনের মধ্যে থেকে তা করতে আমরা অভিভাবকদের সাহায্য করি, যাতে শিশু সুরক্ষিত থাকে এবং পরিবার নিশ্চিন্ত হয়।")}</p>
            <div className="warn">
              <b>{t("Please remember", "মনে রাখবেন")}</b><br />
              {t("In India, legal adoption goes only through the official system. Nobody can lawfully give or sell you a child, and you should never pay money for a child. If someone offers, please tell us or call Childline 1098.", "ভারতে আইনি দত্তক শুধুই সরকারি ব্যবস্থার মধ্য দিয়ে হয়। কেউ আইনত আপনাকে শিশু দিতে বা বিক্রি করতে পারেন না, শিশুর জন্য কখনও টাকা দেবেন না। কেউ প্রস্তাব দিলে আমাদের জানান বা চাইল্ডলাইন ১০৯৮-এ ফোন করুন।")}
            </div>
          </div>
          <div className="c-5"><Pic name="adoption" alt={t("A family walking home together", "একসঙ্গে বাড়ি ফেরা একটি পরিবার")} /></div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-6">
            <h2>{t("The path, step by step", "ধাপে ধাপে পথ")}</h2>
            <ol className="steps">
              {steps.map(([h, d], i) => (<li key={i}><b>{h}.</b> {d}</li>))}
            </ol>
          </div>
          <div className="c-5" style={{ gridColumn: "8 / span 5" }}>
            <h3>{t("Who can adopt", "কারা দত্তক নিতে পারেন")}</h3>
            <ul className="ticks">{who.map((w) => <li key={w}>{w}</li>)}</ul>
            <h3 style={{ marginTop: "1.8rem" }}>{t("Documents usually needed", "সাধারণত যে কাগজ লাগে")}</h3>
            <ul className="ticks">{docs.map((w) => <li key={w}>{w}</li>)}</ul>
            <p className="note">{t("Draft note: eligibility and documents above follow the general adoption rules and must be checked and confirmed by the association before publishing.", "খসড়া নোট: উপরের যোগ্যতা ও কাগজের তালিকা সাধারণ দত্তক নিয়ম অনুযায়ী লেখা। প্রকাশের আগে সংস্থাকে তা যাচাই ও নিশ্চিত করতে হবে।")}</p>
          </div>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap split">
          <div className="c-5">
            <h2>{t("Start an enquiry", "অনুসন্ধান শুরু করুন")}</h2>
            <p>{t("Tell us a little about yourself. This is not an application. It only starts a conversation, and you can stop at any time.", "নিজের সম্পর্কে একটু জানান। এটি আবেদন নয়, শুধু কথোপকথনের শুরু, আর যেকোনো সময় থামতে পারেন।")}</p>
          </div>
          <div className="c-6" style={{ gridColumn: "7 / span 6" }}>
            <Form endpoint="/api/submit" extra={{ type: "adopt" }} {...submitText(t)} fields={[
              x.name, x.phone, x.place,
              { name: "status", label: t("Who is adopting?", "কারা দত্তক নিতে চান?"), type: "select", options: [
                { v: "couple", l: t("A couple", "স্বামী-স্ত্রী") }, { v: "single", l: t("A single parent", "একজন অভিভাবক") } ] },
              x.message(t("Anything you would like us to know", "আমাদের কিছু জানাতে চাইলে")),
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
