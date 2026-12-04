"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatSek } from "@/lib/catalog";
import { PRINT } from "@/lib/paintings";

export function AddPrintButton({ slug, label = "Add the print", outline = false, showPrice = true }: { slug: string; label?: string; outline?: boolean; showPrice?: boolean }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <span className="print-buy">
      <button
        type="button"
        className={outline ? "btn-dea btn-dea-outline" : "btn-dea"}
        aria-live="polite"
        onClick={() => {
          add({ kind: "print", emblem: slug, priceSek: PRINT.priceSek });
          setAdded(true);
          window.setTimeout(() => setAdded(false), 2400);
        }}
      >
        {added ? "Added to your bag" : label}
      </button>
      {showPrice && <span className="t-price print-price">{formatSek(PRINT.priceSek)}</span>}
    </span>
  );
}
