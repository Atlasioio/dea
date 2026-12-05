"use client";

import { useState } from "react";
import { SITE } from "@/config/site";
import { formatSek, getEmblem, getMetal } from "@/lib/catalog";
import type { CartItem } from "@/lib/cart";
import { getPainting } from "@/lib/paintings";
import { NewsletterForm } from "./NewsletterForm";

// Shown when Checkout is pressed before the online shop is open: the bag is safe,
// and there are two good ways forward, ordering by email or hearing the moment it opens.
export function CheckoutSoon({ items, subtotal }: { items: CartItem[]; subtotal: number }) {
  const [notify, setNotify] = useState(false);

  const lines = items.map((i) => {
    if (i.kind === "print") return `- Signed print: ${getPainting(i.emblem)?.title ?? i.emblem}, ${formatSek(i.priceSek)}`;
    const g = getEmblem(i.emblem);
    return `- ${g?.title ?? i.emblem}, ${getMetal(i.metal).name}, size ${i.size}${i.engraving ? `, hidden line “${i.engraving}”` : ""}, ${formatSek(i.priceSek)}`;
  });
  const body = `Hello Dea,\n\nI would like to order:\n${lines.join("\n")}\n\nTotal: ${formatSek(subtotal)}\n\nThank you!`;
  const mail = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent("An order from my bag")}&body=${encodeURIComponent(body)}`;

  return (
    <div className="soon" role="status">
      <p className="soon-title">Our online checkout opens soon.</p>
      <p className="soon-text">Your bag is kept on this device. Until then, you can order by email and we’ll arrange everything with you personally.</p>
      <a href={mail} className="btn-dea btn-dea-outline btn-block">
        Order by email
      </a>
      {notify ? (
        <NewsletterForm />
      ) : (
        <button type="button" className="soon-link" onClick={() => setNotify(true)}>
          Tell me when it opens
        </button>
      )}
    </div>
  );
}
