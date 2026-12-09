# Dea

Fine jewellery in 18k gold: choose your country's emblem, its form and a hidden line engraved inside.

## Start here (no coding needed)

This folder is the whole site: every page, text, photo and painting. Keep a copy somewhere safe.

1. **See it live:** [dea-psi.vercel.app](https://dea-psi.vercel.app). It opens on the coming-soon page. Tap **Enter the site** to look around.
2. **Put your own copy online** (free, about 15 minutes):
   - Install [GitHub Desktop](https://desktop.github.com) and sign in, creating a free GitHub account if you need one.
   - Choose **File → Add local repository**, pick this folder, and when it asks, choose **create a repository**. Then press **Publish repository** and keep *private* ticked.
   - Sign in to [Vercel](https://vercel.com) with your GitHub account, choose **Add New → Project** and pick it. Under *Environment Variables*, add `COMING_SOON` with the value `true` to keep the coming-soon page up. Press **Deploy**. You get your own address, and you can connect a domain like dea.se later.
3. **Change anything:** open this folder in an AI tool such as Claude Code and describe what you want in plain words: “change the price to 13 000 kr”, “swap this photo”, “rewrite the About page”. Then, in GitHub Desktop, press **Commit** and **Push**, and your site updates by itself within a couple of minutes.

Everything below is technical detail, for whenever you or someone helping you needs it.

---

Custom Next.js storefront (the "Maison" design) with Shopify handling products, checkout and payments (Klarna, Swish, card, Apple Pay).

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

The site works without Shopify. Until it is connected, Checkout tells visitors the online checkout opens soon and offers to order by email.

## Pages

| Route | What it is |
| --- | --- |
| `/` | Home |
| `/origins` | The Origins collection, filterable by form |
| `/emblems/[slug]` | Product page and configurator (country, form, metal, size, engraving). `?form=silhouette` preselects a form |
| `/bag` | Bag, gift options, and the button that hands off to Shopify checkout |
| `/shop` | Rings, prints and the Dea box |
| `/about` | Dea's story, the postcard and what we believe |
| `/coming-soon` | The full-screen opening page (see *Coming soon*) |
| `/` and `/soon` | The Voyage: each emblem's sea, painted, then seen through fluted glass, then drawn in ink, flowing on to the next place. `/soon` shows the opening date and “Reserve my ring” |

The catalogue (emblems, stories, images, forms, prices) lives in `src/lib/catalog.ts`.

## Coming soon

Set `COMING_SOON=true` (in Vercel: Settings → Environment Variables, then redeploy) and every page shows the full-screen coming-soon page, with the opening date and an **Enter the site** button. That button opens `/preview`, which remembers the visitor in a cookie so they can browse the real site. `/preview?off` turns it back off. Remove the variable on opening day.

## Launching soon and the waitlist (older /soon page)

The launch date, the countdown and where “Reserve my ring” leads are set in `src/config/site.ts` (`launchAt`, `launchLabel`, `reserveHref`). The date there is a placeholder. For now the button opens the shop's home page.

Set `PRELAUNCH=true` (for example in Vercel's environment variables) and the home page redirects to `/soon`. The shop pages still work if you open them by URL, so you can share previews. If you turn this on, change `reserveHref` to `/origins` so the button doesn't loop back to `/soon`.

The waitlist sign-up (`WaitlistForm` and the `joinWaitlist` action) is kept in the project but isn't shown on `/soon` right now. Each sign-up becomes a Shopify customer tagged `waitlist`, who has agreed to email marketing. If they pick an emblem, they also get a tag like `emblem-albania`, which shows you which rings people want most. When you launch, email the `waitlist` segment from Shopify Email.

To turn it on, create an Admin API token with the `write_customers` scope (in the same custom app as the Storefront token) and set `SHOPIFY_ADMIN_ACCESS_TOKEN`. Local development without a token just logs sign-ups to the console.

The launch line, contact email and social links live in `src/config/site.ts`. Leave a social link empty to hide it. **Before launch:** the email (`hello@dea.example`) and the Instagram and TikTok links are placeholders; put the real ones in.

## Prices and the shop

Every ring is 12 500 kr in any gold, and a signed print is 1 900 kr. Engraving, the Dea box and delivery in Sweden are included. Every piece is always available.

Once Shopify is connected, **Shopify's prices are the ones the site shows and customers pay**, so change prices in the Shopify admin. Without Shopify, the site uses the built-in prices in `catalog.ts` and `paintings.ts`.

How it fits together:

- `src/lib/commerce/` is the one place the site talks to a shop. `local.ts` is the built-in catalogue, `shopify.ts` is Shopify. A different shop later means one new file here.
- `npm run shop:setup` creates every ring (each gold × size), the prints, prices and photos in Shopify.
- At checkout the bag goes to Shopify's secure checkout, with the hidden line, gift choices and gift message attached to the order.

**To connect Shopify, follow [SHOP-SETUP.md](SHOP-SETUP.md).**

## Images

The product photos in `public/images` are AI-generated placeholders. Replace them with real photography before launch, keeping the same file names.

## Tech

Next.js 16 (App Router, Cache Components), React 19, TypeScript, plain CSS (`src/app/globals.css` holds the design tokens), self-hosted Cormorant Garamond and Inter Tight via Fontsource, plus La Belle Aurore and Ma Shan Zheng for the handwriting.

## Fonts

The serif is **Cormorant Garamond** (500), with **Inter Tight** for everything else. A sans-serif look with **Jost** was mocked up as a backup option: to try it, set `--serif` in `src/app/globals.css` to `"Jost", system-ui, sans-serif` and import `@fontsource/jost/300.css` in `src/app/layout.tsx` (the package is already installed).
