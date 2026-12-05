import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { shopifyConfigured } from "@/lib/shopify";
import { adminConfigured } from "@/lib/shopify-admin";
import { local } from "./local";
import { shopify } from "./shopify";
import type { Commerce } from "./types";

// The one place the site gets its shop from. Shopify when its details are set, otherwise the built-in catalogue.
// To add another system later, write one more file like ./shopify.ts and choose it here.
export function commerce(): Commerce {
  if (shopifyConfigured() || adminConfigured()) return shopify;
  return local;
}

// Prices and availability. Kept for a few minutes, and refreshed at once when Shopify
// reports a change (see /api/shopify/revalidate).
export async function getStore() {
  "use cache";
  cacheLife({ stale: 300, revalidate: 300, expire: 86400 });
  cacheTag("shopify");
  const shop = commerce();
  return { ...(await shop.getStore()), canCheckout: shop.canCheckout, canSubscribe: shop.canSubscribe };
}

export type { StoreData, StoreRing, CheckoutLine, CheckoutGift } from "./types";
export { UnavailableError } from "./shopify";
