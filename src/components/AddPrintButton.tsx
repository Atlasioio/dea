"use client";

import { useState } from "react";
import { useCart } from "@/lib/cart";
import { formatSek } from "@/lib/catalog";
import { PRINT } from "@/lib/paintings";

export function AddPrintButton({ slug, label = "Add the print" }: { slug: string; label?: string }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  return (
    <button
      type="button"
      className="btn-dea"
      aria-live="polite"
      onClick={() => {
        add({ kind: "print", emblem: slug, priceSek: PRINT.priceSek });
        setAdded(true);
        window.setTimeout(() => setAdded(false), 2400);
      }}
    >
      {added ? "Added to your bag" : `${label} · ${formatSek(PRINT.priceSek)}`}
    </button>
  );
}
