"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function BagLink() {
  const { items, ready } = useCart();
  const n = ready ? items.length : 0;
  return (
    <Link href="/bag" className="bag-btn" aria-label={n ? `Bag, ${n} ${n === 1 ? "item" : "items"}` : "Bag"}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
        <path d="M5.5 8.5h13l-1 11.5h-11z" />
        <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" strokeLinecap="round" />
      </svg>
      {n > 0 && <span className="bag-count">{n}</span>}
    </Link>
  );
}
