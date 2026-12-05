"use server";

import { redirect } from "next/navigation";
import { METALS, SIZES, getEmblem, type MetalKey } from "@/lib/catalog";
import { getPainting } from "@/lib/paintings";
import { UnavailableError, commerce, type CheckoutLine } from "@/lib/commerce";

// What the bag shows after pressing Checkout, when it can't go straight to payment.
export type CheckoutState =
  | { status: "idle" }
  | { status: "offline" } // no shop system connected yet: offer to order by email or hear when it opens
  | { status: "error"; message: string };

type IncomingItem = { kind?: "ring" | "print"; emblem: string; metal: MetalKey; size: string; engraving: string };
type IncomingGift = { isGift?: boolean; cardLanguage?: string; message?: string };

export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let items: IncomingItem[];
  let gift: IncomingGift;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
    gift = JSON.parse(String(formData.get("gift") ?? "{}"));
  } catch {
    return { status: "error", message: "We couldn’t read your bag. Please refresh the page and try again." };
  }
  if (!Array.isArray(items) || items.length === 0) return { status: "error", message: "Your bag is empty." };

  const lines: CheckoutLine[] = [];
  for (const i of items) {
    if (i.kind === "print") {
      if (!getPainting(i.emblem)) return gone();
      lines.push({ kind: "print", slug: i.emblem });
    } else {
      if (!getEmblem(i.emblem) || !METALS.some((m) => m.key === i.metal) || !SIZES.includes(i.size)) return gone();
      lines.push({ kind: "ring", slug: i.emblem, metal: i.metal, size: i.size, engraving: String(i.engraving ?? "") });
    }
  }

  const shop = commerce();
  if (!shop.canCheckout) {
    if (process.env.NODE_ENV !== "production") console.info("[checkout] No shop connected yet. See SHOP-SETUP.md to connect Shopify.");
    return { status: "offline" };
  }

  let url: string;
  try {
    url = await shop.checkout(lines, { isGift: Boolean(gift?.isGift), cardLanguage: String(gift?.cardLanguage ?? ""), message: String(gift?.message ?? "") });
  } catch (err) {
    if (err instanceof UnavailableError) return gone();
    console.error("[checkout] failed", err);
    return { status: "error", message: "We couldn’t open checkout just now. Please try again in a moment." };
  }
  redirect(url);
}

function gone(): CheckoutState {
  return { status: "error", message: "One of the pieces in your bag can’t be ordered right now. Please remove it and try again." };
}
