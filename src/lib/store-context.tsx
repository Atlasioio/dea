"use client";

import { createContext, useContext } from "react";
import type { MetalKey } from "@/lib/catalog";
import type { StoreData } from "@/lib/commerce/types";
import { localStore } from "@/lib/commerce/local";

// Prices for the whole site, read from the connected shop (or the built-in catalogue).
const Ctx = createContext<StoreData>(localStore());

export function StoreProvider({ store, children }: { store: StoreData; children: React.ReactNode }) {
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function usePrices() {
  const store = useContext(Ctx);
  const ring = (slug: string, metal: MetalKey) => store.rings[slug]?.prices[metal] ?? localStore().rings[slug]?.prices[metal] ?? 0;
  const from = (slug: string) => Math.min(...Object.values(store.rings[slug]?.prices ?? localStore().rings[slug].prices));
  return { ring, from, print: store.print.price, source: store.source, canCheckout: store.canCheckout, canSubscribe: store.canSubscribe };
}
