import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/config/site";
import { AddPrintButton } from "./AddPrintButton";
import { ORIGINAL, PRINT, type Painting } from "@/lib/paintings";

// One painting, framed, with its print to buy and its original to ask about.
export function PaintingCard({ painting, priority = false }: { painting: Painting; priority?: boolean }) {
  const enquire = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`The original: ${painting.title}`)}`;

  return (
    <article className="painting">
      <span className="frame">
        <Image src={painting.image} alt={`${painting.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 100vw, 45vw" priority={priority} />
      </span>
      <div className="painting-meta">
        <div>
          <h2 className="painting-title">{painting.title}</h2>
          <p className="painting-small">
            {painting.country}, {ORIGINAL.medium.toLowerCase()}, {ORIGINAL.size}
          </p>
        </div>
        <Link href={`/emblems/${painting.slug}`} className="painting-ring">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={painting.ring} alt="" />
          <span>
            <span className="painting-ring-kicker">Its ring</span>
            <span className="painting-ring-name">{painting.ringName}</span>
          </span>
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M0 5h14M10 1l4 4-4 4" /></svg>
        </Link>
      </div>
      <div className="painting-buy">
        <AddPrintButton slug={painting.slug} />
        <a href={enquire} className="painting-link">
          Ask about the original
        </a>
      </div>
      <p className="painting-small">Print: {PRINT.note.toLowerCase()}, {PRINT.size}.</p>
    </article>
  );
}
