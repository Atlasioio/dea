"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { startCheckout, type CheckoutState } from "@/app/actions/checkout";
import { useCart } from "@/lib/cart";
import { LIFESTYLE, formatSek, getEmblem, getMetal } from "@/lib/catalog";
import { PRINT, getPainting } from "@/lib/paintings";
import { PaymentBadges } from "./PaymentBadges";
import { CheckoutSoon } from "./CheckoutSoon";
import { usePrices } from "@/lib/store-context";

const LANGUAGES = ["English", "Svenska", "Shqip", "中文", "日本語", "Ελληνικά", "Italiano"];

const TICK = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="#F6F1EA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const TICK_DARK = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="#8A6A3F" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const initial: CheckoutState = { status: "idle" };

export function BagView() {
  const { items, gift, remove, setGift, subtotal, ready } = useCart();
  const [state, action, pending] = useActionState(startCheckout, initial);
  const { canCheckout } = usePrices();
  // the "opens soon" window: opened at once when no shop is connected, or if the server says so
  const [soon, setSoon] = useState(false);
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.status === "offline") setSoon(true);
  }

  // phones: a checkout bar stays at the bottom until the summary's own button is on screen
  const payRef = useRef<HTMLDivElement>(null);
  const [payVisible, setPayVisible] = useState(true);
  useEffect(() => {
    const el = payRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setPayVisible(e.isIntersecting || e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [ready, items.length]);

  if (!ready) {
    return <div className="bag" aria-busy="true" />;
  }

  if (items.length === 0) {
    return (
      <div className="stack" style={{ alignItems: "center", textAlign: "center", gap: 20, paddingBlock: "120px 160px" }}>
        <h1 className="display h-lg">Your bag is empty</h1>
        <p className="lede">Begin with the emblem of a place that’s yours.</p>
        <Link href="/shop" className="btn btn-primary">
          Find your emblem
        </Link>
      </div>
    );
  }

  const payload = items.map((i) =>
    i.kind === "print"
      ? { kind: "print", emblem: i.emblem }
      : { kind: "ring", emblem: i.emblem, form: i.form, metal: i.metal, size: i.size, engraving: i.engraving },
  );

  return (
    <div className="bag bag-v2">
      <section className="bag-main">
        <div className="bag-head">
          <h1 className="t-h1">Your bag</h1>
          <span className="muted t-small">
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        <ul className="bag-list">
          {items.map((item) => {
            const g = getEmblem(item.emblem);
            if (!g) return null;
            const p = getPainting(item.emblem);
            if (item.kind === "print") {
              if (!p) return null;
              return (
                <li key={item.id} className="bag-row">
                  <Link href={`/shop/paintings#${p.slug}`} className="bag-row-img bag-row-print bag-row-link" tabIndex={-1} aria-hidden="true">
                    <span className="frame frame-xs">
                      <Image src={p.image} alt="" width={240} height={160} />
                    </span>
                  </Link>
                  <div className="bag-row-info">
                    <span className="bag-row-kicker">Signed print · {p.country}</span>
                    <h2 className="bag-row-title">
                      <Link href={`/shop/paintings#${p.slug}`}>{p.title}</Link>
                    </h2>
                    <span className="bag-row-meta">{PRINT.size}, giclée on cotton rag</span>
                    <div className="bag-row-actions">
                      <button type="button" onClick={() => remove(item.id)}>Remove</button>
                    </div>
                  </div>
                  <span className="bag-row-price t-price">{formatSek(item.priceSek)}</span>
                </li>
              );
            }
            const file = (g.images.origami ?? "").match(/ring-([a-z]+)\.jpg$/)?.[1];
            return (
              <li key={item.id} className="bag-row">
                <Link href={`/emblems/${g.slug}`} className="bag-row-img atlas-stage bag-row-link" tabIndex={-1} aria-hidden="true">
                  {p && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="atlas-stage-sea" src={p.image} alt="" aria-hidden="true" />
                  )}
                  <span className="atlas-stage-veil" aria-hidden="true" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="atlas-stage-ring" src={file ? `/sea/emblem-${file}.png` : g.images.origami} alt="" />
                </Link>
                <div className="bag-row-info">
                  <span className="bag-row-kicker">Ring · {g.country}</span>
                  <h2 className="bag-row-title">
                    <Link href={`/emblems/${g.slug}`}>{g.title}</Link>
                  </h2>
                  <span className="bag-row-meta">
                    {getMetal(item.metal).name} · Size {item.size}
                  </span>
                  {item.engraving && <span className="bag-row-line">“{item.engraving}”</span>}
                  <div className="bag-row-actions">
                    <Link href={`/emblems/${g.slug}`}>Edit</Link>
                    <button type="button" onClick={() => remove(item.id)}>Remove</button>
                  </div>
                </div>
                <span className="bag-row-price t-price">{formatSek(item.priceSek)}</span>
              </li>
            );
          })}
          {items.some((x) => x.kind !== "print") && (
            <li className="bag-row bag-included-row">
              <Link href="/about#believe" className="bag-row-img bag-row-link" tabIndex={-1} aria-hidden="true">
                <Image src={LIFESTYLE.box} alt="" fill sizes="112px" style={{ objectFit: "cover" }} />
              </Link>
              <div className="bag-row-info">
                <span className="bag-row-kicker">Included with every ring</span>
                <h2 className="bag-row-title">
                  <Link href="/about#believe">The Dea box</Link>
                </h2>
                <span className="bag-row-meta">Oxblood leather, with a card telling its emblem’s story in its own language</span>
              </div>
              <span className="bag-row-price bag-free">Included</span>
            </li>
          )}
        </ul>

        <div className="bag-gift">
          <button type="button" className="toggle bag-gift-toggle" aria-pressed={gift.isGift} aria-expanded={gift.isGift} onClick={() => setGift({ ...gift, isGift: !gift.isGift })}>
            <span className="box">{gift.isGift && TICK}</span>
            <span style={{ flex: 1 }}>
              <span className="t-ui" style={{ display: "block" }}>This is a gift</span>
              <span className="muted t-small" style={{ display: "block", marginTop: 2 }}>
                No prices inside, a handwritten note
              </span>
            </span>
          </button>
          {gift.isGift && (
            <div className="bag-gift-more">
              <label className="bag-field">
                <span className="label">Story card language</span>
                <span className="bag-select">
                  <select value={gift.cardLanguage} onChange={(e) => setGift({ ...gift, cardLanguage: e.target.value })}>
                    {LANGUAGES.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
              <label className="bag-field">
                <span className="label">Gift message (optional)</span>
                <textarea
                  className="note"
                  rows={3}
                  maxLength={400}
                  value={gift.message}
                  placeholder="For where you began, and wherever you go next."
                  onChange={(e) => setGift({ ...gift, message: e.target.value })}
                />
              </label>
            </div>
          )}
        </div>
      </section>

      <aside className="summary bag-summary">
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatSek(subtotal)}</dd>
          </div>
          <div>
            <dt>Insured delivery</dt>
            <dd>Free</dd>
          </div>
        </dl>
        <div className="bag-total">
          <span className="t-ui">Total, incl. VAT</span>
          <span className="t-price t-price-lg">{formatSek(subtotal)}</span>
        </div>
        <form
          id="checkout"
          action={action}
          className="stack"
          style={{ gap: 12 }}
          onSubmit={(e) => {
            if (!canCheckout) {
              e.preventDefault();
              setSoon(true);
            }
          }}
        >
          <input type="hidden" name="items" value={JSON.stringify(payload)} />
          <input type="hidden" name="gift" value={JSON.stringify(gift)} />
          <div ref={payRef}>
            <button type="submit" className="btn-dea btn-block bag-pay" disabled={pending}>
              {pending ? (
                <>
                  <span className="bag-spin" aria-hidden="true" /> Opening secure checkout…
                </>
              ) : (
                "Checkout"
              )}
            </button>
          </div>
          {state.status === "error" && (
            <p className="notice notice-error" role="alert" style={{ margin: 0 }}>
              {state.message}
            </p>
          )}
        </form>
        <PaymentBadges />
        <p className="bag-included">
          {TICK_DARK} Free insured delivery and 30-day returns.
        </p>
      </aside>

      <div className="bag-bar" data-show={!payVisible || undefined} aria-hidden={payVisible}>
        <div className="bag-bar-in">
          <div className="bag-bar-total">
            <span className="t-small muted">Total</span>
            <span className="t-price">{formatSek(subtotal)}</span>
          </div>
          <button type="submit" form="checkout" className="btn-dea bag-bar-btn" disabled={pending} tabIndex={payVisible ? -1 : 0}>
            {pending ? <span className="bag-spin" aria-label="Opening checkout" /> : "Checkout"}
          </button>
        </div>
      </div>

      <CheckoutSoon open={soon} onClose={() => setSoon(false)} items={items} subtotal={subtotal} />
    </div>
  );
}
