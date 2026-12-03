"use server";

import { redirect } from "next/navigation";
import { SHOPIFY_PRINT_VARIANT, SHOPIFY_VARIANTS } from "@/config/shopify-variants";
import { ENGRAVING_MAX, FORMS, METALS, SIZES, getEmblem, type FormKey, type MetalKey } from "@/lib/catalog";
import { getPainting } from "@/lib/paintings";
import { createCheckout, shopifyConfigured, type CartLineInput } from "@/lib/shopify";

export type CheckoutState = { error: string | null };

type IncomingItem = {
  kind?: "ring" | "print";
  emblem: string;
  form: FormKey;
  metal: MetalKey;
  size: string;
  engraving: string;
};

type IncomingGift = { isGift: boolean; cardLanguage: string; message: string };

function clean(text: unknown, max: number) {
  return typeof text === "string" ? text.trim().slice(0, max) : "";
}

export async function startCheckout(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let items: IncomingItem[];
  let gift: IncomingGift;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
    gift = JSON.parse(String(formData.get("gift") ?? "{}"));
  } catch {
    return { error: "We couldn’t read your bag. Please refresh and try again." };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { error: "Your bag is empty." };
  }

  if (!shopifyConfigured()) {
    return {
      error:
        "Checkout isn’t connected yet. Add your Shopify store details to .env.local (see the README) to take real orders.",
    };
  }

  const lines: CartLineInput[] = [];
  for (const item of items) {
    if (item.kind === "print") {
      const painting = getPainting(item.emblem);
      if (!painting) {
        return { error: "One of the pieces in your bag is no longer available. Please remove it and try again." };
      }
      if (!SHOPIFY_PRINT_VARIANT) {
        return { error: "Painting prints aren’t linked to Shopify yet (see src/config/shopify-variants.ts)." };
      }
      lines.push({ merchandiseId: SHOPIFY_PRINT_VARIANT, quantity: 1, attributes: [{ key: "Painting", value: `${painting.title}, ${painting.country}` }] });
      continue;
    }
    const emblem = getEmblem(item.emblem);
    const formOk = FORMS.some((f) => f.key === item.form);
    const metalOk = METALS.some((m) => m.key === item.metal);
    if (!emblem || !formOk || !metalOk || !SIZES.includes(item.size) || !emblem.images[item.form]) {
      return { error: "One of the pieces in your bag is no longer available. Please remove it and try again." };
    }
    const merchandiseId = SHOPIFY_VARIANTS[`${item.form}:${item.metal}`];
    if (!merchandiseId) {
      return { error: `The ${item.form} ring in this gold isn’t linked to Shopify yet (see src/config/shopify-variants.ts).` };
    }
    const attributes = [
      { key: "Country", value: emblem.country },
      { key: "Emblem", value: emblem.title },
      { key: "Size (EU)", value: item.size },
    ];
    const engraving = clean(item.engraving, ENGRAVING_MAX);
    if (engraving) attributes.push({ key: "Hidden line", value: engraving });
    lines.push({ merchandiseId, quantity: 1, attributes });
  }

  const cartAttributes = gift?.isGift
    ? [
        { key: "Gift", value: "Yes" },
        { key: "Story card language", value: clean(gift.cardLanguage, 40) || "English" },
      ]
    : [];

  let checkoutUrl: string;
  try {
    checkoutUrl = await createCheckout(lines, cartAttributes, gift?.isGift ? clean(gift.message, 400) : undefined);
  } catch (err) {
    console.error("Shopify checkout failed", err);
    return { error: "We couldn’t start checkout just now. Please try again in a moment." };
  }

  redirect(checkoutUrl);
}
