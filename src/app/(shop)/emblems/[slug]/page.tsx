import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Configurator } from "@/components/Configurator";
import { ConfiguratorFromUrl } from "@/components/ConfiguratorFromUrl";
import { AddPrintButton } from "@/components/AddPrintButton";
import { EMBLEMS, formatSek, fromPrice, getEmblem } from "@/lib/catalog";
import { PRINT, getPainting } from "@/lib/paintings";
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
      <div className="wrap breadcrumb">
        <Link href="/shop">Rings</Link>
        <span style={{ padding: "0 8px" }}>/</span>
        <span style={{ color: "var(--ink)" }}>{emblem.country}</span>
      </div>

      <div className="wrap">
        <Suspense fallback={<Configurator emblem={emblem} />}>
          <ConfiguratorFromUrl emblem={emblem} />
        </Suspense>
      </div>

      {painting && (
        <section className="pdp-sea">
          <span className="frame">
            <Image src={painting.image} alt={`${painting.title}, painted by hand in oil`} width={1200} height={800} sizes="(max-width: 900px) 100vw, 55vw" />
          </span>
          <div className="pdp-sea-copy">
            <span className="shop-kicker">The meaning</span>
            <h2 className="at-heading">{emblem.storyTitle}</h2>
            <p className="at-body">{emblem.story}</p>
            <hr className="rule" />
            <span className="shop-kicker">Its sea</span>
            <div className="print-card">
              <span className="frame frame-xs">
                <Image src={painting.image} alt={`${painting.title}, as a signed print`} width={240} height={160} />
              </span>
              <div className="print-card-copy">
                <span className="print-card-title">{painting.title}</span>
                <span className="t-small muted">Signed print, {PRINT.size}. Painted by hand in oil by our family painter.</span>
              </div>
            </div>
            <div className="print-card-buy">
              <AddPrintButton slug={emblem.slug} label={`Add the print · ${formatSek(store.print.price)}`} showPrice={false} />
              <Link href="/shop/paintings" className="painting-link">
                All paintings
              </Link>
            </div>
          </div>
        </section>
      )}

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
