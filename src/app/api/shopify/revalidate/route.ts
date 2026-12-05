import { revalidateTag } from "next/cache";
import { createHmac, timingSafeEqual } from "node:crypto";

// Shopify calls this when a product or price changes (see SHOP-SETUP.md, step 5),
// so the site shows the new prices within moments instead of a few minutes.
export async function POST(req: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) return new Response("Not set up", { status: 404 });
  const body = await req.text();
  const sent = req.headers.get("x-shopify-hmac-sha256") ?? "";
  const expected = createHmac("sha256", secret).update(body, "utf8").digest("base64");
  const ok = sent.length === expected.length && timingSafeEqual(Buffer.from(sent), Buffer.from(expected));
  if (!ok) return new Response("Unauthorized", { status: 401 });
  revalidateTag("shopify", { expire: 0 });
  return new Response("ok");
}
