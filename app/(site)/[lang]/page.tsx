import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import Pic from "@/components/Pic";

export default async function Home({ params }: P) {
  const { t, L } = await getLang(params);
  const tasks: [string, string, string, string][] = [
    ["/get-help", t("A child or family needs help", "একটি শিশু বা পরিবারের সাহায্য দরকার"), t("Shelter, treatment, food or schooling. Tell us, and a person will call you back.", "আশ্রয়, চিকিৎসা, খাবার বা স্কুল। আমাদের জানান, একজন মানুষ আপনাকে ফোন করবেন।"), "01"],
    ["/adopt", t("I want to adopt a child", "আমি একটি শিশুকে দত্তক নিতে চাই"), t("We guide you through the legal process, one step at a time.", "আইনি প্রক্রিয়ার প্রতিটি ধাপে আমরা সঙ্গে থাকি।"), "02"],
    ["/donate", t("I want to donate", "আমি দান করতে চাই"), t("Once or every month, towards the work you care about.", "একবার বা প্রতি মাসে, আপনার পছন্দের কাজে।"), "03"],
    ["/fundraise", t("Someone needs money urgently", "কারও জরুরি টাকার দরকার"), t("We check the case and help raise funds for the real bill or fee.", "আমরা ঘটনা যাচাই করি এবং আসল বিল বা ফি-র জন্য তহবিল তুলতে সাহায্য করি।"), "04"],
    ["/festival", t("Our club wants to give at a festival", "আমাদের ক্লাব উৎসবে দান করতে চায়"), t("Food, clothes and supplies, taken to people who go without.", "যাঁদের কিছু জোটে না, তাঁদের কাছে খাবার, জামাকাপড় ও সামগ্রী।"), "05"],
    ["/volunteer", t("I can give my time", "আমি সময় দিতে পারি"), t("Teaching, cooking, driving, paperwork. All of it is useful.", "পড়ানো, রান্না, গাড়ি চালানো, কাগজের কাজ। সবই কাজে লাগে।"), "06"],
  ];

  const areas: [string, string, string, string][] = [
    ["/what-we-do#shelter", t("Shelter and care", "আশ্রয় ও যত্ন"), t("A safe home, trained caregivers, and someone who knows each child by name.", "নিরাপদ ঘর, প্রশিক্ষিত যত্নকর্মী, আর প্রতিটি শিশুকে নাম ধরে চেনা একজন মানুষ।"), t("Children", "শিশু")],
    ["/what-we-do#health", t("Healthcare", "স্বাস্থ্যসেবা"), t("Check-ups, vaccinations and treatment, so illness does not become a crisis.", "স্বাস্থ্যপরীক্ষা, টিকা ও চিকিৎসা, যাতে অসুখ সংকট না হয়ে দাঁড়ায়।"), t("Children", "শিশু")],
    ["/what-we-do#food", t("Food and nutrition", "খাবার ও পুষ্টি"), t("Regular meals planned to keep growing children strong.", "বেড়ে ওঠা শিশুদের সবল রাখতে পরিকল্পিত নিয়মিত খাবার।"), t("Children", "শিশু")],
    ["/what-we-do#education", t("Education", "শিক্ষা"), t("School admission, books, uniform and extra tuition, until the child can stand on their own.", "স্কুলে ভর্তি, বই, ইউনিফর্ম ও অতিরিক্ত পড়ানো, যতদিন না শিশু নিজের পায়ে দাঁড়াতে পারে।"), t("Children", "শিশু")],
    ["/adopt", t("Legal adoption support", "আইনি দত্তক সহায়তা"), t("Guiding parents through registration, paperwork, home study and court.", "নিবন্ধন, কাগজপত্র, পারিবারিক মূল্যায়ন ও আদালতের ধাপে অভিভাবকদের পথ দেখানো।"), t("Families", "পরিবার")],
    ["/fundraise", t("Fundraising for the needy", "অভাবীদের জন্য তহবিল"), t("Verified appeals for treatment, schooling and emergencies.", "চিকিৎসা, পড়াশোনা ও জরুরি অবস্থার জন্য যাচাই করা আবেদন।"), t("Community", "সমাজ")],
    ["/festival", t("Festival and occasion giving", "উৎসব ও অনুষ্ঠানে দান"), t("Food, clothes and supplies carried to the poor and needy through clubs and groups.", "ক্লাব ও সংগঠনের মাধ্যমে গরিব ও দুঃস্থদের কাছে খাবার, জামাকাপড় ও সামগ্রী।"), t("Community", "সমাজ")],
  ];

  const ways: [string, string][] = [
    [t("Children come first", "শিশুদের সুরক্ষা সবার আগে"), t("Every decision starts with what is safe and best for the child. We protect each child’s identity and never publish a face or full name without written consent.", "প্রতিটি সিদ্ধান্ত শুরু হয় শিশুর জন্য কী নিরাপদ ও সবচেয়ে ভালো, তা দিয়ে। আমরা প্রতিটি শিশুর পরিচয় সুরক্ষিত রাখি এবং লিখিত সম্মতি ছাড়া কখনও মুখ বা পুরো নাম প্রকাশ করি না।")],
    [t("Always within the law", "সবসময় আইনের মধ্যে"), t("Adoption, child care and fundraising follow the law and official processes. We never arrange anything informally or for money.", "দত্তক, শিশু পরিচর্যা ও তহবিল সংগ্রহ আইন ও সরকারি প্রক্রিয়া মেনে চলে। আমরা কখনও অনানুষ্ঠানিকভাবে বা টাকার বিনিময়ে কিছু করি না।")],
    [t("Open about money", "টাকার ব্যাপারে খোলামেলা"), t("Every donation gets a receipt. Our registration, accounts and annual reports are published for anyone to read.", "প্রতিটি দানের রসিদ দেওয়া হয়। আমাদের নিবন্ধন, হিসাব ও বার্ষিক প্রতিবেদন সবার পড়ার জন্য প্রকাশ করা হয়।")],
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap split">
          <div className="c-7">
            <p className="kicker">{t("West Bengal · Children, families, community", "পশ্চিমবঙ্গ · শিশু, পরিবার, সমাজ")}</p>
            <h1>
              {t("Every child deserves a ", "প্রতিটি শিশুর প্রাপ্য ")}
              <span className="mark">{t("safe place to grow.", "বড় হওয়ার একটি নিরাপদ জায়গা।")}</span>
            </h1>
            <p className="lede">
              {t(
                "We give children shelter, healthcare, food and schooling. We help parents adopt within the law, help families raise money in a crisis, and take food and clothes to people in need at festivals.",
                "আমরা শিশুদের আশ্রয়, স্বাস্থ্যসেবা, খাবার ও পড়াশোনার ব্যবস্থা করি। আইন মেনে দত্তক নিতে অভিভাবকদের সাহায্য করি, সংকটে পরিবারের জন্য তহবিল তুলি, আর উৎসবে অভাবী মানুষের কাছে খাবার ও জামাকাপড় পৌঁছে দিই।"
              )}
            </p>
            <p className="cta">
              <Link className="btn big" href={L("/get-help")}>{t("I need help", "আমার সাহায্য দরকার")}</Link>
              <Link className="btn big line" href={L("/donate")}>{t("Donate", "দান করুন")}</Link>
            </p>
            <p className="sos"><b>{t("A child in danger right now?", "কোনো শিশু এখনই বিপদে?")}</b> {t("Call Childline 1098 or police 112 first.", "আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন।")}</p>
          </div>
          <div className="c-5">
            <Pic name="hero" alt={t("Children and caregivers outside the shelter home", "আশ্রয়ের বাড়ির সামনে শিশু ও যত্নকর্মীরা")} />
          </div>
        </div>
        <div className="wrap quick">
          {([
            ["/get-help", t("Get help", "সাহায্য চাই"), t("Shelter, treatment, food, school", "আশ্রয়, চিকিৎসা, খাবার, স্কুল"), "M12 21s-7-4.6-7-11a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 6.4-7 11-7 11z"],
            ["/adopt", t("Adopt", "দত্তক নিন"), t("Step by step, within the law", "আইন মেনে, ধাপে ধাপে"), "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
            ["/fundraise", t("Raise funds", "তহবিল তুলুন"), t("For treatment or schooling", "চিকিৎসা বা পড়াশোনার জন্য"), "M12 3v18M17 7.5c0-2-2.2-3-5-3s-5 1.2-5 3.200c0 4.800 10 2.600 10 7.300 0 2-2.200 3.500-5 3.500s-5-1.300-5-3.500"],
            ["/festival", t("Give at festivals", "উৎসবে দান"), t("Food, clothes, supplies", "খাবার, জামাকাপড়, সামগ্রী"), "M12 3l2.600 5.800 6.400.700-4.800 4.300 1.400 6.200L12 16.800 6.400 20l1.400-6.200L3 9.500l6.400-.700z"],
          ] as [string, string, string, string][]).map(([href, h, d, ic]) => (
            <Link key={href} href={L(href)} className="q">
              <span className="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ic} /></svg></span>
              <b>{h}</b><span>{d}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-4">
            <h2>{t("What would you like to do?", "আপনি কী করতে চান?")}</h2>
            <p className="small">{t("Pick the line that sounds like you.", "যে লাইনটি আপনার মতো মনে হয়, সেটি বেছে নিন।")}</p>
          </div>
          <ol className="tasks c-8">
            {tasks.map(([href, title, desc, n]) => (
              <li key={href}>
                <Link href={L(href)}>
                  <span className="n">{n}</span>
                  <span className="t">{title}</span>
                  <span className="go" aria-hidden="true">→</span>
                  <p className="d">{desc}</p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap split">
          <div className="c-4">
            <p className="kicker">{t("Our work", "আমাদের কাজ")}</p>
            <h2>{t("Seven ways we show up.", "সাতটি জায়গায় আমরা পাশে থাকি।")}</h2>
            <p>{t("Four of them are about children’s daily care. Three reach families and neighbourhoods.", "চারটি শিশুদের প্রতিদিনের যত্ন নিয়ে। তিনটি পরিবার ও পাড়ার মানুষের কাছে পৌঁছায়।")}</p>
            <Link href={L("/what-we-do")}>{t("Read about each →", "প্রতিটি সম্পর্কে পড়ুন →")}</Link>
          </div>
          <ul className="rows c-8" style={{ gridColumn: "span 8" }}>
            {areas.map(([href, h, d, tag]) => (
              <li key={href} style={{ gridTemplateColumns: "190px 1fr" }}>
                <h3><Link href={L(href)} style={{ textDecoration: "none" }}>{h}</Link><br /><span className="small" style={{ fontFamily: "var(--sans)", fontWeight: 400 }}>{tag}</span></h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-4">
            <p className="kicker">{t("How we work", "আমরা কীভাবে কাজ করি")}</p>
            <h2>{t("Three promises.", "তিনটি প্রতিশ্রুতি।")}</h2>
          </div>
          <ul className="rows c-8" style={{ gridColumn: "span 8" }}>
            {ways.map(([h, d]) => (<li key={h} style={{ gridTemplateColumns: "210px 1fr" }}><h3>{h}</h3><p>{d}</p></li>))}
          </ul>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap split">
          <div className="c-6">
            <p className="kicker">{t("Where your money goes", "আপনার টাকা কোথায় যায়")}</p>
            <h2>{t("A small gift, a clear result.", "ছোট দান, স্পষ্ট ফল।")}</h2>
            <p className="small">{t("Sample amounts. We will replace them with our real costs before launch.", "নমুনা অঙ্ক। চালুর আগে আমাদের আসল খরচ বসানো হবে।")}</p>
            <ul className="rows" style={{ marginTop: "0.8rem" }}>
              {[["₹500", t("Meals for one child for a week", "একটি শিশুর এক সপ্তাহের খাবার")], ["₹1,500", t("School books and uniform for a year", "এক বছরের বই ও ইউনিফর্ম")], ["₹5,000", t("A month of shelter and care for one child", "একটি শিশুর এক মাসের আশ্রয় ও যত্ন")]].map(([a, d]) => (
                <li key={a} style={{ gridTemplateColumns: "100px 1fr", alignItems: "baseline" }}>
                  <span className="bignum" style={{ fontSize: "1.5rem" }}>{a}</span>
                  <span>{d}</span>
                </li>
              ))}
            </ul>
            <p style={{ marginTop: "1.2rem" }}><Link className="btn" href={L("/donate")}>{t("Donate", "দান করুন")}</Link></p>
          </div>
          <div className="c-5" style={{ gridColumn: "8 / span 5" }}>
            <p className="kicker">{t("Stories (placeholder)", "গল্প (নমুনা)")}</p>
            <h3>{t("Real stories will go here, with consent.", "সম্মতি নিয়ে এখানে সত্যি গল্প থাকবে।")}</h3>
            <p>{t("We will tell what changed, in which village or ward, and how long it took. We will never show a child’s face or full name without written permission from the guardian.", "কী বদলাল, কোন গ্রাম বা ওয়ার্ডে, কত সময় লাগল, সেটাই বলব। অভিভাবকের লিখিত অনুমতি ছাড়া কখনও শিশুর মুখ বা পুরো নাম দেখাব না।")}</p>
            <Pic name="stories" wide alt={t("A family and children near their home", "বাড়ির কাছে একটি পরিবার ও শিশুরা")} />
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-8">
            <h2 style={{ marginBottom: "0.4rem" }}>{t("Not sure where to begin?", "কোথা থেকে শুরু করবেন বুঝতে পারছেন না?")}</h2>
            <p style={{ margin: 0 }}>
              {t("Tap the little robot at the bottom right of any page. It can answer in English or Bangla. Or ", "যেকোনো পাতার নিচে ডানদিকের ছোট রোবটটি চাপুন। সে বাংলা বা ইংরেজিতে উত্তর দেবে। অথবা ")}
              <Link href={L("/contact")}>{t("call us", "ফোন করুন")}</Link>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
