"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { SITE } from "@/config/site";
import { SEAS, seaArt } from "@/lib/seas";
import { EMBLEMS, FORMS, formatSek, type FormKey } from "@/lib/catalog";
import { ShopHeader } from "./ShopHeader";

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
      country: e.country,
      sea: SEAS[e.slug]?.sea,
      painting: SEAS[e.slug] ? seaArt(SEAS[e.slug].file).painting : undefined,
      place: `${e.city} · ${e.coord}`,
      forms: forms.map((f) => f.name).join(", "),
      // the price of the form the card opens, so it matches the ring page
      price: formatSek(FORMS.find((f) => f.key === form)!.priceSek),
      ring: SEAS[e.slug] ? seaArt(SEAS[e.slug].file).ring : undefined,
    };
  });

  const pick = (f: Filter) => {
    setFilter(f);
  };

  const suggest = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent("A place for Dea")}`;

  const tabs = (
    <div className="atlas-tabs" role="group" aria-label="Filter by form">
      {(["all", ...FORMS.map((f) => f.key)] as Filter[]).map((f) => (
        <button key={f} type="button" className="atlas-tab" aria-pressed={filter === f} onClick={() => pick(f)}>
          {f === "all" ? "All forms" : FORMS.find((x) => x.key === f)!.name}
        </button>
      ))}
    </div>
  );

  return (
    <div className="atlas">
      <ShopHeader active="rings" right={tabs} />

      <section className="atlas-grid" aria-label="Rings">
        {items.map((it, i) => (
          <Link key={`${it.slug}-${filter}`} href={it.href} className="atlas-card">
            <span className="atlas-photo atlas-stage">
              {/* its own sea, blurred into a soft field of colour; it clears a little on hover */}
              {it.painting && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="atlas-stage-sea" src={it.painting} alt="" aria-hidden="true" loading={i < 3 ? "eager" : "lazy"} />
              )}
              <span className="atlas-stage-veil" aria-hidden="true" />
              {it.ring ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="atlas-stage-ring" src={it.ring} alt={`${it.title}, an 18k gold ring`} />
              ) : (
                <Image src={it.image} alt={`${it.title}, an 18k gold ring`} fill sizes="(max-width: 700px) 50vw, 32vw" priority={i < 3} />
              )}
              <span className="atlas-stage-shadow" aria-hidden="true" />
            </span>
            <span className="t-h3 atlas-title">{it.title}</span>
            <span className="t-price atlas-price">{it.price}</span>
            <span className="t-small atlas-meta">
              {it.country} · {it.sea}
            </span>
            <span className="atlas-choose">
              Choose size <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </section>

      <section className="atlas-help">
        <div>
          <h2 className="t-h2">Not sure which emblem is yours?</h2>
          <p className="t-small" style={{ margin: "8px 0 0" }}>
            A Dea advisor can help, by video or in person. Or <a href={suggest} className="painting-link">suggest a place</a> for
            the next emblem.
          </p>
        </div>
        <a href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent("A private appointment")}`} className="btn-dea btn-dea-outline">
          Book a private appointment
        </a>
      </section>
    </div>
  );
}
