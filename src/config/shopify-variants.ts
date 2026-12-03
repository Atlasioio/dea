import type { FormKey, MetalKey } from "@/lib/catalog";

// Shopify setup (see README): create three products — Origami, Silhouette,
// Flow — each with a "Metal" option (Yellow / Rose / White gold).
// Paste each variant's GID here. Country, size and engraving travel to
// Shopify as line-item properties, so they don't need their own variants.
//
// Find a GID in Shopify admin: open the variant, the URL ends in
// /variants/123456789 → "gid://shopify/ProductVariant/123456789".

export const SHOPIFY_VARIANTS: Record<`${FormKey}:${MetalKey}`, string> = {
  "origami:yellow": "",
  "origami:rose": "",
  "origami:white": "",
  "silhouette:yellow": "",
  "silhouette:rose": "",
  "silhouette:white": "",
  "flow:yellow": "",
  "flow:rose": "",
  "flow:white": "",
};

// The fine-art print of a painting (one product, one variant). Which sea it is
// travels to Shopify as a line-item property.
export const SHOPIFY_PRINT_VARIANT = "";
