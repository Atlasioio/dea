import { EMBLEMS, FORMS, METALS } from "@/lib/catalog";
import { PRINT } from "@/lib/paintings";
import type { Commerce, StoreData } from "./types";

// The built-in catalogue: Dea's own prices, always available. Used until a shop system is connected,
// and as the fallback if it can't be reached.
const RING_PRICE = FORMS.find((f) => f.key === "origami")!.priceSek;

export function localStore(): StoreData {
  return {
    source: "local",
    rings: Object.fromEntries(
      EMBLEMS.map((e) => [
        e.slug,
        {
          slug: e.slug,
          prices: Object.fromEntries(METALS.map((m) => [m.key, RING_PRICE])) as StoreData["rings"][string]["prices"],
          variants: {},
          available: true,
        },
      ]),
    ),
    print: { price: PRINT.priceSek, variants: {} },
    canCheckout: false,
    canSubscribe: false,
  };
}

export const local: Commerce = {
  name: "local",
  canCheckout: false,
  canSubscribe: false,
  async getStore() {
    return localStore();
  },
  async checkout() {
    throw new Error("No shop system is connected");
  },
  async subscribe() {
    throw new Error("No shop system is connected");
  },
};
