import Link from "next/link";
import OfficeMap from "./OfficeMap";
import { ui, ORG, PHONE, EMAIL, type Lang } from "@/lib/i18n";

export default function Footer({ lang }: { lang: Lang }) {
  const L = (p: string) => `/${lang}${p}`;
  const f = ui.foot;
  return (
    <footer className="foot">
      <div className="wrap split">
        <div className="c-5">
          <h3>{ORG[lang]}</h3>
          <p className="small">{f.address[lang]}</p>
          <p>
            <a href={`tel:${PHONE.replace(/\s/g, "")}`}>{PHONE}</a><br />
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="small">{lang === "bn" ? "শিশু বিপদে থাকলে চাইল্ডলাইন: ১০৯৮" : "A child in danger? Childline: 1098"}</p>
        </div>
        <div className="c-3">
          <h3>{f.more[lang]}</h3>
          <ul>
            <li><Link href={L("/festival")}>{f.festival[lang]}</Link></li>
            <li><Link href={L("/volunteer")}>{f.volunteer[lang]}</Link></li>
            <li><Link href={L("/transparency")}>{f.transparency[lang]}</Link></li>
            <li><Link href={L("/faq")}>{f.faq[lang]}</Link></li>
            <li><Link href={L("/contact")}>{f.contact[lang]}</Link></li>
          </ul>
        </div>
        <div className="c-4">
          <h3>{f.find[lang]}</h3>
          <OfficeMap lang={lang} />
        </div>
      </div>
      <div className="wrap">
        <p className="small fine">{f.draft[lang]}</p>
      </div>
    </footer>
  );
}
