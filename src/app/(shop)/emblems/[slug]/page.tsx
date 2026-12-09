import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Configurator } from "@/components/Configurator";
import { ConfiguratorFromUrl } from "@/components/ConfiguratorFromUrl";
import { EMBLEMS, formatSek, fromPrice, getEmblem } from "@/lib/catalog";
import { getPainting } from "@/lib/paintings";
import { getStore } from "@/lib/commerce";

export function generateStaticParams() {
  return EMBLEMS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/emblems/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = getEmblem(slug);
  if (!g) return {};
  return { title: g.title, description: `${g.symbol} of ${g.country}, in recycled 18k gold. ${g.story}` };
}

export default async function EmblemPage({ params }: PageProps<"/emblems/[slug]">) {
  const { slug } = await params;
  const emblem = getEmblem(slug);
  if (!emblem) notFound();

  const others = EMBLEMS.filter((g) => g.slug !== emblem.slug);
  const store = await getStore();
  const painting = getPainting(emblem.slug);

  return (
    <>
      <div className="wrap">
        <Link href="/shop" className="pdp-back pdp-back-top">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4" /></svg>
          All rings
        </Link>
        <Suspense fallback={<Configurator emblem={emblem} />}>
          <ConfiguratorFromUrl emblem={emblem} />
        </Suspense>
      </div>

      {/* the story of the emblem, calm and on its own; its painting is offered in one quiet line */}
      <section className="pdp-story">
        <h2 className="pdp-story-title">{emblem.storyTitle}</h2>
        <p className="pdp-story-body">{emblem.story}</p>
        {painting && (
          <div className="pdp-story-print">
            <p>
              {painting.title} is painted in oil by our family painter and comes as a signed print, {formatSek(store.print.price)}.
            </p>
            <Link href={`/shop/paintings#${emblem.slug}`} className="btn-dea btn-dea-outline">
              See the print
            </Link>
          </div>
        )}
      </section>

      <section className="wrap section stack" style={{ gap: 40 }}>
        <div className="row-between">
          <h2 className="display h-md">The other emblems</h2>
          <Link href="/shop" className="painting-link">
            All rings
          </Link>
        </div>
        <div className="emblem-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))" }}>
          {others.map((g) => (
            <Link key={g.slug} href={`/emblems/${g.slug}`} className="emblem-card">
              <span className="plate ratio-45">
                <Image src={g.images.origami!} alt={`${g.symbol} ring`} fill sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 20vw" />
              </span>
              <span className="t-h4">
                {g.title}
              </span>
              <span className="muted t-small" style={{ marginTop: -4 }}>
                {g.country} · {formatSek(Math.min(...Object.values(store.rings[g.slug]?.prices ?? { x: fromPrice(g) })))}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
