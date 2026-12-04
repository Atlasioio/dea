"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AddedToast } from "./AddedToast";
import { useCart } from "@/lib/cart";
import {
  ENGRAVING_MAX,
  FORMS,
  EMBLEMS,
  LIFESTYLE,
  METALS,
  SIZES,
  formatSek,
  type FormKey,
  type Emblem,
  type MetalKey,
} from "@/lib/catalog";

type View = "piece" | "hand" | "engraving" | "box";

const CHECK = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="#8A6A3F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Configurator({ emblem, initialForm }: { emblem: Emblem; initialForm?: string }) {
  const { add } = useCart();

  const startForm = FORMS.find((f) => f.key === initialForm && emblem.images[f.key])?.key ?? "origami";
  const [form, setForm] = useState<FormKey>(startForm);
  const [metal, setMetal] = useState<MetalKey>("yellow");
  const [size, setSize] = useState<string | null>(null);
  const [engraving, setEngraving] = useState("");
  const [view, setView] = useState<View>("piece");
  const [sizeError, setSizeError] = useState(false);
  const [toast, setToast] = useState(0);
  const closeToast = useCallback(() => setToast(0), []);

  const formInfo = FORMS.find((f) => f.key === form)!;
  const metalInfo = METALS.find((m) => m.key === metal)!;
  const pieceImage = emblem.images[form] ?? emblem.images.origami!;

  const views: { key: View; label: string; src: string; alt: string; caption: string }[] = [
    { key: "piece", label: "the piece", src: pieceImage, alt: `${emblem.title}, ${formInfo.name.toLowerCase()} form`, caption: "Shown in 18k yellow gold" },
    { key: "hand", label: "on the hand", src: LIFESTYLE.hand, alt: "A Dea ring worn on a hand", caption: "Worn on the ring finger" },
    { key: "engraving", label: "the engraving", src: LIFESTYLE.engraving, alt: "Hand engraving inside the band", caption: "The hidden line, inside the band" },
    { key: "box", label: "the box", src: LIFESTYLE.box, alt: "A ring in the Dea box", caption: "Delivered in the Dea box" },
  ];
  const current = views.find((v) => v.key === view)!;

  // The sticky bar: shown while the panel's own "Add to bag" is out of view, until the
  // story below the configurator (its sea, the meaning) comes into view.
  const buyRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const [buyVisible, setBuyVisible] = useState(true);
  const [pastPdp, setPastPdp] = useState(false);
  useEffect(() => {
    const buy = buyRef.current;
    const after = document.querySelector(".pdp-sea, .pdp-after");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === buy) setBuyVisible(e.isIntersecting);
        else setPastPdp(e.isIntersecting || e.boundingClientRect.top < 0);
      }
    });
    if (buy) io.observe(buy);
    if (after) io.observe(after);
    return () => io.disconnect();
  }, []);
  const showBar = !buyVisible && !pastPdp;

  function addToBag() {
    if (!size) {
      setSizeError(true);
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add({ emblem: emblem.slug, form, metal, size, engraving: engraving.trim(), priceSek: formInfo.priceSek });
    setToast((n) => n + 1);
  }

  return (
    <div className="pdp">
      <section className="pdp-gallery" aria-label="Images">
        <div className="plate ratio-1">
          <Image key={current.src} src={current.src} alt={current.alt} fill priority sizes="(max-width: 1000px) 100vw, 60vw" />
          <span className="label muted" style={{ position: "absolute", left: 24, bottom: 20, fontWeight: 400 }}>
            {current.caption}
          </span>
        </div>
        <div className="pdp-thumbs">
          {views.map((v) => (
            <button key={v.key} className="thumb" aria-pressed={view === v.key} aria-label={`Show ${v.label}`} onClick={() => setView(v.key)}>
              <Image src={v.src} alt="" fill sizes="15vw" style={{ objectFit: "cover" }} />
            </button>
          ))}
        </div>
      </section>

      <aside className="pdp-panel">
        <div className="stack" style={{ gap: 10 }}>
          <span className="eyebrow">The first collection · {emblem.country}</span>
          <h1 className="display" style={{ fontSize: 50, lineHeight: 1.02 }}>
            {emblem.title}
          </h1>
          <p className="serif italic muted" style={{ fontSize: 20, margin: 0 }}>
            {formInfo.name} ring, hand-finished in {metalInfo.name}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 6 }}>
            <span style={{ fontSize: 18, fontWeight: 400 }}>{formatSek(formInfo.priceSek)}</span>
            <span className="muted" style={{ fontSize: 12 }}>
              Made to order · incl. VAT
            </span>
          </div>
        </div>

        <hr className="rule" />

        <div className="stack" style={{ gap: 14 }}>
          <div className="opt-head">
            <span className="label">Country</span>
            <span className="val">
              {emblem.country} — {emblem.symbolShort}
            </span>
          </div>
          <div className="swatch-grid" style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}>
            {EMBLEMS.map((g) => (
              <Link key={g.slug} href={`/emblems/${g.slug}`} className="choice" aria-current={g.slug === emblem.slug ? "page" : undefined} style={{ alignItems: "center" }}>
                <span className="img" style={{ boxShadow: g.slug === emblem.slug ? "0 0 0 1px var(--ink)" : undefined }}>
                  <Image src={g.images.origami!} alt="" fill sizes="64px" style={{ objectFit: "cover" }} />
                </span>
                <span style={{ fontSize: 11, color: g.slug === emblem.slug ? "var(--ink)" : "var(--muted)", fontWeight: 400 }}>{g.country}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 14 }}>
          <div className="opt-head">
            <span className="label">Form</span>
            <span className="val">{formInfo.name}</span>
          </div>
          <div className="swatch-grid" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
            {FORMS.map((f) => {
              const img = emblem.images[f.key];
              return (
                <button
                  key={f.key}
                  className="choice"
                  aria-pressed={form === f.key}
                  disabled={!img}
                  onClick={() => {
                    setForm(f.key);
                    setView("piece");
                  }}
                >
                  <span className="img">
                    <Image src={img ?? emblem.images.origami!} alt="" fill sizes="140px" style={{ objectFit: "cover" }} />
                  </span>
                  <span className="serif" style={{ fontSize: 18, fontWeight: 400 }}>
                    {f.name}
                  </span>
                  <span className="muted" style={{ fontSize: 12 }}>
                    {img ? `${f.note} · ${formatSek(f.priceSek)}` : "Coming soon"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="stack" style={{ gap: 14 }}>
          <div className="opt-head">
            <span className="label">Metal</span>
            <span className="val">{metalInfo.name}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {METALS.map((m) => (
              <button key={m.key} className="pill" aria-pressed={metal === m.key} onClick={() => setMetal(m.key)}>
                <span className="dot" style={{ background: `linear-gradient(135deg, ${m.swatch[0]}, ${m.swatch[1]})` }} />
                {m.name.replace("18k ", "")}
              </button>
            ))}
          </div>
          {metal !== "yellow" && (
            <span className="muted" style={{ fontSize: 12 }}>
              Photos show yellow gold. Your piece is made in {metalInfo.name}.
            </span>
          )}
        </div>

        <div className="stack" style={{ gap: 10 }} ref={sizeRef}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="label" id="size-label">
              Size (EU)
            </span>
            <span className="muted" style={{ fontSize: 12 }}>
              Free ring sizer on request
            </span>
          </div>
          <div className="size-grid" role="group" aria-labelledby="size-label">
            {SIZES.map((s) => (
              <button
                key={s}
                className="size"
                aria-pressed={size === s}
                onClick={() => {
                  setSize(s);
                  setSizeError(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          {sizeError && (
            <p className="notice notice-error" role="alert" style={{ margin: 0 }}>
              Choose your size to continue.
            </p>
          )}
        </div>

        <div className="stack" style={{ gap: 10 }}>
          <label htmlFor="engraving" className="opt-head">
            <span className="label">The hidden line</span>
            <span className="val">engraved inside, complimentary</span>
          </label>
          <div className="field">
            <input
              id="engraving"
              value={engraving}
              maxLength={ENGRAVING_MAX}
              placeholder="A word, a name, a date"
              onChange={(e) => setEngraving(e.target.value)}
            />
            <span className="muted" style={{ fontSize: 11 }}>
              {engraving.length} / {ENGRAVING_MAX}
            </span>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>
            Only the wearer will ever see it.
          </span>
        </div>

        <div className="stack" style={{ gap: 10 }} ref={buyRef}>
          <button className="btn-dea btn-block" onClick={addToBag}>
            Add to bag
          </button>
          <a href="mailto:hello@dea.example" className="btn btn-block">
            Book a private appointment
          </a>
        </div>

        <ul className="checks">
          <li>{CHECK}Complimentary engraving</li>
          <li>{CHECK}Delivered in the signature Dea box</li>
          <li>{CHECK}Lifetime care and cleaning · 30-day returns</li>
        </ul>
        <div className="buybar" data-show={showBar || undefined} aria-hidden={!showBar}>
          <div className="buybar-in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={pieceImage} alt="" className="buybar-img" />
            <div className="buybar-text">
              <span className="buybar-name">{emblem.title}</span>
              <span className="buybar-meta">
                {formInfo.name}, {metalInfo.name}
                {size ? `, size ${size}` : ""}
              </span>
            </div>
            <span className="buybar-price">{formatSek(formInfo.priceSek)}</span>
            <button className="btn-dea buybar-btn" onClick={addToBag} tabIndex={showBar ? 0 : -1}>
              {size ? "Add to bag" : "Choose size"}
            </button>
          </div>
        </div>
      </aside>
      {toast > 0 && (
        <AddedToast
          key={toast}
          emblem={emblem}
          ringName={`${emblem.title}, ${formInfo.name.toLowerCase()} in ${metalInfo.name}, size ${size}`}
          onClose={closeToast}
        />
      )}
    </div>
  );
}
