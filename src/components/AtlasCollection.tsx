"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { SITE } from "@/config/site";
import { EMBLEMS, FORMS, formatSek, fromPrice, type FormKey } from "@/lib/catalog";

type Filter = "all" | FormKey;

const nameOf = (symbolShort: string, country: string) => {
  const animal = symbolShort.replace(/^the\s+/i, "");
  return `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${country}`;
};

const Arrow = ({ dir }: { dir: "prev" | "next" }) => (
  <svg width="16" height="10" viewBox="0 0 16 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    {dir === "next" ? <path d="M0 5h14M10 1l4 4-4 4" /> : <path d="M16 5H2M6 1L2 5l4 4" />}
  </svg>
);

// The Origins page: every emblem pinned to its place along one line, with a
// form filter and a closing card that invites the next place.
export function AtlasCollection() {
  const [filter, setFilter] = useState<Filter>("all");
  const track = useRef<HTMLDivElement>(null);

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
      meta: `${forms.map((f) => f.name).join(" · ")} · ${
        filter === "all" ? `From ${formatSek(fromPrice(e))}` : formatSek(FORMS.find((f) => f.key === filter)!.priceSek)
      }`,
    };
  });

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".atlas-card");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 32), behavior: "smooth" });
  };

  const pick = (f: Filter) => {
    setFilter(f);
    track.current?.scrollTo({ left: 0 });
  };

  const suggest = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent("A place for Dea")}`;

  return (
    <div className="atlas">
      <section className="atlas-intro">
        <div>
          <span className="atlas-label atlas-gold">The Origins collection</span>
          <h1 className="atlas-display">
            Every place
            <br />
            has an <em>emblem.</em>
          </h1>
        </div>
        <div>
          <p className="atlas-body">
            Each emblem comes in up to three forms, all in 18k gold, with a hidden line engraved inside.
          </p>
          <div className="atlas-controls">
            <div className="atlas-tabs" role="group" aria-label="Filter by form">
              {(["all", ...FORMS.map((f) => f.key)] as Filter[]).map((f) => (
                <button key={f} type="button" className="atlas-tab atlas-label" aria-pressed={filter === f} onClick={() => pick(f)}>
                  {f === "all" ? "All" : FORMS.find((x) => x.key === f)!.name}
                </button>
              ))}
            </div>
            <div className="atlas-arrows">
              <button type="button" className="atlas-arrow" aria-label="Previous emblems" onClick={() => scroll(-1)}>
                <Arrow dir="prev" />
              </button>
              <button type="button" className="atlas-arrow" aria-label="More emblems" onClick={() => scroll(1)}>
                <Arrow dir="next" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="atlas-strip" aria-label="Emblems by place">
        <div className="atlas-line" aria-hidden="true" />
        <div className="atlas-track" ref={track}>
          {items.map((it, i) => (
            <Link key={`${it.slug}-${filter}`} href={it.href} className="atlas-card">
              <span className="atlas-small atlas-place">{it.place}</span>
              <span className="atlas-pin" aria-hidden="true" />
              <span className="atlas-photo">
                <Image src={it.image} alt={`${it.title}, an 18k gold ring`} fill sizes="(max-width: 900px) 280px, 320px" priority={i < 4} />
              </span>
              <span className="atlas-native">{it.native}</span>
              <span className="atlas-title">{it.title}</span>
              <span className="atlas-small">{it.meta}</span>
            </Link>
          ))}
          <div className="atlas-card">
            <span className="atlas-small atlas-place">Next</span>
            <span className="atlas-pin atlas-pin-open" aria-hidden="true" />
            <div className="atlas-more">
              <span className="atlas-title">More places are being folded.</span>
              <span className="atlas-small">Tell us the emblem you would wear, and we may make it next.</span>
              <a href={suggest} className="atlas-link atlas-label">
                Suggest a place <Arrow dir="next" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
