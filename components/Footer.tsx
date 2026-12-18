import Link from "next/link";
import OfficeMap from "./OfficeMap";
import { Logo } from "./Header";
import { ui, ORG, PHONE, EMAIL, type Lang } from "@/lib/i18n";

export default function Footer({ lang }: { lang: Lang }) {
  const L = (p: string) => `/${lang}${p}`;
  const f = ui.foot;
  const n = ui.nav;
  const tel = PHONE.replace(/\s/g, "");
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="f-brand">
          <Link href={L("")} className="f-name"><Logo size={30} />{ORG[lang]}</Link>
          <p className="f-contact">
            <a href={`tel:${tel}`}>{PHONE}</a>
            <span aria-hidden="true">·</span>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
          <p className="f-sos">{f.childline[lang]}</p>
        </div>
        <nav className="f-links" aria-label={lang === "bn" ? "আরও পাতা" : "More pages"}>
          <Link href={L("/what-we-do")}>{n.work[lang]}</Link>
          <Link href={L("/festival")}>{f.festival[lang]}</Link>
          <Link href={L("/volunteer")}>{f.volunteer[lang]}</Link>
          <Link href={L("/transparency")}>{f.transparency[lang]}</Link>
          <Link href={L("/faq")}>{f.faq[lang]}</Link>
          <Link href={L("/contact")}>{f.contact[lang]}</Link>
        </nav>
        <div className="f-map">
          <OfficeMap lang={lang} />
        </div>
      </div>
      <div className="wrap f-bot">
        <span>{f.draft[lang]}</span>
        <Link className="btn donate sm" href={L("/donate")}>{n.donate[lang]}</Link>
      </div>
    </footer>
  );
}
