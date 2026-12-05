# Setting up the shop

The site already has everything a shop needs: products, prices, the bag, gift options,
checkout and a newsletter. Shopify only supplies the data and takes the payment.
Until it is connected, the site runs on its own built-in catalogue, and **Checkout** shows
“Our online checkout opens soon” with a way to order by email instead.

You do this once. It takes about 30 minutes.

---

## 1 · Create the store

1. Sign up at shopify.com (the **Basic** plan is enough).
2. **Settings → General:** store currency **SEK**, country **Sweden**.
3. **Settings → Taxes and duties:** prices **include** VAT (25%).
4. **Settings → Shipping and delivery:** add a Sweden rate (for example free shipping).
5. Note your store address. It looks like `something.myshopify.com`.

## 2 · Get the Storefront token (prices and checkout)

1. Install the free **Headless** sales channel from the Shopify App Store.
2. Open it → **Create storefront**.
3. Copy the **public access token**.

## 3 · Make the setup app (creates the products, saves newsletter sign-ups)

Since January 2026, Shopify makes these apps in its **Dev Dashboard** rather than in the store admin.

1. Go to **dev.shopify.com** while logged in as the store owner, and click **Create app**.
   Use the same Shopify login (organisation) that owns the store.
2. For the app's URL you can use `https://shopify.dev/apps/default-app-home`.
3. Under the app's version, choose these access scopes and release the version:
   - `write_products`, `write_inventory`, `write_files`, `write_publications`
   - `write_customers` (for the newsletter)
4. Install the app on your store.
5. In the app's **Settings**, copy the **Client ID** and **Client secret**.
6. If Shopify asks about **protected customer data**, allow access to the customer's email.
   The newsletter only stores an email address.

## 4 · Fill in `.env.local`

Copy `.env.example` to `.env.local` and fill in:

```
SHOPIFY_STORE_DOMAIN=something.myshopify.com
SHOPIFY_STOREFRONT_ACCESS_TOKEN=…   (step 2)
SHOPIFY_CLIENT_ID=…                 (step 3)
SHOPIFY_CLIENT_SECRET=…             (step 3)
```

Keep this file private. It is never committed.

## 5 · Create every piece in the store

```
npm run shop:setup -- --dry     # shows what will be created, changes nothing
npm run shop:setup              # creates it
```

This creates:

- **6 rings**, one per place, each with every gold (yellow, white, rose) × size, the price,
  three photos (piece, worn, before its sea) and the story.
- **The signed print**, one option per painting, 1 900 kr.

Everything is **always available**: no stock count, so nothing sells out.
It is safe to run again. It updates the products instead of making duplicates.

After that, **prices come from Shopify**. Change a price in the Shopify admin and the
site shows it within five minutes (or at once with step 6).

## 6 · (Optional) Instant price updates

Shopify admin → **Settings → Notifications → Webhooks → Create webhook**:

- Event **Product update**, format JSON
- URL `https://your-site.com/api/shopify/revalidate`

Copy the signing secret shown on that page into `SHOPIFY_WEBHOOK_SECRET`.

## 7 · Payments

In **Settings → Payments**:

- **Shopify Payments** gives you cards, **Apple Pay**, Google Pay and **Klarna**.
- **Swish** is not built in. Add it with a payment app, for example
  *Nexi | Nets Checkout – Swish* or *Quickpay* from the Shopify App Store.
  You need a Swish Handel agreement with your bank.

## 8 · Newsletter

Sign-ups from the site become Shopify customers who agreed to email marketing,
tagged `newsletter` (or `waitlist`). Write and send letters with the free
**Shopify Email** app, choosing those customers as the audience.

## 9 · Put the same values on the live site

Add the same variables to your host (for example Vercel → Project → Settings →
Environment Variables) and redeploy.

---

### What the site does with each value

| Missing | What visitors see |
| --- | --- |
| Nothing filled in | Built-in prices. Checkout says “opens soon” and offers to order by email. |
| Storefront token | Same as above. |
| Client ID and secret | Prices and checkout work. The newsletter form says letters open soon. |
| Everything filled in | The full shop. |
