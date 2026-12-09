"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AddedToast } from "./AddedToast";
import { flyToBag } from "@/lib/fly";
import { usePrices } from "@/lib/store-context";
import { useCart } from "@/lib/cart";
import {
  ENGRAVING_MAX,
  EMBLEMS,
  METALS,
  SIZES,
  formatSek,
  type FormKey,
  type Emblem,
  type MetalKey,
} from "@/lib/catalog";

type View = "piece" | "hand" | "studio";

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
  // counts presses without a size, so the button nudges again each time
  const [nudge, setNudge] = useState(0);
  const [toast, setToast] = useState(0);
  const closeToast = useCallback(() => setToast(0), []);

  const metalInfo = METALS.find((m) => m.key === metal)!;
  const pieceImage = emblem.images[form] ?? emblem.images.origami!;

  const price = prices.ring(emblem.slug, metal);
  const designed = METALS.find((m) => m.key === emblem.metal)!;
  const file = pieceImage.match(/ring-([a-z]+)\.jpg$/)?.[1];
  // three pictures that belong together: the ring floating over its sea (as on the home page),
  // on the hand, and the clean studio photo
  const views: { key: View; label: string; src: string; alt: string }[] = [
    { key: "piece", label: "the ring", src: file ? `/sea/emblem-${file}.png` : pieceImage, alt: `${emblem.title}, in ${designed.name}` },
    ...(file ? [{ key: "hand" as View, label: "on the hand", src: `/images/hand-${file}.jpg`, alt: `${emblem.title} worn on the ring finger` }] : []),
    ...(file ? [{ key: "studio" as View, label: "in the studio", src: pieceImage, alt: `${emblem.title}, photographed in the studio` }] : []),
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
    const after = document.querySelector(".pdp-story, .pdp-after");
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
      setNudge((n) => n + 1);
      sizeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    add({ emblem: emblem.slug, form, metal, size, engraving: engraving.trim(), priceSek: price });
    // the ring lifts from its picture (or from the button, if the picture is out of view),
    // drifts into the bag, and then the confirmation arrives
    const pic = document.querySelector(".pdp-gallery .pdp-main");
    const r = pic?.getBoundingClientRect();
    const from = r && r.bottom > 60 && r.top < window.innerHeight - 60 ? r : e.currentTarget.getBoundingClientRect();
    setToast(0);
    flyToBag(file ? `/sea/emblem-${file}.png` : pieceImage, from, () => setToast((n) => n + 1));
  }

  return (
    <div className="pdp">
      <section className="pdp-gallery" aria-label="Images">
        {view === "piece" && file ? (
          <div className="pdp-float pdp-main">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.src} alt={current.alt} />
          </div>
        ) : (
          <div className="pdp-photo pdp-main">
            <Image key={current.src} src={current.src} alt={current.alt} fill priority sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "cover" }} />
          </div>
        )}
        {views.length > 1 && (
          <div className="pdp-thumbs2">
            {views.map((v) => (
              <button key={v.key} className={v.key === "piece" && file ? "thumb2 thumb2-cut" : "thumb2"} aria-pressed={view === v.key} aria-label={`Show ${v.label}`} onClick={() => setView(v.key)}>
                <Image src={v.src} alt="" fill sizes="64px" style={{ objectFit: v.key === "piece" && file ? "contain" : "cover" }} />
              </button>
            ))}
          </div>
        )}
      </section>

      <aside className="pdp-panel pdp2">
        <Link href="/shop" className="pdp-back">
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 8H3M7 4 3 8l4 4" /></svg>
          All rings
        </Link>
        <div className="pdp2-head">
          <h1 className="pdp2-title">{emblem.title}</h1>
          <span className="pdp2-price">{formatSek(price)}</span>
          {/* opens with the same line the home page shows for this place (phones don't see it there) */}
          <p className="pdp2-desc">
            <em className="pdp2-line">{emblem.caption}</em> {emblem.desc}
          </p>
        </div>

        <hr className="rule" />

        <div className="pdp2-opt">
          <div className="pdp2-label">Country <span>{emblem.country}</span></div>
          <div className="pdp2-places">
            {EMBLEMS.map((g) => (
              <Link key={g.slug} href={`/emblems/${g.slug}`} className="pdp2-place" aria-current={g.slug === emblem.slug ? "page" : undefined} aria-label={g.country} title={g.country}>
                <Image src={g.images.origami!} alt="" fill sizes="48px" style={{ objectFit: "cover" }} />
              </Link>
            ))}
          </div>
        </div>

        <div className="pdp2-opt">
          <div className="pdp2-label">Metal <span>{metalInfo.name.replace(/^18k (\w)/, (_, c: string) => c.toUpperCase())}</span></div>
          <div className="pdp2-metals">
            {METALS.map((m) => (
              <button key={m.key} className="pdp2-metal" aria-pressed={metal === m.key} aria-label={m.name} title={m.name} onClick={() => setMetal(m.key)}>
                <span style={{ background: `linear-gradient(135deg, ${m.swatch[0]}, ${m.swatch[1]})` }} />
              </button>
            ))}
          </div>
          {metal !== emblem.metal && <span className="pdp2-note">Pictures show {designed.name}. Yours is made in {metalInfo.name}.</span>}
        </div>

        <div className="pdp2-opt" ref={sizeRef} data-error={sizeError || undefined}>
          <div className="pdp2-label" id="size-label">
            Size
            {sizeError && <span className="pdp2-err" role="alert">Choose one to continue</span>}
            <a className="pdp2-aside" href="mailto:hello@dea.example?subject=A%20free%20ring%20sizer">Free ring sizer</a>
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
        </div>

        <div className="pdp2-opt">
          <label htmlFor="engraving" className="pdp2-label">
            Engraving <span>Free, inside the band</span>
          </label>
          <div className="field pdp2-field">
            <input
              id="engraving"
              value={engraving}
              maxLength={ENGRAVING_MAX}
              placeholder="A word, a name, a date"
              onChange={(e) => setEngraving(e.target.value)}
            />
            <span className="pdp2-count">
              {engraving.length} / {ENGRAVING_MAX}
            </span>
          </div>
        </div>

        <div className="pdp2-buy" ref={buyRef}>
          <button className="btn-dea btn-block pdp2-add" data-nudge={sizeError || undefined} onClick={addToBag}>
            <span key={nudge}>{sizeError ? "Choose your size first" : "Add to bag"}</span>
          </button>
          <p className="pdp2-fine">
            <span>Ready to ship</span>
            <span>30-day returns</span>
            <a href="mailto:hello@dea.example?subject=A%20private%20appointment">Book an appointment</a>
          </p>
        </div>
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
