"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AddedToast } from "./AddedToast";
import { flyToBag } from "@/lib/fly";
import { getPainting } from "@/lib/paintings";
import { usePrices } from "@/lib/store-context";
import { useCart } from "@/lib/cart";
import {
  ENGRAVING_MAX,
  EMBLEMS,
  LIFESTYLE,
  METALS,
  SIZES,
  formatSek,
  type FormKey,
  type Emblem,
  type MetalKey,
} from "@/lib/catalog";

type View = "piece" | "hand" | "sea" | "engraving";

const CHECK = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="#8A6A3F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Configurator({ emblem, initialForm }: { emblem: Emblem; initialForm?: string }) {
  const { add } = useCart();

  // every place has one signature ring for now; the old ?form= links still land here
  void initialForm;
  const form: FormKey = "origami";
  const prices = usePrices();
  const [metal, setMetal] = useState<MetalKey>(emblem.metal);
  const [size, setSize] = useState<string | null>(null);
  const [engraving, setEngraving] = useState("");
  const [view, setView] = useState<View>("piece");
  const [sizeError, setSizeError] = useState(false);
  const [toast, setToast] = useState(0);
  const closeToast = useCallback(() => setToast(0), []);

  const metalInfo = METALS.find((m) => m.key === metal)!;
  const pieceImage = emblem.images[form] ?? emblem.images.origami!;

  const painting = getPainting(emblem.slug);
  const price = prices.ring(emblem.slug, metal);
  const designed = METALS.find((m) => m.key === emblem.metal)!;
  const file = pieceImage.match(/ring-([a-z]+)\.jpg$/)?.[1];
  const views: { key: View; label: string; src: string; alt: string; caption: string }[] = [
    { key: "piece", label: "the ring", src: pieceImage, alt: `${emblem.title}, in ${designed.name}`, caption: `Shown in ${designed.name}` },
    ...(file ? [{ key: "hand" as View, label: "on the hand", src: `/images/hand-${file}.jpg`, alt: `${emblem.title} worn on the ring finger`, caption: "On the hand" }] : []),
    ...(file ? [{ key: "sea" as View, label: "beside its sea", src: `/images/sea-${file}.jpg`, alt: `${emblem.title} before its painted sea`, caption: "Beside its sea" }] : []),
    { key: "engraving", label: "the engraving", src: LIFESTYLE.engraving, alt: "Hand engraving inside the band", caption: "The hidden line, inside the band" },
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

  function addToBag(e: React.MouseEvent<HTMLElement>) {
    if (!size) {
      setSizeError(true);
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add({ emblem: emblem.slug, form, metal, size, engraving: engraving.trim(), priceSek: price });
    // the ring lifts from its picture (or from the button, if the picture is out of view),
    // drifts into the bag, and then the confirmation arrives
    const pic = document.querySelector(".pdp-gallery .plate");
    const r = pic?.getBoundingClientRect();
    const from = r && r.bottom > 60 && r.top < window.innerHeight - 60 ? r : e.currentTarget.getBoundingClientRect();
    setToast(0);
    flyToBag(file ? `/sea/emblem-${file}.png` : pieceImage, from, () => setToast((n) => n + 1));
  }

  return (
    <div className="pdp">
      <section className="pdp-gallery" aria-label="Images">
        {view === "piece" && painting && file ? (
          <div className="plate ratio-1 atlas-stage pdp-stage">
            {/* the ring on a soft field of its own sea, as in the shop */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="atlas-stage-sea" src={painting.image} alt="" aria-hidden="true" />
            <span className="atlas-stage-veil" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="atlas-stage-ring" src={`/sea/emblem-${file}.png`} alt={current.alt} />
            <span className="atlas-stage-shadow" aria-hidden="true" />
          </div>
        ) : (
          <div className="plate ratio-1">
            <Image key={current.src} src={current.src} alt={current.alt} fill priority sizes="(max-width: 1000px) 100vw, 60vw" />
          </div>
        )}
        <div className="pdp-thumbs">
          {views.length > 1 && views.map((v) => (
            <button key={v.key} className={v.key === "piece" ? "thumb atlas-stage" : "thumb"} aria-pressed={view === v.key} aria-label={`Show ${v.label}`} onClick={() => setView(v.key)}>
              {v.key === "piece" && painting && file ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="atlas-stage-sea" src={painting.image} alt="" />
                  <span className="atlas-stage-veil" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="atlas-stage-ring" src={`/sea/emblem-${file}.png`} alt="" />
                </>
              ) : (
                <Image src={v.src} alt="" fill sizes="15vw" style={{ objectFit: "cover" }} />
              )}
            </button>
          ))}
        </div>
      </section>

      <aside className="pdp-panel">
        <div className="stack" style={{ gap: 10 }}>
          <span className="eyebrow">The first collection · {emblem.country}</span>
          <h1 className="t-h1">
            {emblem.title}
          </h1>
          <p className="italic muted t-h4" style={{ margin: 0 }}>
            Hand-finished in {metalInfo.name}
          </p>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 6 }}>
            <span className="t-price t-price-lg">{formatSek(price)}</span>
            <span className="muted t-small">
              Ready to ship · incl. VAT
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
                <span className="t-small" style={{ color: g.slug === emblem.slug ? "var(--ink)" : "var(--muted)" }}>{g.country}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="stack" style={{ gap: 8 }}>
          <span className="label">The ring</span>
          <ul className="ring-spec">
            <li>{emblem.band}</li>
            {emblem.stone && <li>{emblem.stone}</li>}
            <li>{emblem.symbol} rises out of the band, small and calm</li>
          </ul>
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
                {m.name.replace(/^18k (\w)/, (_, c: string) => c.toUpperCase())}
              </button>
            ))}
          </div>
          {metal !== emblem.metal && (
            <span className="muted t-small">
              Photos show {designed.name}. Yours is made in {metalInfo.name}.
            </span>
          )}
        </div>

        <div className="stack" style={{ gap: 10 }} ref={sizeRef}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span className="label" id="size-label">
              Size (EU)
            </span>
            <span className="muted t-small">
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
            <span className="muted t-small">
              {engraving.length} / {ENGRAVING_MAX}
            </span>
          </div>
          <span className="muted t-small">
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
            <img src={file ? `/sea/emblem-${file}.png` : pieceImage} alt="" className="buybar-img" />
            {/* one quiet typeface: the name, then its price and gold beneath */}
            <div className="buybar-text">
              {/* phones get the short forms so nothing is cut off: "The Moose", "White gold" */}
              <span className="buybar-name">
                <span className="bb-full">{emblem.title}</span>
                <span className="bb-short">{emblem.title.replace(/ of .*$/, "")}</span>
              </span>
              <span className="buybar-meta">
                {formatSek(price)} ·{" "}
                <span className="bb-full">{metalInfo.name}</span>
                <span className="bb-short">{metalInfo.name.replace(/^18k (\w)/, (_, c: string) => c.toUpperCase())}</span>
                {size ? <span className="buybar-size"> · size {size}</span> : null}
              </span>
            </div>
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
          ringName={`${emblem.title}, in ${metalInfo.name}, size ${size}`}
          image={file ? `/sea/emblem-${file}.png` : pieceImage}
          details={`${metalInfo.name} · Size ${size}`}
          engraving={engraving.trim()}
          onClose={closeToast}
        />
      )}
    </div>
  );
}
