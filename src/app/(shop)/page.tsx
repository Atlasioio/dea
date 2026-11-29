import Image from "next/image";
import Link from "next/link";
import { GUARDIANS, LIFESTYLE } from "@/lib/catalog";

const STEPS = [
  {
    n: "i.",
    title: "Choose your guardian",
    text: "The country you come from, or the one that made you.",
    image: "/images/al.jpg",
  },
  {
    n: "ii.",
    title: "Choose its form",
    text: "Folded origami facets, a fine silhouette, or a guardian that becomes the band.",
    image: "/images/al-flow.jpg",
  },
  {
    n: "iii.",
    title: "Leave the hidden line",
    text: "A word, a name, a date, engraved by hand inside the band, against the skin.",
    image: LIFESTYLE.engraving,
  },
];

export default function HomePage() {
  return (
    <>
      <section className="wrap hero">
        <div className="hero-copy stack">
          <span className="eyebrow">The Origins collection</span>
          <h1 className="display h-xl">
            Carry where
            <br />
            you come <em>from.</em>
          </h1>
          <p className="lede">
            Every country has a guardian: a symbol that has stood for it for centuries. We fold yours into gold,
            finish it by hand and hide a line inside that only you will read.
          </p>
          <div className="cta-row">
            <Link href="/origins" className="btn btn-primary">
              Find your guardian
            </Link>
            <Link href="/guardians/albania" className="btn">
              Design your own
            </Link>
          </div>
        </div>
        <div className="hero-media plate">
          <Image
            src={LIFESTYLE.hand}
            alt="The gold eagle ring worn on a hand resting on linen"
            fill
            priority
            sizes="(max-width: 1000px) 100vw, 50vw"
          />
        </div>
      </section>

      <section className="wrap section stack" style={{ gap: 52 }}>
        <div className="stack" style={{ gap: 14, alignItems: "center", textAlign: "center" }}>
          <span className="eyebrow">Six guardians</span>
          <h2 className="display h-lg">Which one is yours?</h2>
        </div>
        <div className="guardian-row">
          {GUARDIANS.map((g) => (
            <Link key={g.slug} href={`/guardians/${g.slug}`} className="guardian-card">
              <span className="plate ratio-45">
                <Image src={g.images.origami!} alt={`${g.symbol} ring, ${g.country}`} fill sizes="(max-width: 1000px) 33vw, 16vw" />
              </span>
              <span className="serif italic" style={{ fontSize: 22 }}>
                {g.native}
              </span>
              <span className="label muted" style={{ marginTop: -6 }}>
                {g.symbol}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section style={{ background: "var(--sand)" }}>
        <div className="wrap section stack" style={{ gap: 56 }}>
          <div className="row-between">
            <h2 className="display h-lg">Made for you, in three choices</h2>
            <Link href="/guardians/albania" className="link-underline">
              Begin your piece
            </Link>
          </div>
          <div className="steps">
            {STEPS.map((s) => (
              <div key={s.n} className="stack" style={{ gap: 18 }}>
                <div className="plate ratio-45">
                  <Image src={s.image} alt="" fill sizes="(max-width: 860px) 100vw, 33vw" />
                </div>
                <div className="step-title">
                  <span>{s.n}</span>
                  {s.title}
                </div>
                <p className="prose">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="atelier" className="split dark">
        <div className="plate" style={{ minHeight: 560, background: "#2b2118" }}>
          <Image src={LIFESTYLE.atelier} alt="A goldsmith finishing a faceted gold bird at the bench" fill sizes="(max-width: 960px) 100vw, 50vw" />
        </div>
        <div className="band-copy">
          <span className="eyebrow" style={{ color: "#c9a46a" }}>
            The Atelier
          </span>
          <h2 className="display h-lg">
            Folded by hand,
            <br />
            facet by facet.
          </h2>
          <p className="prose">
            Each guardian is cast in recycled 18k gold, then hand-polished plane by plane at the bench. It takes a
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
            Oxblood leather lined in suede, and a card that tells your guardian’s legend in your country’s own
            language.
          </p>
          <ul className="checks" style={{ fontSize: 14 }}>
            <li>Complimentary engraving</li>
            <li>Insured delivery</li>
            <li>Lifetime care and cleaning</li>
            <li>30-day returns</li>
          </ul>
        </div>
      </section>
    </>
  );
}
