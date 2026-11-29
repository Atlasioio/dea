# Dea

Fine jewellery in 18k gold: choose your country's guardian, its form and a hidden line engraved inside.

Custom Next.js storefront (the "Maison" design) with Shopify handling products, checkout and payments (Klarna, Swish, card, Apple Pay).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

The site works without Shopify. Checkout shows a "not connected" message until you add your store details.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home |
| `/origins` | The Origins collection, filterable by form |
| `/guardians/[slug]` | Product page and configurator (country, form, metal, size, engraving). `?form=silhouette` preselects a form |
| `/bag` | Bag, gift options, and the button that hands off to Shopify checkout |

The catalogue (guardians, stories, images, forms, prices) lives in `src/lib/catalog.ts`.

## Prices

| Form | Price (SEK, incl. VAT) |
| --- | --- |
| Silhouette | 7 900 |
| Origami | 12 500 |
| Flow | 19 500 |

All three golds cost the same. Engraving, the Dea box and delivery in Sweden are included. Shopify's price is the one customers pay, so keep `catalog.ts` in sync with Shopify. Review prices when the gold price moves.

## Connect Shopify

1. **Create the products.** In Shopify admin, add three products: **Origami**, **Silhouette** and **Flow**. Give each one a `Metal` option with the values *Yellow gold*, *Rose gold* and *White gold*, and set the prices above. Country, size and engraving don't need their own variants. They travel with each order as line-item properties (`Country`, `Guardian`, `Size (EU)`, `Hidden line`), and gift choices travel as order attributes plus the order note.
2. **Get a Storefront token.** Go to Settings → Apps and sales channels → Develop apps. Create an app, enable the Storefront API scopes `unauthenticated_write_checkouts` and `unauthenticated_read_product_listings`, install it, and copy the Storefront access token.
3. **Add your environment variables.** Copy `.env.example` to `.env.local` and fill in `SHOPIFY_STORE_DOMAIN` and `SHOPIFY_STOREFRONT_ACCESS_TOKEN`.
4. **Link the variants.** Paste each variant's ID into `src/config/shopify-variants.ts`. The variant's admin URL ends in `/variants/123…`, which becomes `gid://shopify/ProductVariant/123…`.
5. **Turn on payments.** Enable Klarna and Swish in Shopify Payments (or a payment app), and set Sweden as your market with SEK.

When a customer presses Checkout, the bag is sent to Shopify (`cartCreate`) and they're redirected to Shopify's secure checkout. The order confirmation page is Shopify's, so style it in the Shopify admin.

## Images

The product photos in `public/images` are AI-generated placeholders. Replace them with real photography before launch, keeping the same file names.

## Tech

Next.js 16 (App Router, Cache Components), React 19, TypeScript, plain CSS (`src/app/globals.css` holds the design tokens), self-hosted Cormorant Garamond and Jost via Fontsource.
