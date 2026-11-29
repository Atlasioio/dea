import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Configurator } from "@/components/Configurator";
import { ConfiguratorFromUrl } from "@/components/ConfiguratorFromUrl";
import { GUARDIANS, LIFESTYLE, formatSek, fromPrice, getGuardian } from "@/lib/catalog";

export function generateStaticParams() {
  return GUARDIANS.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guardians/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuardian(slug);
  if (!g) return {};
  return { title: g.title, description: `${g.symbol} of ${g.country}, made to order in 18k gold. ${g.story}` };
}

export default async function GuardianPage({ params }: PageProps<"/guardians/[slug]">) {
  const { slug } = await params;
  const guardian = getGuardian(slug);
  if (!guardian) notFound();

  const others = GUARDIANS.filter((g) => g.slug !== guardian.slug);

  return (
    <>
      <div className="wrap breadcrumb">
        <Link href="/origins">Origins collection</Link>
        <span style={{ padding: "0 8px" }}>/</span>
        <span style={{ color: "var(--ink)" }}>{guardian.country}</span>
      </div>

      <div className="wrap">
        <Suspense fallback={<Configurator guardian={guardian} />}>
          <ConfiguratorFromUrl guardian={guardian} />
        </Suspense>
      </div>

      <section className="split" style={{ background: "var(--sand)" }}>
        <div className="plate" style={{ minHeight: 560, background: "#2b2118" }}>
          <Image src={LIFESTYLE.atelier} alt="A goldsmith finishing a faceted gold piece at the bench" fill sizes="(max-width: 960px) 100vw, 50vw" />
        </div>
        <div className="band-copy">
          <span className="eyebrow">The meaning</span>
          <h2 className="display h-lg">{guardian.storyTitle}</h2>
          <p className="prose">{guardian.story}</p>
          <p className="prose">
            Each guardian is folded into gold and finished facet by facet at the bench, so a symbol your grandparents
            knew can travel with you.
          </p>
        </div>
      </section>

      <section className="wrap section stack" style={{ gap: 40 }}>
        <div className="row-between">
          <h2 className="display h-md">The other guardians</h2>
          <Link href="/origins" className="link-underline">
            View the collection
          </Link>
        </div>
        <div className="guardian-row" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
          {others.map((g) => (
            <Link key={g.slug} href={`/guardians/${g.slug}`} className="guardian-card">
              <span className="plate ratio-45">
                <Image src={g.images.origami!} alt={`${g.symbol} ring`} fill sizes="(max-width: 1000px) 33vw, 20vw" />
              </span>
              <span className="serif" style={{ fontSize: 22, fontWeight: 400 }}>
                {g.title}
              </span>
              <span className="muted" style={{ fontSize: 12, marginTop: -4 }}>
                {g.country} · From {formatSek(fromPrice(g))}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
