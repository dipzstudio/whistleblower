import { getLang, type P } from "@/lib/page";
import { LiveFaq } from "@/components/Live";

export async function generateMetadata({ params }: P) { const { t } = await getLang(params); return { title: t("Questions", "প্রশ্নোত্তর") }; }

export default async function Faq({ params }: P) {
  const { t, L, lang } = await getLang(params);
  const groups: { h: string; qa: [string, string][] }[] = [
    { h: t("About us", "আমাদের সম্পর্কে"), qa: [
      [t("What does the association do?", "সংস্থা কী কাজ করে?"), t("We shelter children and give them healthcare, food and education; help parents adopt legally; help raise funds for people in need; and take food, clothes and supplies to poor and needy people with clubs and groups at festivals and occasions.", "আমরা শিশুদের আশ্রয়, স্বাস্থ্যসেবা, খাবার ও শিক্ষা দিই; আইনসম্মতভাবে দত্তক নিতে অভিভাবকদের সাহায্য করি; অভাবী মানুষের জন্য তহবিল তুলতে সাহায্য করি; এবং উৎসব ও অনুষ্ঠানে ক্লাব ও সংগঠনের সঙ্গে গরিব ও দুঃস্থদের কাছে খাবার, জামাকাপড় ও সামগ্রী পৌঁছে দিই।")],
      [t("Where do you work?", "কোথায় কাজ করেন?"), t("In West Bengal. [Districts to be listed by the association.]", "পশ্চিমবঙ্গে। [জেলার তালিকা সংস্থা দেবে।]")],
    ] },
    { h: t("Getting help", "সাহায্য পাওয়া"), qa: [
      [t("How do I ask for help for a child?", "শিশুর জন্য সাহায্য কীভাবে চাইব?"), t("Use the Get help page, or call us. In an emergency call Childline 1098 first.", "'সাহায্য চাই' পাতা ব্যবহার করুন বা ফোন করুন। জরুরি হলে আগে চাইল্ডলাইন ১০৯৮-এ ফোন করুন।")],
      [t("Does it cost anything?", "এর জন্য কি টাকা লাগে?"), t("No. We never charge for help, and nobody on our team may ask you for money.", "না। সাহায্যের জন্য আমরা কখনও টাকা নিই না, আর আমাদের দলের কেউ আপনার কাছে টাকা চাইতে পারেন না।")],
    ] },
    { h: t("Adoption", "দত্তক"), qa: [
      [t("Can anyone adopt through you?", "আপনাদের মাধ্যমে কি যে কেউ দত্তক নিতে পারেন?"), t("Adoption follows the law and the official process, so eligibility rules apply. Send an enquiry and we will explain what applies to you.", "দত্তক আইন ও সরকারি প্রক্রিয়া মেনে হয়, তাই যোগ্যতার নিয়ম আছে। অনুসন্ধান পাঠান, আপনার ক্ষেত্রে কী প্রযোজ্য আমরা বুঝিয়ে বলব।")],
      [t("Can you give me a child quickly if I pay?", "টাকা দিলে কি তাড়াতাড়ি শিশু পাওয়া যায়?"), t("No. Nobody can lawfully sell or give a child outside the official system. If someone offers, please report it to Childline 1098.", "না। সরকারি ব্যবস্থার বাইরে কেউ আইনত শিশুকে বিক্রি বা দান করতে পারেন না। কেউ প্রস্তাব দিলে চাইল্ডলাইন ১০৯৮-এ জানান।")],
    ] },
    { h: t("Donating", "দান"), qa: [
      [t("Is my donation safe?", "আমার দান কি নিরাপদ?"), t("Online payments will go through a licensed payment gateway. We never see your card number. A receipt is emailed.", "অনলাইন পেমেন্ট লাইসেন্সপ্রাপ্ত পেমেন্ট গেটওয়ের মাধ্যমে হবে। আপনার কার্ড নম্বর আমরা দেখতে পাই না। রসিদ ইমেলে যাবে।")],
      [t("Can I get a tax receipt?", "কর-রসিদ পাব কি?"), t("Yes, once our 80G registration details are published. [To be confirmed.]", "হ্যাঁ, আমাদের ৮০জি নিবন্ধনের তথ্য প্রকাশ হলে। [নিশ্চিত করা হবে।]")],
      [t("Can I choose where my money goes?", "আমার টাকা কোথায় যাবে, তা কি ঠিক করতে পারি?"), t("Yes. On the Donate page you can choose shelter, healthcare, food, education, festival giving, or wherever it is needed most.", "হ্যাঁ। 'দান করুন' পাতায় আশ্রয়, স্বাস্থ্যসেবা, খাবার, শিক্ষা, উৎসবে দান বা যেখানে সবচেয়ে বেশি দরকার, বেছে নিতে পারেন।")],
    ] },
    { h: t("Clubs, fundraising and volunteering", "ক্লাব, তহবিল ও স্বেচ্ছাসেবা"), qa: [
      [t("Can my club give food or clothes at a festival?", "আমাদের ক্লাব কি উৎসবে খাবার বা জামাকাপড় দিতে পারে?"), t("Yes. Register on the Festival page and we will plan it with you.", "হ্যাঁ। 'উৎসবে দান' পাতায় নথিভুক্ত করুন, আমরা আপনার সঙ্গে পরিকল্পনা করব।")],
      [t("How do you check a fundraising case?", "তহবিল সংগ্রহের ঘটনা কীভাবে যাচাই করেন?"), t("We call, visit where possible, and check documents such as ID, medical reports and estimates before anything is published.", "প্রকাশের আগে আমরা ফোন করি, সম্ভব হলে গিয়ে দেখি এবং পরিচয়পত্র, চিকিৎসার রিপোর্ট ও খরচের হিসাব যাচাই করি।")],
      [t("Who can volunteer?", "কে স্বেচ্ছাসেবক হতে পারেন?"), t("Anyone aged 18 or over. Volunteers are introduced to the team and are never left alone with a child.", "১৮ বা তার বেশি বয়সী যে কেউ। স্বেচ্ছাসেবকদের দলের সঙ্গে পরিচয় করানো হয় এবং কাউকে শিশুর সঙ্গে একা রাখা হয় না।")],
    ] },
    { h: t("This website", "এই ওয়েবসাইট"), qa: [
      [t("Who sees the details I send?", "আমার পাঠানো তথ্য কে দেখে?"), t("Only the team members who need them to help you. We do not sell or share them.", "শুধু যে দলের সদস্যদের আপনাকে সাহায্য করতে দরকার। আমরা বিক্রি বা অন্যকে দিই না।")],
      [t("What is the little robot at the bottom right?", "নিচে ডানদিকের ছোট রোবটটি কী?"), t("An automated helper that answers from this website’s information, in English, Bangla or Hindi. It can be wrong, so for anything important please call us.", "একটি স্বয়ংক্রিয় সহকারী, যে এই ওয়েবসাইটের তথ্য থেকে বাংলা, হিন্দি বা ইংরেজিতে উত্তর দেয়। ভুল হতে পারে, তাই গুরুত্বপূর্ণ বিষয়ে ফোন করুন।")],
    ] },
  ];
  return (
    <section className="band">
      <div className="wrap split">
        <div className="c-4"><p className="kicker">{t("Questions", "প্রশ্নোত্তর")}</p><h1 style={{ fontSize: "clamp(2rem,4vw,3rem)" }}>{t("Things people ask us", "যা সবাই জানতে চান")}</h1></div>
        <div className="c-8" style={{ gridColumn: "span 8" }}>
          <LiveFaq lang={lang}>
          {groups.map((g) => (
            <div key={g.h} style={{ marginBottom: "2.5rem" }}>
              <h2 style={{ fontSize: "1.3rem", color: "var(--accent)" }}>{g.h}</h2>
              <ul className="rows">{g.qa.map(([q, a]) => (<li key={q} style={{ gridTemplateColumns: "1fr 1.4fr" }}><h3>{q}</h3><p>{a}</p></li>))}</ul>
            </div>
          ))}
          </LiveFaq>
          <p><a href={L("/contact")}>{t("Still stuck? Contact us →", "আরও জানতে যোগাযোগ করুন →")}</a></p>
        </div>
      </div>
    </section>
  );
}
