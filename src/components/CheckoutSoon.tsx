"use client";

import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { formatSek, getEmblem, getMetal } from "@/lib/catalog";
import type { CartItem } from "@/lib/cart";
import { getPainting } from "@/lib/paintings";
import { usePrices } from "@/lib/store-context";
import { NewsletterForm } from "./NewsletterForm";

// Opens when Checkout is pressed before the online shop is open: the bag is safe,
// and there are good ways forward, ordering by email or hearing the moment it opens.
// A sheet from the bottom on phones, a small window in the middle on larger screens.
export function CheckoutSoon({ open, onClose, items, subtotal }: { open: boolean; onClose: () => void; items: CartItem[]; subtotal: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { canSubscribe } = usePrices();
  const [notify, setNotify] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const lines = items.map((i) => {
    if (i.kind === "print") return `- Signed print: ${getPainting(i.emblem)?.title ?? i.emblem}, ${formatSek(i.priceSek)}`;
    const g = getEmblem(i.emblem);
    return `- ${g?.title ?? i.emblem}, ${getMetal(i.metal).name}, size ${i.size}${i.engraving ? `, hidden line “${i.engraving}”` : ""}, ${formatSek(i.priceSek)}`;
  });
  const body = `Hello Dea,\n\nI would like to order:\n${lines.join("\n")}\n\nTotal: ${formatSek(subtotal)}\n\nThank you!`;
  const mail = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent("An order from my bag")}&body=${encodeURIComponent(body)}`;

  return (
    <dialog
      ref={ref}
      className="soon"
      aria-labelledby="soon-title"
      onClose={onClose}
      onClick={(e) => {
        // a tap on the dimmed page around it closes it
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="soon-in">
        <button type="button" className="soon-x" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <p className="soon-eyebrow">Checkout</p>
        <h2 id="soon-title" className="soon-title">
          Our online checkout opens soon.
        </h2>
        <p className="soon-text">
          Your bag is saved on this device. Until we open, send it to us by email and we’ll arrange your order with you personally, payment
          included.
        </p>
        <a href={mail} className="btn-dea btn-block">
          Order by email
        </a>
        {canSubscribe &&
          (notify ? (
            <NewsletterForm />
          ) : (
            <button type="button" className="soon-link" onClick={() => setNotify(true)}>
              Tell me when it opens
            </button>
          ))}
        <button type="button" className="soon-link soon-later" onClick={onClose}>
          Keep browsing
        </button>
      </div>
    </dialog>
  );
}
