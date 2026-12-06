import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { LIFESTYLE } from "@/lib/catalog";
import { PAINTINGS } from "@/lib/paintings";
import { AboutIntro } from "@/components/AboutIntro";

export const metadata: Metadata = {
  title: "Our story",
  description:
    "Dea began in Stockholm, with a longing for the Ionian Sea: a way to keep a place you love close, in 18k gold, beside its sea painted by hand.",
};

export default function AboutPage() {
  const home = PAINTINGS.find((p) => p.slug === "albania")!;
  const here = PAINTINGS.find((p) => p.slug === "sweden")!;
  // the easel shows a third sea, so the Ionian is not seen three times on one page
  const easel = PAINTINGS.find((p) => p.slug === "japan") ?? home;

  return (
    <div className="about">
      <AboutIntro src="/about/cliffs.jpg" />
      <section className="ab-hero">
        <div className="ab-hero-copy">
          <span className="shop-kicker">Our story</span>
          <h1 className="at-display">
            A way to keep
            <br />
            home <em>close.</em>
          </h1>
          <p className="at-lede">
            Dea began in Stockholm, with a longing for a sea far away, and a feeling anyone who has moved from home
            will know.
          </p>
        </div>
        {/* the painting as a postcard from home: a stamp with the eagle ring, a postmark, a line by hand */}
        <figure className="ab-portrait">
          <div className="ab-postcard">
            <Image src="/about/cliffs.jpg" alt="A woman sitting on the cliffs above the Ionian Sea, looking out across the water, painted in oil" width={1024} height={1280} sizes="(max-width: 900px) 80vw, 440px" priority />
            <span className="ab-postcard-stamp" aria-hidden="true">
              <Image src="/images/ring-al.jpg" alt="" width={120} height={120} sizes="80px" />
            </span>
            <span className="ab-postcard-mark" aria-hidden="true">
              Shqipëria
              <br />
              ·
              <br />
              Ionian Sea
            </span>
            <figcaption className="ab-postcard-note">Home, by the sea</figcaption>
          </div>
        </figure>
      </section>

      <section className="ab-letter" aria-labelledby="ab-letter-head">
        <span className="shop-kicker" id="ab-letter-head">How Dea began</span>
        <div className="ab-letter-body">
          <p className="ab-first">
            Dea was born from nostalgia: a love of the sea, of jewellery, and of paintings that hold a place still,
            long after you have left it.
          </p>
          <p>
            Stockholm is a beautiful city, with the quiet light of the Baltic. But home was somewhere else:
            Albania, its cliffs, and the Ionian below them, a turquoise you only find there.
          </p>
          <p>
            The wish was simple. A way to keep that place close: something small to wear every day and touch without
            thinking. So Dea began with Albania’s eagle, in gold.
          </p>
          <p>
            And beside every ring, its sea, painted by hand by our family painter. Far from home, the paintings became
            a way to stay close to family too: every Dea ring carries a thread back to the people who made it.
          </p>
          <p>
            And it soon became clear how many of us carry a place inside us: where we grew up, where our family is
            from, where we fell in love, or simply where we felt most ourselves. Our rings are made for every one of those places.
          </p>
          <p className="ab-carry">
            This way you will always carry it with you: your home, your family, or simply a feeling you never want to
            lose.
          </p>
        </div>
      </section>

      <section className="ab-seas" aria-label="Two seas">
        <figure>
          <span className="frame frame-sm">
            <Image src={here.image} alt={`${here.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 90vw, 44vw" />
          </span>
          <figcaption>
            <span className="t-label">Where we live</span>
            <span className="t-small">The Baltic Sea, Stockholm</span>
          </figcaption>
        </figure>
        <figure>
          <span className="frame frame-sm">
            <Image src={home.image} alt={`${home.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 90vw, 44vw" />
          </span>
          <figcaption>
            <span className="t-label">Where it began</span>
            <span className="t-small">The Ionian Sea, Albania</span>
          </figcaption>
        </figure>
        <p className="ab-seas-note at-body">
          Every Dea ring lives between two places: the one you are in, and the one you carry with you.
        </p>
      </section>

      <section className="ab-word" aria-labelledby="ab-word-head">
        <p className="ab-word-entry">
          <span className="ab-word-term" id="ab-word-head">Dea</span>
          <span className="ab-word-say">/ˈde.a/</span>
          <span className="ab-word-kind">Latin, noun</span>
        </p>
        <p className="at-body ab-word-note">
          The feminine of <em>deus</em>, from an old root meaning <em>shining</em>, <em>of the sky</em>. The Romans
          gave the name to the goddesses of their rivers, their harvests and their homes. Bona Dea, the Good Goddess,
          was honoured by women alone. And on Roman tombs, <em>dea</em> was carved for the women who were loved most.
        </p>
      </section>

      <section className="ab-twice" aria-labelledby="ab-twice-head">
        <div className="ab-twice-head">
          <span className="shop-kicker">Made twice, by hand</span>
          <h2 className="at-heading" id="ab-twice-head">
            Once in gold, once <em>in paint.</em>
          </h2>
        </div>
        <article>
          <div className="at-photo">
            <Image src="/images/bench-al.jpg" alt="A goldsmith finishing the Eagle of Albania at the bench" fill sizes="(max-width: 900px) 100vw, 45vw" />
          </div>
          <span className="t-h4">At the goldsmith’s bench</span>
          <p className="at-body">
            Each ring is made in recycled 18k gold and polished by hand. Inside the band we engrave a hidden
            line of your choosing.
          </p>
        </article>
        <article>
          <div className="at-photo ab-easel">
            <Image src={easel.image} alt={`${easel.title}, painted by hand in oil`} fill sizes="(max-width: 900px) 100vw, 45vw" />
          </div>
          <span className="t-h4">At the easel</span>
          <p className="at-body">
            Every sea on Dea is painted in oil by our family painter, so each ring carries a little of us with it,
            wherever it goes.
          </p>
          <div className="at-links">
            <Link href="/shop/paintings" className="btn-dea btn-dea-outline">
              Buy the paintings
            </Link>
            <a href={SITE.painterHref} className="painting-link" target="_blank" rel="noopener">
              More of the painter’s work
            </a>
          </div>
        </article>
      </section>

      <section className="ab-emblems">
        <div className="ab-emblems-head">
          <h2 className="at-heading">
            Every place has an <em>emblem.</em>
          </h2>
          <p className="at-body">
            An eagle for Albania, a moose for Sweden, a dragon for China. Choose any place you feel tied to, not only
            where you come from. We make its emblem in gold, paint its sea, and engrave a hidden line inside the band
            that only you need to know.
          </p>
        </div>
        <ul className="ab-rings" aria-label="The first collection">
          {PAINTINGS.map((p) => (
            <li key={p.slug}>
              <Link href={`/emblems/${p.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.ring} alt={`${p.ringName}, an 18k gold ring`} />
                <span className="t-small">{p.country}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="ab-design" aria-labelledby="ab-design-head">
        <div className="ab-design-head">
          <span className="shop-kicker">How we design</span>
          <h2 className="at-heading" id="ab-design-head">
            Quietly elegant, <em>rich up close.</em>
          </h2>
          <p className="at-body">
            Our taste is minimal, clean and elegant. Every ring is fine enough to wear every day, so its emblem goes
            wherever you go. Only when you look closer do you find the detail.
          </p>
        </div>
        <ol className="ab-design-list">
          <li>
            <span className="ab-design-num">01</span>
            <span className="t-h4">The band</span>
            <span className="at-body">
              Slim and elegant, with a quiet texture that carries its sea: soft waves for the Ionian, hammered light for
              the Baltic, a gentle twist for the East China Sea.
            </span>
          </li>
          <li>
            <span className="ab-design-num">02</span>
            <span className="t-h4">The emblem</span>
            <span className="at-body">
              Small and calm, it carries the meaning. It rises out of the band rather than sitting on top of it, so
              the two read as one.
            </span>
          </li>
          <li>
            <span className="ab-design-num">03</span>
            <span className="t-h4">A touch of its sea</span>
            <span className="at-body">
              Where it belongs, one small stone in the colour of the water: sea glass from the Ionian, a blush of
              Baltic dusk, a bead of jade.
            </span>
          </li>
        </ol>
      </section>

      <section className="ab-believe">
        <div className="ab-believe-head">
          <span className="shop-kicker">What we believe</span>
          <h2 className="at-heading">Small, lasting, and made for you.</h2>
          <div className="at-photo ab-box">
            <Image src={LIFESTYLE.box} alt="The ring in its oxblood Dea box beside its legend card" fill sizes="(max-width: 900px) 100vw, 36vw" />
          </div>
        </div>
        <ul className="ab-list">
          <li>
            <span className="t-h4">Finished by hand</span>
            <span className="at-body">In recycled 18k gold, never mass-produced.</span>
          </li>
          <li>
            <span className="t-h4">The Dea box</span>
            <span className="at-body">Each ring arrives in oxblood leather, with a card telling its emblem’s story in its own language.</span>
          </li>
          <li>
            <span className="t-h4">Care for life</span>
            <span className="at-body">Cleaning and care for as long as you wear it.</span>
          </li>
        </ul>
      </section>

      <section className="ab-end">
        <p className="at-body">Dea begins with rings. Necklaces, earrings and more will follow.</p>
        <Link href="/shop" className="btn-dea">
          Find your emblem
        </Link>
      </section>
    </div>
  );
}
