import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { EMBLEMS, LIFESTYLE } from "@/lib/catalog";
import { PAINTINGS } from "@/lib/paintings";

export const metadata: Metadata = {
  title: "The Atelier",
  description:
    "Every Dea emblem is made twice: once in 18k gold at the goldsmith’s bench, and once in oil, the sea beside its place, painted by hand.",
};

const nameOf = (slug: string) => {
  const e = EMBLEMS.find((x) => x.slug === slug)!;
  const animal = e.symbolShort.replace(/^the\s+/i, "");
  return `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${e.country}`;
};

export default function AtelierPage() {
  const hero = PAINTINGS.find((p) => p.slug === "albania") ?? PAINTINGS[0];

  const easel = PAINTINGS.find((p) => p.slug === "italy") ?? PAINTINGS[1];

  return (
    <div className="atelier">
      <section className="at-hero">
        <div className="at-hero-copy">
          <span className="shop-kicker">The Atelier</span>
          <h1 className="at-display">
            Made twice,
            <br />
            <em>by hand.</em>
          </h1>
          <p className="at-lede">
            Every emblem at Dea is made twice. Once in 18k gold, at the goldsmith’s bench. And once in oil: the sea
            beside its place, painted by hand by our family painter.
          </p>
          <div className="at-links" style={{ marginTop: 28 }}>
            <a href={SITE.painterHref} className="btn-dea" target="_blank" rel="noopener">
              Visit the painter’s studio
            </a>
            <Link href="/shop/paintings" className="btn-dea btn-dea-outline">
              Buy the paintings
            </Link>
          </div>
        </div>
        <div className="at-hero-art">
          <span className="frame">
            <Image src={hero.image} alt={`${hero.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 100vw, 55vw" priority />
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="at-hero-ring" src={hero.ring} alt={`${nameOf(hero.slug)}, an 18k gold ring`} />
        </div>
      </section>

      <section className="at-two">
        <article>
          <div className="at-photo">
            <Image src={LIFESTYLE.atelier} alt="A goldsmith finishing a faceted gold emblem at the bench" fill sizes="(max-width: 900px) 100vw, 45vw" />
          </div>
          <span className="shop-kicker">The bench</span>
          <h2 className="at-heading">Folded in gold, facet by facet.</h2>
          <p className="at-body">
            Each emblem is cast in recycled 18k gold, then hand-polished plane by plane. Inside the band we engrave a
            hidden line of your choosing. It takes a little time, because it should.
          </p>
        </article>
        <article>
          <div className="at-photo at-photo-paint">
            <span className="frame">
              <Image src={easel.image} alt={`${easel.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 100vw, 40vw" />
            </span>
          </div>
          <span className="shop-kicker">The easel</span>
          <h2 className="at-heading">The sea beside every place.</h2>
          <p className="at-body">
            For every emblem, our family painter paints its sea: the Ionian below Albania’s cliffs, the Baltic among
            Stockholm’s islands. Each one in oil, by hand, and it becomes the picture that travels with its ring.
          </p>
          <div className="at-links">
            <Link href="/shop/paintings" className="btn-dea btn-dea-outline">
              Buy the paintings
            </Link>
            <a href={SITE.painterHref} className="painting-link" target="_blank" rel="noopener">
              See more of the artwork
            </a>
          </div>
        </article>
      </section>

      <section className="at-pairs">
        <div className="at-pairs-head">
          <h2 className="at-heading">Each ring, beside its sea.</h2>
          <p className="at-body">Six places so far, each one a ring and a painting.</p>
        </div>
        <div className="at-pair-grid">
          {PAINTINGS.map((p) => (
            <Link key={p.slug} href={`/emblems/${p.slug}`} className="at-pair">
              <span className="at-pair-art">
                <Image src={p.image} alt="" width={720} height={480} sizes="(max-width: 900px) 100vw, 33vw" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.ring} alt={`${nameOf(p.slug)}, an 18k gold ring`} />
              </span>
              <span className="at-pair-title">{nameOf(p.slug)}</span>
              <span className="painting-small">{p.sea}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="at-next">
        <div>
          <span className="shop-kicker">The first collection</span>
          <h2 className="at-heading">This is only the beginning.</h2>
        </div>
        <p className="at-body">
          Dea begins with rings. Necklaces, earrings and more will follow, each made the same way: a place, its
          emblem in gold, and its sea in paint.
        </p>
      </section>

      <section className="at-box">
        <div className="at-photo">
          <Image src={LIFESTYLE.box} alt="The ring in its oxblood Dea box beside a card" fill sizes="(max-width: 900px) 100vw, 50vw" />
        </div>
        <div>
          <h2 className="at-heading">Arrives in the Dea box, with its story.</h2>
          <p className="at-body">
            Oxblood leather lined in suede, and a card that tells your emblem’s legend in your country’s own
            language.
          </p>
          <ul className="at-list">
            <li>Complimentary engraving</li>
            <li>Insured delivery</li>
            <li>Lifetime care and cleaning</li>
            <li>30-day returns</li>
          </ul>
          <Link href="/shop" className="btn-dea">
            Find your emblem
          </Link>
        </div>
      </section>
    </div>
  );
}
