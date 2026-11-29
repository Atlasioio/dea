"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FORMS, GUARDIANS, formatSek, fromPrice, type FormKey } from "@/lib/catalog";

type Tab = "all" | FormKey;

const TABS: { key: Tab; name: string }[] = [
  { key: "all", name: "All guardians" },
  ...FORMS.map((f) => ({ key: f.key as Tab, name: f.name })),
];

export function CollectionGrid() {
  const [tab, setTab] = useState<Tab>("all");

  const items =
    tab === "all"
      ? GUARDIANS.map((g) => ({
          key: g.slug,
          href: `/guardians/${g.slug}`,
          image: g.images.origami!,
          native: g.native,
          name: g.symbol,
          meta: `${g.country} · From ${formatSek(fromPrice(g))}`,
        }))
      : GUARDIANS.filter((g) => g.images[tab]).map((g) => {
          const form = FORMS.find((f) => f.key === tab)!;
          return {
            key: `${g.slug}-${tab}`,
            href: `/guardians/${g.slug}?form=${tab}`,
            image: g.images[tab]!,
            native: g.native,
            name: g.symbol,
            meta: `${form.name} · ${formatSek(form.priceSek)}`,
          };
        });

  return (
    <div className="stack" style={{ gap: 48 }}>
      <div className="tabs" role="tablist" aria-label="Filter by form">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={tab === t.key}
            className="tab"
            onClick={() => setTab(t.key)}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className="collection-grid" role="tabpanel">
        {items.map((p) => (
          <Link key={p.key} href={p.href} className="product-card">
            <span className="plate ratio-45">
              <Image src={p.image} alt={`${p.name} ring`} fill sizes="(max-width: 900px) 50vw, 400px" />
            </span>
            <span className="stack" style={{ gap: 6 }}>
              <span className="serif italic" style={{ fontSize: 18, color: "var(--gold)" }}>
                {p.native}
              </span>
              <span className="name">{p.name}</span>
              <span className="muted" style={{ fontSize: 13 }}>
                {p.meta}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
