import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import Pic from "@/components/Pic";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("What we do", "আমাদের কাজ") }; }

export default async function Work({ params }: P) {
  const { t, L } = await getLang(params);

  const care: { id: string; h: string; lead: string; items: string[]; ph: string }[] = [
    {
      id: "shelter", h: t("Shelter and care", "আশ্রয় ও যত্ন"),
      lead: t("Children who have no safe place to stay are given a home with trained caregivers. We keep numbers small so every child is known by name.", "যে শিশুদের থাকার নিরাপদ জায়গা নেই, তাদের প্রশিক্ষিত যত্নকর্মীদের কাছে ঘর দিই। সংখ্যা ছোট রাখি, যাতে প্রতিটি শিশুকে নাম ধরে চিনি।"),
      items: [t("A clean, safe bed and personal space", "পরিচ্ছন্ন, নিরাপদ বিছানা ও নিজস্ব জায়গা"), t("Trained caregivers, day and night", "দিনরাত প্রশিক্ষিত যত্নকর্মী"), t("Counselling and support after hard experiences", "কঠিন অভিজ্ঞতার পর কাউন্সেলিং ও মানসিক সহায়তা"), t("Safeguarding rules that every adult in the home follows", "ঘরের প্রতিটি প্রাপ্তবয়স্ক যে সুরক্ষা-নিয়ম মেনে চলেন")],
      ph: t("Photo: shelter (placeholder)", "ছবি: আশ্রয় (নমুনা)"),
    },
    {
      id: "health", h: t("Healthcare", "স্বাস্থ্যসেবা"),
      lead: t("A child’s health is looked after before it becomes an emergency, and quickly when it does.", "জরুরি অবস্থা হওয়ার আগেই শিশুর স্বাস্থ্যের যত্ন নেওয়া হয়, আর হলে দ্রুত ব্যবস্থা হয়।"),
      items: [t("Check-ups when a child arrives, and regularly after", "শিশু আসার সময় এবং তারপর নিয়মিত স্বাস্থ্যপরীক্ষা"), t("Vaccinations and growth monitoring", "টিকা ও বেড়ে ওঠার পর্যবেক্ষণ"), t("Treatment, medicine and hospital visits when a child is ill", "অসুস্থ হলে চিকিৎসা, ওষুধ ও হাসপাতালে যাওয়া"), t("Eye, dental and hygiene care", "চোখ, দাঁত ও পরিচ্ছন্নতার যত্ন")],
      ph: t("Photo: health check (placeholder)", "ছবি: স্বাস্থ্যপরীক্ষা (নমুনা)"),
    },
    {
      id: "food", h: t("Food and nutrition", "খাবার ও পুষ্টি"),
      lead: t("Regular meals, planned so that growing children get what they need.", "নিয়মিত খাবার, এমনভাবে পরিকল্পিত যাতে বেড়ে ওঠা শিশুরা দরকারি সব পায়।"),
      items: [t("Three meals and a snack a day", "দিনে তিনবেলা খাবার ও একবার টিফিন"), t("A menu planned with a nutritionist [to be confirmed]", "পুষ্টিবিদের পরামর্শে তৈরি খাবারের তালিকা [নিশ্চিত করা হবে]"), t("Special care for children who are underweight or unwell", "কম ওজনের বা অসুস্থ শিশুদের জন্য বিশেষ যত্ন"), t("Clean drinking water and a clean kitchen", "পরিষ্কার পানীয় জল ও পরিচ্ছন্ন রান্নাঘর")],
      ph: t("Photo: kitchen (placeholder)", "ছবি: রান্নাঘর (নমুনা)"),
    },
    {
      id: "education", h: t("Education", "শিক্ষা"),
      lead: t("Every child is enrolled in school and helped to keep up, until they can stand on their own.", "প্রতিটি শিশু স্কুলে ভর্তি হয় এবং পিছিয়ে না পড়তে সাহায্য পায়, যতদিন না নিজের পায়ে দাঁড়াতে পারে।"),
      items: [t("School admission, including help with documents", "কাগজপত্র-সহ স্কুলে ভর্তির সাহায্য"), t("Books, uniform, bag and stationery", "বই, ইউনিফর্ম, ব্যাগ ও খাতা-কলম"), t("Extra tuition and homework support", "অতিরিক্ত পড়ানো ও বাড়ির কাজে সাহায্য"), t("Skills training for older children [to be confirmed]", "বড় শিশুদের জন্য দক্ষতা প্রশিক্ষণ [নিশ্চিত করা হবে]")],
      ph: t("Photo: classroom (placeholder)", "ছবি: ক্লাসঘর (নমুনা)"),
    },
  ];

  const more: [string, string, string, string][] = [
    ["/adopt", t("Legal adoption support", "আইনি দত্তক সহায়তা"), t("We help parents who wish to adopt a child to do so within the law, from first conversation to the court order and after.", "যাঁরা শিশু দত্তক নিতে চান, প্রথম কথাবার্তা থেকে আদালতের আদেশ ও তারপর পর্যন্ত আইন মেনে তা করতে আমরা সাহায্য করি।"), t("Read about adoption →", "দত্তক সম্পর্কে পড়ুন →")],
    ["/fundraise", t("Fundraising for people in need", "অভাবী মানুষের জন্য তহবিল"), t("When a family cannot pay for treatment, schooling or an emergency, we check the case and help raise money for the real bill or fee.", "চিকিৎসা, পড়াশোনা বা জরুরি অবস্থার খরচ পরিবার দিতে না পারলে আমরা ঘটনা যাচাই করে আসল বিল বা ফি-র জন্য টাকা তুলতে সাহায্য করি।"), t("How fundraising works →", "তহবিল সংগ্রহ কীভাবে হয় →")],
    ["/festival", t("Festival and occasion giving", "উৎসব ও অনুষ্ঠানে দান"), t("At festivals and occasions, we work with clubs and groups to take food, clothes and other supplies to poor and needy people.", "উৎসব ও অনুষ্ঠানে আমরা ক্লাব ও সংগঠনের সঙ্গে মিলে গরিব ও দুঃস্থ মানুষের কাছে খাবার, জামাকাপড় ও অন্যান্য সামগ্রী পৌঁছে দিই।"), t("Join a giving drive →", "দান কর্মসূচিতে যোগ দিন →")],
  ];

  return (
    <>
      <section className="band" style={{ paddingBottom: "1rem" }}>
        <div className="wrap split">
          <div className="c-8">
            <p className="kicker">{t("What we do", "আমাদের কাজ")}</p>
            <h1>{t("Looking after every child, and standing with the families around them.", "প্রতিটি শিশুর যত্ন, আর তাদের পরিবারগুলির পাশে থাকা।")}</h1>
            <p className="lede">{t("Our work has two parts: the daily care of children in our shelter, and three programmes that reach families and neighbourhoods.", "আমাদের কাজের দুটি অংশ: আশ্রয়ে থাকা শিশুদের প্রতিদিনের যত্ন, আর পরিবার ও পাড়ার মানুষের কাছে পৌঁছানো তিনটি কর্মসূচি।")}</p>
          </div>
        </div>
      </section>

      <section className="band" style={{ paddingBottom: 0, borderTop: 0 }}>
        <div className="wrap">
          <p className="kicker">{t("Part one", "প্রথম অংশ")}</p>
          <h2>{t("Children in our care", "আমাদের কাছে থাকা শিশুরা")}</h2>
        </div>
      </section>
      {care.map((c, i) => (
        <section key={c.id} id={c.id} className="band" style={{ scrollMarginTop: "1rem", borderTop: i === 0 ? 0 : undefined }}>
          <div className="wrap split">
            <div className="c-5" style={{ order: i % 2 ? 2 : 0, gridColumn: i % 2 ? "8 / span 5" : "1 / span 5" }}>
              <Pic name={c.id} alt={c.ph} />
            </div>
            <div className="c-6" style={{ order: 1, gridColumn: i % 2 ? "1 / span 6" : "7 / span 6" }}>
              <h3 style={{ fontFamily: "var(--serif)", fontWeight: 500, fontSize: "1.7rem" }}>{c.h}</h3>
              <p>{c.lead}</p>
              <p className="small" style={{ margin: "1.2rem 0 0.2rem", fontWeight: 600 }}>{t("What children receive", "শিশুরা যা পায়")}</p>
              <ul className="ticks">{c.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        </section>
      ))}

      <section className="band tint">
        <div className="wrap">
          <p className="kicker">{t("Part two", "দ্বিতীয় অংশ")}</p>
          <h2>{t("Families and neighbourhoods", "পরিবার ও পাড়া")}</h2>
          <ul className="rows" style={{ marginTop: "1.5rem" }}>
            {more.map(([href, h, d, cta]) => (
              <li key={href} style={{ gridTemplateColumns: "260px 1fr" }}>
                <h3>{h}</h3>
                <div><p>{d}</p><p><Link href={L(href)}>{cta}</Link></p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-6">
            <h2>{t("How a child comes to us", "শিশু কীভাবে আমাদের কাছে আসে")}</h2>
            <p>{t("[To be written by the association: referral routes such as Childline, the Child Welfare Committee, police, schools or families, and how we receive and record each child lawfully.]", "[সংস্থা লিখবে: চাইল্ডলাইন, শিশু কল্যাণ সমিতি (CWC), পুলিশ, স্কুল বা পরিবারের মতো কোন পথে শিশু আসে, এবং কীভাবে আইনসম্মতভাবে প্রতিটি শিশুকে গ্রহণ ও নথিভুক্ত করা হয়।]")}</p>
          </div>
          <div className="c-5" style={{ gridColumn: "8 / span 5" }}>
            <h3>{t("Keeping children safe", "শিশুদের সুরক্ষা")}</h3>
            <ul className="ticks">
              <li>{t("Background checks for staff and volunteers", "কর্মী ও স্বেচ্ছাসেবকদের পটভূমি যাচাই")}</li>
              <li>{t("No one is left alone with a child", "কাউকে শিশুর সঙ্গে একা রাখা হয় না")}</li>
              <li>{t("No photos without written consent", "লিখিত সম্মতি ছাড়া ছবি নয়")}</li>
              <li>{t("A clear way to report any concern", "যেকোনো উদ্বেগ জানানোর স্পষ্ট ব্যবস্থা")}</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
