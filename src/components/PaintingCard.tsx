import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { AddPrintButton } from "./AddPrintButton";
import { formatSek } from "@/lib/catalog";
import { getStore } from "@/lib/commerce";
import { type Painting } from "@/lib/paintings";

// One painting, framed, with its print to buy and a way to learn about the original.
export async function PaintingCard({ painting, priority = false }: { painting: Painting; priority?: boolean }) {
  const printPrice = (await getStore()).print.price;
  const enquire = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`The original: ${painting.title}`)}`;

  return (
    <article className="painting" id={painting.slug}>
      <span className="frame">
        <Image src={painting.image} alt={`${painting.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 100vw, 45vw" priority={priority} />
      </span>
      <div className="painting-meta">
        <div>
          <h2 className="t-h3 painting-title">{painting.title}</h2>
          <p className="t-small" style={{ margin: "4px 0 0" }}>
            {painting.country} ·{" "}
            <Link href={`/emblems/${painting.slug}`} className="painting-ringlink">
              Its ring: {painting.ringName} →
            </Link>
          </p>
        </div>
        <span className="t-price">{formatSek(printPrice)}</span>
      </div>
      <div className="painting-buy">
        <AddPrintButton slug={painting.slug} showPrice={false} outline />
        <a href={enquire} className="painting-link">
          About the original
        </a>
      </div>
    </article>
  );
}
