import Link from "next/link";
import OfficeMap from "./OfficeMap";
import { Logo } from "./Header";
import { ui, ORG, PHONE, EMAIL, type Lang } from "@/lib/i18n";

const I = (d: string) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export default function Footer({ lang }: { lang: Lang }) {
  const L = (p: string) => `/${lang}${p}`;
  const f = ui.foot;
  const n = ui.nav;
  const tel = PHONE.replace(/\s/g, "");
  const links: [string, string][] = [
    [L(""), n.home[lang]],
    [L("/festival"), f.festival[lang]],
    [L("/get-help"), n.help[lang]],
    [L("/volunteer"), f.volunteer[lang]],
    [L("/adopt"), n.adopt[lang]],
    [L("/transparency"), f.transparency[lang]],
    [L("/fundraise"), n.fundraise[lang]],
    [L("/faq"), f.faq[lang]],
    [L("/about"), n.about[lang]],
    [L("/contact"), f.contact[lang]],
    [L("/what-we-do"), n.work[lang]],
    [L("/login"), n.signin[lang]],
  ];
  return (
    <footer className="foot">
      <div className="wrap foot-in">
        <div className="f-map">
          <h3>{f.find[lang]}</h3>
          <OfficeMap lang={lang} />
        </div>

        <div className="f-brand">
          <Link href={L("")} className="f-name"><Logo size={34} /><span>{ORG[lang]}</span></Link>
          <ul className="f-info">
            <li>{I("M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z")}<a href={`tel:${tel}`}>{PHONE}</a></li>
            <li>{I("M3 6h18v12H3zM3 7l9 7 9-7")}<a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li>{I("M12 3l9 16H3zM12 10v4M12 17v.1")}<span>{f.childline[lang]}</span></li>
          </ul>
          <p className="f-note">{lang === "bn" ? "পশ্চিমবঙ্গ · শিশু, পরিবার, সমাজ" : "West Bengal · Children, families, community"}</p>
        </div>

        <nav className="f-nav" aria-label={lang === "bn" ? "সব পাতা" : "All pages"}>
          <ul>
            {links.map(([href, label]) => (<li key={href}><Link href={href}>{label}</Link></li>))}
          </ul>
          <Link className="btn donate f-donate" href={L("/donate")}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21s-8-5.200-8-11.200A4.800 4.800 0 0 1 12 7a4.800 4.800 0 0 1 8 3.800C20 15.800 12 21 12 21z" /></svg>
            {n.donate[lang]}
          </Link>
        </nav>
      </div>
      <div className="wrap f-bot">
        <span>© {new Date().getFullYear()} {ORG[lang]}</span>
      </div>
    </footer>
  );
}
