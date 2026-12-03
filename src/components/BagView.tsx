"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState } from "react";
import { startCheckout, type CheckoutState } from "@/app/actions/checkout";
import { useCart } from "@/lib/cart";
import { formatSek, getForm, getEmblem, getMetal } from "@/lib/catalog";
import { PRINT, getPainting } from "@/lib/paintings";

const LANGUAGES = ["English", "Svenska", "Shqip", "中文", "日本語", "Ελληνικά", "Italiano"];

const TICK = (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 6 9 17l-5-5" stroke="#F6F1EA" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const initial: CheckoutState = { error: null };

export function BagView() {
  const { items, gift, remove, setGift, subtotal, ready } = useCart();
  const [state, action, pending] = useActionState(startCheckout, initial);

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
    <div className="bag">
      <section className="bag-main">
        <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
          <h1 className="display" style={{ fontSize: 60, lineHeight: 1 }}>
            Your bag
          </h1>
          <span className="muted" style={{ fontSize: 14 }}>
            {items.length} {items.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        <div>
          {items.map((item) => {
            const g = getEmblem(item.emblem);
            if (!g) return null;
            if (item.kind === "print") {
              const p = getPainting(item.emblem);
              if (!p) return null;
              return (
                <article key={item.id} className="bag-item">
                  <div className="bag-thumb">
                    <span className="frame frame-sm">
                      <Image src={p.image} alt={`${p.title}, a painting of ${p.country}’s sea`} width={300} height={200} />
                    </span>
                  </div>
                  <div className="stack" style={{ flex: "1 1 280px", gap: 18 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
                      <div>
                        <span className="eyebrow">Painting · {p.country}</span>
                        <h2 className="serif" style={{ margin: "8px 0 0", fontWeight: 400, fontSize: 32, lineHeight: 1.1 }}>
                          {p.title}
                        </h2>
                      </div>
                      <span style={{ fontSize: 16, fontWeight: 400, whiteSpace: "nowrap" }}>{formatSek(item.priceSek)}</span>
                    </div>
                    <dl className="spec">
                      <dt>Edition</dt>
                      <dd>Fine-art print</dd>
                      <dt>Size</dt>
                      <dd>{PRINT.size}</dd>
                      <dt>Paper</dt>
                      <dd>{PRINT.note}</dd>
                    </dl>
                    <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
                      <button onClick={() => remove(item.id)} style={{ border: 0, background: "none", padding: 0, textDecoration: "underline", textUnderlineOffset: 4 }}>
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              );
            }
            const form = getForm(item.form);
            return (
              <article key={item.id} className="bag-item">
                <div className="bag-thumb plate ratio-45">
                  <Image src={g.images[item.form] ?? g.images.origami!} alt={`${g.title}, ${form.name}`} fill sizes="200px" />
                </div>
                <div className="stack" style={{ flex: "1 1 280px", gap: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "baseline" }}>
                    <div>
                      <span className="eyebrow">Ring · {g.country}</span>
                      <h2 className="serif" style={{ margin: "8px 0 0", fontWeight: 400, fontSize: 32, lineHeight: 1.1 }}>
                        {g.title}
                      </h2>
                    </div>
                    <span style={{ fontSize: 16, fontWeight: 400, whiteSpace: "nowrap" }}>{formatSek(item.priceSek)}</span>
                  </div>
                  <dl className="spec">
                    <dt>Form</dt>
                    <dd>{form.name}</dd>
                    <dt>Metal</dt>
                    <dd>{getMetal(item.metal).name}</dd>
                    <dt>Size</dt>
                    <dd>EU {item.size}</dd>
                    <dt>Hidden line</dt>
                    <dd className="serif italic" style={{ fontSize: 19 }}>
                      {item.engraving ? `“${item.engraving}”` : "—"}
                    </dd>
                  </dl>
                  <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
                    <Link href={`/emblems/${g.slug}?form=${item.form}`} style={{ textDecoration: "underline", textUnderlineOffset: 4 }}>
                      Edit
                    </Link>
                    <button onClick={() => remove(item.id)} style={{ border: 0, background: "none", padding: 0, textDecoration: "underline", textUnderlineOffset: 4 }}>
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <section className="stack" style={{ gap: 22 }}>
          <h2 className="display" style={{ fontSize: 36 }}>
            Make it a gift
          </h2>
          <button className="toggle" aria-pressed={gift.isGift} onClick={() => setGift({ ...gift, isGift: !gift.isGift })}>
            <span className="box">{gift.isGift && TICK}</span>
            <span style={{ flex: 1 }}>
              <span style={{ display: "block", fontSize: 15, fontWeight: 400 }}>This is a gift</span>
              <span className="muted" style={{ display: "block", fontSize: 13, marginTop: 2 }}>
                Prices are hidden and we add a handwritten note.
              </span>
            </span>
            <span style={{ fontSize: 13 }}>Complimentary</span>
          </button>
          {gift.isGift && (
            <>
              <div className="stack" style={{ gap: 12 }}>
                <span className="label" id="lang-label">
                  Story card language
                </span>
                <div role="group" aria-labelledby="lang-label" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {LANGUAGES.map((l) => (
                    <button key={l} className="chip" aria-pressed={gift.cardLanguage === l} onClick={() => setGift({ ...gift, cardLanguage: l })}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <label className="stack" style={{ gap: 10 }}>
                <span className="label">Gift message (optional)</span>
                <textarea
                  className="note"
                  maxLength={400}
                  value={gift.message}
                  placeholder="For where you began, and wherever you go next."
                  onChange={(e) => setGift({ ...gift, message: e.target.value })}
                />
              </label>
            </>
          )}
        </section>
      </section>

      <aside className="summary">
        <h2 className="serif" style={{ margin: 0, fontWeight: 400, fontSize: 30 }}>
          Summary
        </h2>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatSek(subtotal)}</dd>
          </div>
          <div>
            <dt>Hand engraving</dt>
            <dd>Complimentary</dd>
          </div>
          <div>
            <dt>Dea box and story card</dt>
            <dd>Complimentary</dd>
          </div>
          <div>
            <dt>Insured delivery in Sweden</dt>
            <dd>Complimentary</dd>
          </div>
        </dl>
        <hr className="rule" style={{ background: "#d3c8b8" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: 14, fontWeight: 400 }}>Total, incl. VAT</span>
          <span className="serif" style={{ fontSize: 30, fontWeight: 400 }}>
            {formatSek(subtotal)}
          </span>
        </div>
        <form action={action} className="stack" style={{ gap: 12 }}>
          <input type="hidden" name="items" value={JSON.stringify(payload)} />
          <input type="hidden" name="gift" value={JSON.stringify(gift)} />
          <button type="submit" className="btn btn-primary btn-block" disabled={pending}>
            {pending ? "Opening checkout…" : "Checkout"}
          </button>
          {state.error && (
            <p className="notice notice-error" role="alert" style={{ margin: 0 }}>
              {state.error}
            </p>
          )}
        </form>
        <span className="muted" style={{ fontSize: 12, textAlign: "center" }}>
          Klarna · Swish · Card · Apple Pay
        </span>
      </aside>
    </div>
  );
}
