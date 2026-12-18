import { getLang, type P } from "@/lib/page";
import { f, submitText } from "@/lib/forms";
import Form from "@/components/Form";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Festival giving drives", "উৎসবে দান কর্মসূচি") }; }

export default async function Festival({ params }: P) {
  const { t } = await getLang(params);
  const x = f(t);
  const who = [t("Neighbourhood clubs", "পাড়ার ক্লাব"), t("Puja and festival committees", "পুজো ও উৎসব কমিটি"), t("Housing societies", "আবাসন সমিতি"), t("Schools and colleges", "স্কুল ও কলেজ"), t("Offices, shops and companies", "অফিস, দোকান ও সংস্থা"), t("Families celebrating an occasion", "অনুষ্ঠান পালন করা পরিবার")];
  const give: [string, string][] = [
    [t("Food", "খাবার"), t("Cooked meals or sealed dry ration: rice, dal, oil, sugar, biscuits. Food must be fresh and within its date.", "রান্না করা খাবার বা সিল করা শুকনো রেশন: চাল, ডাল, তেল, চিনি, বিস্কুট। খাবার তাজা ও মেয়াদের মধ্যে হতে হবে।")],
    [t("Clothes and footwear", "জামাকাপড় ও জুতো"), t("New, or clean and in good condition, for children, women and men. Winter clothes and blankets are always needed.", "নতুন, অথবা পরিষ্কার ও ভালো অবস্থায়, শিশু, মহিলা ও পুরুষদের জন্য। শীতের জামা ও কম্বল সবসময় দরকার।")],
    [t("Everyday supplies", "দৈনন্দিন সামগ্রী"), t("Soap, sanitary products, toothpaste, mosquito nets, utensils.", "সাবান, স্যানিটারি সামগ্রী, টুথপেস্ট, মশারি, বাসনপত্র।")],
    [t("School supplies", "স্কুলের সামগ্রী"), t("Bags, notebooks, pens, school shoes, before the new school year.", "নতুন শিক্ষাবর্ষের আগে ব্যাগ, খাতা, কলম, স্কুলের জুতো।")],
  ];
  const how: [string, string][] = [
    [t("Register", "নথিভুক্ত করুন"), t("Fill in the form: your club or group, the occasion, what you want to give, and how many people you hope to reach.", "ফর্ম পূরণ করুন: আপনার ক্লাব বা সংগঠন, উৎসব, কী দিতে চান এবং কতজনের কাছে পৌঁছাতে চান।")],
    [t("We plan together", "একসঙ্গে পরিকল্পনা"), t("We call you and suggest where the need is greatest, what is most useful, and a safe date and place.", "আমরা ফোন করে কোথায় প্রয়োজন সবচেয়ে বেশি, কী সবচেয়ে কাজের, এবং কোন তারিখ ও জায়গা নিরাপদ তা জানাই।")],
    [t("Collect and pack", "সংগ্রহ ও প্যাকিং"), t("You collect and pack, or we help. Everything is counted and listed.", "আপনি সংগ্রহ ও প্যাক করেন, অথবা আমরা সাহায্য করি। সবকিছু গুনে তালিকা করা হয়।")],
    [t("Give with dignity", "সম্মানের সঙ্গে দিন"), t("We go with you to the people who need it. Everyone is treated with respect, and photographs are taken only with consent.", "যাঁদের দরকার, তাঁদের কাছে আমরা আপনার সঙ্গে যাই। প্রত্যেককে সম্মান করা হয়, আর ছবি শুধু সম্মতি নিয়ে তোলা হয়।")],
    [t("You get a report", "আপনি প্রতিবেদন পান"), t("A short note with the numbers, and a thank-you you can share with your members.", "সংখ্যা-সহ ছোট একটি প্রতিবেদন, আর আপনার সদস্যদের জানানোর মতো একটি ধন্যবাদ-পত্র।")],
  ];
  return (
    <>
      <section className="band">
        <div className="wrap split">
          <div className="c-7">
            <p className="kicker">{t("Festival and occasion giving", "উৎসব ও অনুষ্ঠানে দান")}</p>
            <h1>{t("When the city celebrates, no one should be left out.", "শহর যখন উৎসবে মাতে, কেউ যেন বাদ না পড়ে।")}</h1>
            <p className="lede">{t("At Durga Puja, Eid, Christmas, Diwali, Poila Boishakh or a cold winter, many families go without a meal or a new set of clothes. Clubs and groups can change that. We help you give well.", "দুর্গাপুজো, ঈদ, বড়দিন, দীপাবলি, পয়লা বৈশাখ বা কনকনে শীতে অনেক পরিবারের একবেলা খাবার বা নতুন জামাও জোটে না। ক্লাব ও সংগঠন তা বদলাতে পারে। ঠিকভাবে দিতে আমরা সাহায্য করি।")}</p>
          </div>
          <div className="c-5"><Pic name="festival" alt={t("Festival lights and boxes of supplies", "উৎসবের আলো ও সামগ্রীর বাক্স")} /></div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div className="c-4">
            <h2>{t("Who can join", "কারা যোগ দিতে পারেন")}</h2>
            <ul className="ticks">{who.map((w) => <li key={w}>{w}</li>)}</ul>
          </div>
          <div className="c-8" style={{ gridColumn: "span 8" }}>
            <h2>{t("What you can give", "কী দিতে পারেন")}</h2>
            <ul className="rows">{give.map(([h, d]) => (<li key={h} style={{ gridTemplateColumns: "190px 1fr" }}><h3>{h}</h3><p>{d}</p></li>))}</ul>
          </div>
        </div>
      </section>
      <section className="band tint">
        <div className="wrap split">
          <div className="c-6">
            <h2>{t("How a drive works", "একটি কর্মসূচি কীভাবে চলে")}</h2>
            <ol className="steps">{how.map(([h, d], i) => (<li key={i}><b>{h}.</b> {d}</li>))}</ol>
          </div>
          <div className="c-5" style={{ gridColumn: "8 / span 5" }}>
            <h3>{t("Good giving guidelines", "ভালোভাবে দেওয়ার নিয়ম")}</h3>
            <ul className="ticks">
              <li>{t("Give what people actually need, not what is left over.", "যা বাঁচে তা নয়, মানুষের যা সত্যিই দরকার, তা দিন।")}</li>
              <li>{t("No expired or opened food, and no torn or dirty clothes.", "মেয়াদোত্তীর্ণ বা খোলা খাবার, ছেঁড়া বা নোংরা জামা নয়।")}</li>
              <li>{t("Do not photograph children or people receiving help without consent.", "সম্মতি ছাড়া শিশু বা সাহায্য নেওয়া মানুষের ছবি তুলবেন না।")}</li>
              <li>{t("Plan with us early, ideally two weeks before the occasion.", "আমাদের সঙ্গে আগে থেকে, অনুষ্ঠানের অন্তত দু-সপ্তাহ আগে পরিকল্পনা করুন।")}</li>
            </ul>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div className="c-5">
            <h2>{t("Register your club or group", "আপনার ক্লাব বা সংগঠন নথিভুক্ত করুন")}</h2>
            <p>{t("Registering is free and does not commit you to anything. We will call you to talk it through.", "নথিভুক্তি বিনামূল্যে এবং এতে আপনি কোনো বাধ্যবাধকতায় পড়েন না। আলোচনা করতে আমরা ফোন করব।")}</p>
          </div>
          <div className="c-6" style={{ gridColumn: "7 / span 6" }}>
            <Form endpoint="/api/submit" extra={{ type: "festival" }} {...submitText(t)} fields={[
              { name: "club", label: t("Club or group name", "ক্লাব বা সংগঠনের নাম"), required: true },
              x.name, x.phone, x.place,
              { name: "occasion", label: t("Festival or occasion", "উৎসব বা অনুষ্ঠান"), required: true },
              { name: "date", label: t("Approximate date", "আনুমানিক তারিখ") },
              { name: "kind", label: t("What will you give?", "কী দিতে চান?"), type: "select", options: [
                { v: "food", l: t("Food", "খাবার") }, { v: "clothes", l: t("Clothes", "জামাকাপড়") },
                { v: "supplies", l: t("Other supplies", "অন্যান্য সামগ্রী") }, { v: "mixed", l: t("A mix", "মিশ্রিত") } ] },
              x.message(t("How many people do you hope to reach?", "কতজনের কাছে পৌঁছাতে চান?")),
            ]} />
          </div>
        </div>
      </section>
    </>
  );
}
