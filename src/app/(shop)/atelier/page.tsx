import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LIFESTYLE } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "The Atelier · Dea",
  description: "Each emblem is cast in recycled 18k gold and hand-polished plane by plane at the bench.",
};

export default function AtelierPage() {
  return (
    <>
      <section id="atelier" className="split dark">
        <div className="plate" style={{ minHeight: 560, background: "#2b2118" }}>
          <Image src={LIFESTYLE.atelier} alt="A goldsmith finishing a faceted gold bird at the bench" fill sizes="(max-width: 960px) 100vw, 50vw" priority />
        </div>
        <div className="band-copy">
          <span className="eyebrow" style={{ color: "#c9a46a" }}>
            The Atelier
          </span>
          <h1 className="display h-lg">
            Folded by hand,
            <br />
            facet by facet.
          </h1>
          <p className="prose">
            Each emblem is cast in recycled 18k gold, then hand-polished plane by plane at the bench. It takes a
            little time, because it should.
          </p>
        </div>
      </section>

      <section className="wrap section hero">
        <div className="plate ratio-54" style={{ flex: "1 1 520px" }}>
          <Image src={LIFESTYLE.box} alt="The ring in its oxblood Dea box beside a card" fill sizes="(max-width: 1000px) 100vw, 55vw" />
        </div>
        <div className="stack" style={{ flex: "1 1 360px", gap: 22 }}>
          <h2 className="display h-md">Arrives in the Dea box, with its story.</h2>
          <p className="prose">
            Oxblood leather lined in suede, and a card that tells your emblem’s legend in your country’s own
            language.
          </p>
          <ul className="checks" style={{ fontSize: 14 }}>
            <li>Complimentary engraving</li>
            <li>Insured delivery</li>
            <li>Lifetime care and cleaning</li>
            <li>30-day returns</li>
          </ul>
          <Link href="/origins" className="btn" style={{ alignSelf: "flex-start" }}>
            Find your emblem
          </Link>
        </div>
      </section>
    </>
  );
}
