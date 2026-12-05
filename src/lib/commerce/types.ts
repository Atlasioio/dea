import type { MetalKey } from "@/lib/catalog";

// What the site needs from any shop system. Swap the system behind it without touching the pages.

export type StoreRing = {
  slug: string;
  // price in SEK for each gold
  prices: Record<MetalKey, number>;
  // the shop system's id for each "gold:size" (empty when the system has none, e.g. the built-in catalogue)
  variants: Record<string, string>;
  available: boolean;
};

export type StoreData = {
  source: "shopify" | "local";
  rings: Record<string, StoreRing>;
  print: { price: number; variants: Record<string, string> };
  // whether the bag can go to payment, and whether the newsletter can save sign-ups
  canCheckout: boolean;
  canSubscribe: boolean;
};

export type CheckoutLine =
  | { kind: "ring"; slug: string; metal: MetalKey; size: string; engraving: string }
  | { kind: "print"; slug: string };

export type CheckoutGift = { isGift: boolean; cardLanguage: string; message: string };

export type SubscribeOutcome = "created" | "exists";

export interface Commerce {
  readonly name: "shopify" | "local";
  // true when it can take real orders
  readonly canCheckout: boolean;
  // true when it can save newsletter sign-ups
  readonly canSubscribe: boolean;
  getStore(): Promise<StoreData>;
  // returns the URL of the payment page
  checkout(lines: CheckoutLine[], gift: CheckoutGift): Promise<string>;
  subscribe(email: string, tags: string[]): Promise<SubscribeOutcome>;
}
