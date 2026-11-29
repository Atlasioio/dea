"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart";

export function BagLink() {
  const { items, ready } = useCart();
  return <Link href="/bag">Bag ({ready ? items.length : 0})</Link>;
}
