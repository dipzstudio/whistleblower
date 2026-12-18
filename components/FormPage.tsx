import type { ReactNode } from "react";

// Shared layout for the "tell us" pages: words on the left, form on the right.
export default function FormPage({ kicker, title, lede, children, aside }: { kicker: string; title: string; lede: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="band">
      <div className="wrap split">
        <div className="c-5">
          <p className="kicker">{kicker}</p>
          <h1 style={{ fontSize: "clamp(2rem,4.2vw,3.2rem)" }}>{title}</h1>
          <p className="lede">{lede}</p>
          {aside}
        </div>
        <div className="c-6" style={{ gridColumn: "7 / span 6" }}>{children}</div>
      </div>
    </section>
  );
}
