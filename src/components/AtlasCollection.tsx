"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SITE } from "@/config/site";
import { EMBLEMS, FORMS, formatSek, fromPrice, type FormKey } from "@/lib/catalog";

type Filter = "all" | FormKey;

const nameOf = (symbolShort: string, country: string) => {
  const animal = symbolShort.replace(/^the\s+/i, "");
  return `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${country}`;
};

// The rings in the shop: a grid of emblems with their place, price and a way to buy,
// a form filter, and a closing card that invites the next place.
export function AtlasCollection() {
  const [filter, setFilter] = useState<Filter>("all");

  const items = EMBLEMS.filter((e) => filter === "all" || e.images[filter]).map((e) => {
    const forms = FORMS.filter((f) => e.images[f.key]);
    const form = filter === "all" ? "origami" : filter;
    return {
      slug: e.slug,
      href: filter === "all" ? `/emblems/${e.slug}` : `/emblems/${e.slug}?form=${filter}`,
      image: e.images[form]!,
      title: nameOf(e.symbolShort, e.country),
      native: e.native,
      place: `${e.city} · ${e.coord}`,
      forms: forms.length > 1 ? `${forms.length} forms · ${forms.map((f) => f.name).join(", ")}` : forms[0].name,
      price: filter === "all" ? `From ${formatSek(fromPrice(e))}` : formatSek(FORMS.find((f) => f.key === filter)!.priceSek),
    };
  });

  const pick = (f: Filter) => {
    setFilter(f);
  };

  const suggest = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent("A place for Dea")}`;

  return (
    <div className="atlas">
      <section className="atlas-intro">
        <p className="atlas-body">
          Each emblem comes in up to three forms, all in 18k gold, with a hidden line engraved inside.
        </p>
        <div className="atlas-controls">
          <div className="atlas-tabs" role="group" aria-label="Filter by form">
            {(["all", ...FORMS.map((f) => f.key)] as Filter[]).map((f) => (
              <button key={f} type="button" className="atlas-tab" aria-pressed={filter === f} onClick={() => pick(f)}>
                {f === "all" ? "All forms" : FORMS.find((x) => x.key === f)!.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="atlas-grid" aria-label="Rings">
        {items.map((it, i) => (
          <article key={`${it.slug}-${filter}`} className="atlas-card">
            <Link href={it.href} className="atlas-card-link">
              <span className="atlas-small atlas-place">{it.place}</span>
              <span className="atlas-photo">
                <Image src={it.image} alt={`${it.title}, an 18k gold ring`} fill sizes="(max-width: 700px) 50vw, (max-width: 1100px) 45vw, 30vw" priority={i < 3} />
              </span>
              <span className="atlas-native">{it.native}</span>
              <span className="atlas-title">{it.title}</span>
            </Link>
            <div className="atlas-buy">
              <div>
                <span className="atlas-price">{it.price}</span>
                <span className="atlas-small">{it.forms}</span>
              </div>
              <Link href={it.href} className="btn-dea atlas-btn" aria-label={`Choose size and buy: ${it.title}`}>
                Choose size
              </Link>
            </div>
            <span className="atlas-small atlas-ship">Made to order in 18k gold · Free engraving · 30-day returns</span>
          </article>
        ))}
        <aside className="atlas-next">
          <div>
            <span className="atlas-title">More places are being folded.</span>
            <span className="atlas-small">Tell us the emblem you would wear, and we may make it next.</span>
          </div>
          <a href={suggest} className="painting-link">
            Suggest a place
          </a>
        </aside>
      </section>
    </div>
  );
}
