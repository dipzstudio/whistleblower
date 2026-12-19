import Link from "next/link";
import { getLang, type P } from "@/lib/page";
import Pic from "@/components/Pic";
import { LiveStories } from "@/components/Live";

export default async function Home({ params }: P) {
  const { t, L, lang } = await getLang(params);
  const cards: [string, string, string, string, string][] = [
    ["/what-we-do#shelter", "shelter", t("Shelter and care", "আশ্রয় ও যত্ন"), t("A safe home, trained caregivers, and someone who knows each child by name.", "নিরাপদ ঘর, প্রশিক্ষিত যত্নকর্মী, আর প্রতিটি শিশুকে নাম ধরে চেনা একজন মানুষ।"), t("Children", "শিশু")],
    ["/what-we-do#health", "health", t("Healthcare", "স্বাস্থ্যসেবা"), t("Check-ups, vaccinations and treatment, so illness does not become a crisis.", "স্বাস্থ্যপরীক্ষা, টিকা ও চিকিৎসা, যাতে অসুখ সংকট না হয়ে দাঁড়ায়।"), t("Children", "শিশু")],
    ["/what-we-do#food", "food", t("Food and nutrition", "খাবার ও পুষ্টি"), t("Regular meals planned to keep growing children strong.", "বেড়ে ওঠা শিশুদের সবল রাখতে পরিকল্পিত নিয়মিত খাবার।"), t("Children", "শিশু")],
    ["/what-we-do#education", "education", t("Education", "শিক্ষা"), t("School admission, books, uniform and extra tuition, until the child can stand on their own.", "স্কুলে ভর্তি, বই, ইউনিফর্ম ও অতিরিক্ত পড়ানো, যতদিন না শিশু নিজের পায়ে দাঁড়াতে পারে।"), t("Children", "শিশু")],
    ["/adopt", "adoption", t("Legal adoption support", "আইনি দত্তক সহায়তা"), t("Guiding parents through registration, paperwork, home study and court.", "নিবন্ধন, কাগজপত্র, পারিবারিক মূল্যায়ন ও আদালতের ধাপে অভিভাবকদের পথ দেখানো।"), t("Families", "পরিবার")],
    ["/fundraise", "fundraise", t("Fundraising for the needy", "অভাবীদের জন্য তহবিল"), t("Verified appeals for treatment, schooling and emergencies.", "চিকিৎসা, পড়াশোনা ও জরুরি অবস্থার জন্য যাচাই করা আবেদন।"), t("Community", "সমাজ")],
    ["/festival", "festival", t("Festival and occasion giving", "উৎসব ও অনুষ্ঠানে দান"), t("Food, clothes and supplies carried to the poor and needy through clubs and groups.", "ক্লাব ও সংগঠনের মাধ্যমে গরিব ও দুঃস্থদের কাছে খাবার, জামাকাপড় ও সামগ্রী।"), t("Community", "সমাজ")],
    ["/volunteer", "team", t("Give your time", "আপনার সময় দিন"), t("Teaching, cooking, driving, paperwork. All of it is useful.", "পড়ানো, রান্না, গাড়ি চালানো, কাগজের কাজ। সবই কাজে লাগে।"), t("Volunteers", "স্বেচ্ছাসেবক")],
  ];

  const facts: [string, string][] = [
    [t("Free", "বিনামূল্যে"), t("Asking for help never costs anything", "সাহায্য চাইতে কোনো খরচ নেই")],
    [t("English · বাংলা · हिन्दी", "বাংলা · English · हिन्दी"), t("Every page and the chat, in all three", "প্রতিটি পাতা ও চ্যাট, তিন ভাষাতেই")],
    [t("Receipt", "রসিদ"), t("Given for every donation", "প্রতিটি দানের জন্য")],
    [t("1098", "১০৯৮"), t("Childline, free, 24 hours", "চাইল্ডলাইন, বিনামূল্যে, ২৪ ঘণ্টা")],
  ];

  const ways: [string, string][] = [
    [t("Children come first", "শিশুদের সুরক্ষা সবার আগে"), t("Every decision starts with what is safe and best for the child. We protect each child’s identity and never publish a face or full name without written consent.", "প্রতিটি সিদ্ধান্ত শুরু হয় শিশুর জন্য কী নিরাপদ ও সবচেয়ে ভালো, তা দিয়ে। আমরা প্রতিটি শিশুর পরিচয় সুরক্ষিত রাখি এবং লিখিত সম্মতি ছাড়া কখনও মুখ বা পুরো নাম প্রকাশ করি না।")],
    [t("Always within the law", "সবসময় আইনের মধ্যে"), t("Adoption, child care and fundraising follow the law and official processes. We never arrange anything informally or for money.", "দত্তক, শিশু পরিচর্যা ও তহবিল সংগ্রহ আইন ও সরকারি প্রক্রিয়া মেনে চলে। আমরা কখনও অনানুষ্ঠানিকভাবে বা টাকার বিনিময়ে কিছু করি না।")],
    [t("Open about money", "টাকার ব্যাপারে খোলামেলা"), t("Every donation gets a receipt. Our registration, accounts and annual reports are published for anyone to read.", "প্রতিটি দানের রসিদ দেওয়া হয়। আমাদের নিবন্ধন, হিসাব ও বার্ষিক প্রতিবেদন সবার পড়ার জন্য প্রকাশ করা হয়।")],
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div className="hero-text">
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
              <Link className="btn big donate" href={L("/donate")}>{t("Donate", "দান করুন")}</Link>
            </p>
            <p className="sos"><b>{t("A child in danger right now?", "কোনো শিশু এখনই বিপদে?")}</b> {t("Call Childline 1098 or police 112 first.", "আগে চাইল্ডলাইন ১০৯৮ বা পুলিশ ১১২-এ ফোন করুন।")}</p>
          </div>
          <div className="hero-art">
            <Pic name="hero" alt={t("Children and caregivers outside the shelter home", "আশ্রয়ের বাড়ির সামনে শিশু ও যত্নকর্মীরা")} eager />
          </div>
        </div>
        <div className="wrap quick">
          {([
            ["/get-help", t("Get help", "সাহায্য চাই"), t("Shelter, treatment, food, school", "আশ্রয়, চিকিৎসা, খাবার, স্কুল"), "M12 21s-7-4.6-7-11a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 6.4-7 11-7 11z"],
            ["/adopt", t("Adopt", "দত্তক নিন"), t("Step by step, within the law", "আইন মেনে, ধাপে ধাপে"), "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
            ["/fundraise", t("Raise funds", "তহবিল তুলুন"), t("For treatment or schooling", "চিকিৎসা বা পড়াশোনার জন্য"), "M12 3v18M17 7.500c0-2-2.200-3-5-3s-5 1.200-5 3.200c0 4.800 10 2.600 10 7.300 0 2-2.200 3.500-5 3.500s-5-1.300-5-3.500"],
            ["/festival", t("Give at festivals", "উৎসবে দান"), t("Food, clothes, supplies", "খাবার, জামাকাপড়, সামগ্রী"), "M12 3l2.600 5.800 6.400.700-4.800 4.300 1.400 6.200L12 16.800 6.400 20l1.400-6.200L3 9.500l6.400-.700z"],
          ] as [string, string, string, string][]).map(([href, h, d, ic]) => (
            <Link key={href} href={L(href)} className="q">
              <span className="ic"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ic} /></svg></span>
              <b>{h}</b><span>{d}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="facts" aria-label={t("At a glance", "এক নজরে")}>
        <div className="wrap">
          {facts.map(([n, d]) => (<div key={n}><b>{n}</b><span>{d}</span></div>))}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head-row">
            <div>
              <p className="kicker">{t("Our work", "আমাদের কাজ")}</p>
              <h2>{t("Eight ways we show up.", "আটটি জায়গায় আমরা পাশে থাকি।")}</h2>
            </div>
            <Link className="more" href={L("/what-we-do")}>{t("Read about each →", "প্রতিটি সম্পর্কে পড়ুন →")}</Link>
          </div>
          <ul className="cards">
            {cards.map(([href, img, h, d, tag]) => (
              <li key={href + img}>
                <Link href={L(href)} className="card">
                  <Pic name={img} alt="" />
                  <span className="cb">
                    <span className="tag">{tag}</span>
                    <h3>{h}</h3>
                    <p>{d}</p>
                    <span className="go">{t("Learn more", "আরও জানুন")} <i aria-hidden="true">→</i></span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band tint">
        <div className="wrap">
          <div className="head-row">
            <div>
              <p className="kicker">{t("How we work", "আমরা কীভাবে কাজ করি")}</p>
              <h2>{t("Three promises.", "তিনটি প্রতিশ্রুতি।")}</h2>
            </div>
          </div>
          <ul className="promises">
            {ways.map(([h, d], i) => (
              <li key={h}>
                <span className="pi" aria-hidden="true">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    {i === 0 ? <path d="M12 21s-7-4.600-7-11a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 6.400-7 11-7 11z" /> : i === 1 ? <><path d="M12 3v18M5 7h14" /><path d="M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z" /></> : <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h7" /></>}
                  </svg>
                </span>
                <h3>{h}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div className="c-6">
            <p className="kicker">{t("Where your money goes", "আপনার টাকা কোথায় যায়")}</p>
            <h2>{t("A small gift, a clear result.", "ছোট দান, স্পষ্ট ফল।")}</h2>
            <p className="small">{t("Sample amounts. We will replace them with our real costs before launch.", "নমুনা অঙ্ক। চালুর আগে আমাদের আসল খরচ বসানো হবে।")}</p>
            <ul className="tiers">
              {[["₹500", t("Meals for one child for a week", "একটি শিশুর এক সপ্তাহের খাবার")], ["₹1,500", t("School books and uniform for a year", "এক বছরের বই ও ইউনিফর্ম")], ["₹5,000", t("A month of shelter and care for one child", "একটি শিশুর এক মাসের আশ্রয় ও যত্ন")]].map(([a, d]) => (
                <li key={a}><span className="amt">{a}</span><span>{d}</span></li>
              ))}
            </ul>
            <p style={{ marginTop: "1.4rem" }}><Link className="btn big donate" href={L("/donate")}>{t("Donate", "দান করুন")}</Link></p>
          </div>
          <div className="c-6">
            <LiveStories lang={lang}>
            <Pic name="stories" wide alt={t("A family and children near their home", "বাড়ির কাছে একটি পরিবার ও শিশুরা")} />
            <p className="kicker" style={{ marginTop: "1.2rem" }}>{t("Stories (placeholder)", "গল্প (নমুনা)")}</p>
            <h3>{t("Real stories will go here, with consent.", "সম্মতি নিয়ে এখানে সত্যি গল্প থাকবে।")}</h3>
            <p>{t("We will tell what changed, in which village or ward, and how long it took. We will never show a child’s face or full name without written permission from the guardian.", "কী বদলাল, কোন গ্রাম বা ওয়ার্ডে, কত সময় লাগল, সেটাই বলব। অভিভাবকের লিখিত অনুমতি ছাড়া কখনও শিশুর মুখ বা পুরো নাম দেখাব না।")}</p>
            </LiveStories>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <div>
            <h2>{t("Not sure where to begin?", "কোথা থেকে শুরু করবেন বুঝতে পারছেন না?")}</h2>
            <p>{t("Tap HELP at the bottom right of any page. The helper answers in English, Bangla or Hindi. Or call us.", "যেকোনো পাতার নিচে ডানদিকের ‘সাহায্য’ বোতাম চাপুন। সহকারী বাংলা, হিন্দি বা ইংরেজিতে উত্তর দেবে। অথবা ফোন করুন।")}</p>
          </div>
          <p className="cta" style={{ margin: 0 }}>
            <Link className="btn big light" href={L("/contact")}>{t("Call or write to us", "ফোন করুন বা লিখুন")}</Link>
            <Link className="btn big donate" href={L("/donate")}>{t("Donate", "দান করুন")}</Link>
          </p>
        </div>
      </section>
    </>
  );
}
