import "server-only";
import { EMBLEMS, ENGRAVING_MAX, getEmblem } from "@/lib/catalog";
import { PAINTINGS, getPainting } from "@/lib/paintings";
import { createCheckout, shopifyConfigured, storefront, type CartLineInput } from "@/lib/shopify";
import { addToWaitlist, adminConfigured } from "@/lib/shopify-admin";
import { localStore } from "./local";
import { OPT_GOLD, OPT_PAINTING, OPT_SIZE, PRINT_HANDLE, RING_HANDLE, goldKey, variantKey } from "./handles";
import type { Commerce, StoreData } from "./types";

type Variant = { id: string; availableForSale: boolean; price: { amount: string }; selectedOptions: { name: string; value: string }[] };
type Product = { handle: string; availableForSale: boolean; variants: { nodes: Variant[] } } | null;

const alias = (handle: string) => handle.replace(/[^a-zA-Z0-9_]/g, "_");
const FIELDS = `handle availableForSale variants(first: 100) { nodes { id availableForSale price { amount } selectedOptions { name value } } }`;

const opt = (v: Variant, name: string) => v.selectedOptions.find((o) => o.name.toLowerCase() === name.toLowerCase())?.value;

async function readStore(): Promise<StoreData> {
  const handles = [...EMBLEMS.map((e) => RING_HANDLE(e.slug)), PRINT_HANDLE];
  const query = `query DeaCatalog { ${handles.map((h) => `${alias(h)}: product(handle: "${h}") { ${FIELDS} }`).join("\n")} }`;
  const data = await storefront<Record<string, Product>>(query, {});
  const base = localStore();
  const store: StoreData = { source: "shopify", rings: {}, print: { ...base.print }, canCheckout: true, canSubscribe: false };

  for (const e of EMBLEMS) {
    const p = data[alias(RING_HANDLE(e.slug))];
    const fallback = base.rings[e.slug];
    if (!p) {
      // not in the store yet: keep showing it at its usual price, but it can't be bought online
      store.rings[e.slug] = { ...fallback, available: false };
      continue;
    }
    const prices = { ...fallback.prices };
    const variants: Record<string, string> = {};
    for (const v of p.variants.nodes) {
      const metal = goldKey(opt(v, OPT_GOLD) ?? "");
      const size = opt(v, OPT_SIZE);
      if (!metal || !size) continue;
      variants[variantKey(metal, size)] = v.id;
      prices[metal] = Math.round(Number(v.price.amount));
    }
    store.rings[e.slug] = { slug: e.slug, prices, variants, available: p.availableForSale };
  }

  const print = data[alias(PRINT_HANDLE)];
  if (print) {
    for (const v of print.variants.nodes) {
      const title = opt(v, OPT_PAINTING);
      const painting = PAINTINGS.find((x) => x.title === title || x.country === title);
      if (painting) store.print.variants[painting.slug] = v.id;
      store.print.price = Math.round(Number(v.price.amount));
    }
  }
  return store;
}

const clean = (t: unknown, max: number) => (typeof t === "string" ? t.trim().slice(0, max) : "");

export const shopify: Commerce = {
  name: "shopify",
  canCheckout: shopifyConfigured(),
  canSubscribe: adminConfigured(),

  async getStore() {
    try {
      return await readStore();
    } catch (err) {
      console.error("[shop] couldn't read the catalogue from Shopify, showing the built-in one", err);
      return localStore();
    }
  },

  async checkout(lines, gift) {
    const store = await readStore();
    const out: CartLineInput[] = [];
    for (const line of lines) {
      if (line.kind === "print") {
        const painting = getPainting(line.slug);
        const id = store.print.variants[line.slug];
        if (!painting || !id) throw new UnavailableError();
        out.push({ merchandiseId: id, quantity: 1, attributes: [{ key: "Painting", value: `${painting.title}, ${painting.country}` }] });
        continue;
      }
      const emblem = getEmblem(line.slug);
      const id = store.rings[line.slug]?.variants[variantKey(line.metal, line.size)];
      if (!emblem || !id) throw new UnavailableError();
      const attributes = [{ key: "Emblem", value: `${emblem.title}, ${emblem.country}` }];
      const engraving = clean(line.engraving, ENGRAVING_MAX);
      if (engraving) attributes.push({ key: "Hidden line", value: engraving });
      out.push({ merchandiseId: id, quantity: 1, attributes });
    }
    const cartAttributes = gift.isGift
      ? [
          { key: "Gift", value: "Yes, no prices inside" },
          { key: "Story card language", value: clean(gift.cardLanguage, 40) || "English" },
        ]
      : [];
    return createCheckout(out, cartAttributes, gift.isGift ? clean(gift.message, 400) : undefined);
  },

  async subscribe(email, tags) {
    return addToWaitlist(email, tags);
  },
};

export class UnavailableError extends Error {
  constructor() {
    super("A piece in the bag isn't available in the store");
  }
}
