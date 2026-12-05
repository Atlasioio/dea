// Dea · shop setup
// Creates (or updates) every Dea piece in a Shopify store, ready to sell:
//   · one product per ring, with every gold × size, its price, its photos, always available
//   · one product for the signed prints, one option per painting
// and makes them visible to the site.
//
//   npm run shop:setup             create or update everything
//   npm run shop:setup -- --dry    only show what would be created
//
// Needs SHOPIFY_STORE_DOMAIN, SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET in .env.local (see SHOP-SETUP.md).

import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, basename } from "node:path";
import { EMBLEMS, FORMS, METALS, SIZES } from "../src/lib/catalog";
import { PAINTINGS, PRINT } from "../src/lib/paintings";
import { RING_HANDLE, PRINT_HANDLE, OPT_GOLD, OPT_SIZE, OPT_PAINTING } from "../src/lib/commerce/handles";

const ROOT = resolve(import.meta.dirname, "..");
const DRY = process.argv.includes("--dry");

// ---------- settings ----------
for (const f of [".env.local", ".env"]) {
  const p = resolve(ROOT, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
let TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const CLIENT_ID = process.env.SHOPIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SHOPIFY_CLIENT_SECRET;
const VERSION = process.env.SHOPIFY_API_VERSION ?? "2026-10";

const say = (s: string) => console.log(s);
const fail = (s: string): never => {
  console.error(`\n✗ ${s}\n`);
  process.exit(1);
};

if (!DRY && (!DOMAIN || !(TOKEN || (CLIENT_ID && CLIENT_SECRET)))) {
  fail("Add SHOPIFY_STORE_DOMAIN, SHOPIFY_CLIENT_ID and SHOPIFY_CLIENT_SECRET to .env.local first (see SHOP-SETUP.md).");
}

// an app made in the Dev Dashboard gives a Client ID + secret, which we swap for a day-long token
if (!DRY && !TOKEN) {
  const res = await fetch(`https://${DOMAIN}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: CLIENT_ID!, client_secret: CLIENT_SECRET! }),
  });
  if (!res.ok) {
    const why = await res.text();
    fail(
      /shop_not_permitted/.test(why)
        ? "The app and the store must belong to the same Shopify organisation (see SHOP-SETUP.md, step 3)."
        : `Shopify refused the Client ID / secret (${res.status}). Check them, and that the app is installed on the store.`,
    );
  }
  TOKEN = ((await res.json()) as { access_token: string }).access_token;
}

async function admin<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`https://${DOMAIN}/admin/api/${VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": TOKEN! },
    body: JSON.stringify({ query, variables }),
  });
  if (res.status === 401 || res.status === 403) fail("Shopify refused the request. Check that the app has the access listed in SHOP-SETUP.md, step 3, and is installed.");
  if (!res.ok) fail(`Shopify answered ${res.status}: ${await res.text()}`);
  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) fail(json.errors.map((e) => e.message).join("; "));
  return json.data as T;
}

const errs = (list: { field?: string[] | null; message: string }[] | undefined, what: string) => {
  if (list?.length) fail(`${what}: ${list.map((e) => `${e.field?.join(".") ?? ""} ${e.message}`).join("; ")}`);
};

// ---------- photos ----------
async function upload(publicPath: string, alt: string) {
  const file = resolve(ROOT, "public", publicPath.replace(/^\//, ""));
  if (!existsSync(file)) return null;
  const mime = file.endsWith(".png") ? "image/png" : "image/jpeg";
  const data = await admin<{ stagedUploadsCreate: { stagedTargets: { url: string; resourceUrl: string; parameters: { name: string; value: string }[] }[]; userErrors: { message: string }[] } }>(
    `mutation($input: [StagedUploadInput!]!) { stagedUploadsCreate(input: $input) { stagedTargets { url resourceUrl parameters { name value } } userErrors { message } } }`,
    { input: [{ resource: "IMAGE", filename: basename(file), mimeType: mime, httpMethod: "POST", fileSize: String(statSync(file).size) }] },
  );
  errs(data.stagedUploadsCreate.userErrors, "Preparing a photo upload");
  const t = data.stagedUploadsCreate.stagedTargets[0];
  const form = new FormData();
  for (const p of t.parameters) form.append(p.name, p.value);
  form.append("file", new Blob([readFileSync(file)], { type: mime }), basename(file));
  const res = await fetch(t.url, { method: "POST", body: form });
  if (!res.ok && res.status !== 201 && res.status !== 204) fail(`Uploading ${basename(file)} failed (${res.status})`);
  return { originalSource: t.resourceUrl, contentType: "IMAGE", alt };
}

// ---------- products ----------
type Existing = { id: string; mediaCount: number } | null;
async function find(handle: string): Promise<Existing> {
  const d = await admin<{ products: { nodes: { id: string; media: { nodes: { id: string }[] } }[] } }>(
    `query($q: String!) { products(first: 1, query: $q) { nodes { id media(first: 1) { nodes { id } } } } }`,
    { q: `handle:${handle}` },
  );
  const p = d.products.nodes[0];
  return p ? { id: p.id, mediaCount: p.media.nodes.length } : null;
}

async function save(input: Record<string, unknown>, photos: { path: string; alt: string }[]) {
  const handle = input.handle as string;
  const existing = await find(handle);
  if (existing) input.id = existing.id;
  if (!existing || existing.mediaCount === 0) {
    const files = [];
    for (const ph of photos) {
      const f = await upload(ph.path, ph.alt);
      if (f) files.push(f);
    }
    if (files.length) input.files = files;
  }
  const d = await admin<{ productSet: { product: { id: string; variants: { nodes: { id: string }[] } } | null; userErrors: { field: string[] | null; message: string }[] } }>(
    `mutation($input: ProductSetInput!) { productSet(synchronous: true, input: $input) { product { id variants(first: 100) { nodes { id } } } userErrors { field message } } }`,
    { input },
  );
  errs(d.productSet.userErrors, `Saving ${input.title}`);
  return { id: d.productSet.product!.id, created: !existing, variants: d.productSet.product!.variants.nodes.length };
}

let publications: { id: string; name: string }[] | null = null;
async function publish(id: string) {
  publications ??= (await admin<{ publications: { nodes: { id: string; name: string }[] } }>(`{ publications(first: 20) { nodes { id name } } }`)).publications.nodes;
  if (!publications.length) return;
  const d = await admin<{ publishablePublish: { userErrors: { field: string[] | null; message: string }[] } }>(
    `mutation($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { field message } } }`,
    { id, input: publications.map((p) => ({ publicationId: p.id })) },
  );
  errs(d.publishablePublish.userErrors, "Making the product visible");
}

// ---------- what Dea sells ----------
const ringPrice = FORMS.find((f) => f.key === "origami")!.priceSek;
const money = (n: number) => n.toFixed(2);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const file = (slug: string) => PAINTINGS.find((p) => p.slug === slug)?.image.match(/paint-([a-z]+)\./)?.[1];

const rings = EMBLEMS.map((e) => {
  const f = file(e.slug);
  return {
    input: {
      handle: RING_HANDLE(e.slug),
      title: e.title,
      vendor: "Dea",
      productType: "Ring",
      status: "ACTIVE",
      tags: ["dea", "ring", `emblem-${e.slug}`],
      descriptionHtml: `<p>${esc(e.story)}</p><p>${esc(e.band)}.${e.stone ? ` ${esc(e.stone)}.` : ""} In recycled 18k gold, with a hidden line engraved inside, free of charge.</p>`,
      productOptions: [
        { name: OPT_GOLD, values: METALS.map((m) => ({ name: m.name })) },
        { name: OPT_SIZE, values: SIZES.map((s) => ({ name: s })) },
      ],
      variants: METALS.flatMap((m) =>
        SIZES.map((s) => ({
          optionValues: [
            { optionName: OPT_GOLD, name: m.name },
            { optionName: OPT_SIZE, name: s },
          ],
          price: money(ringPrice),
          sku: `DEA-${e.slug.slice(0, 2).toUpperCase()}-${m.key[0].toUpperCase()}-${s}`,
          // always available: no stock count to run out
          inventoryPolicy: "CONTINUE",
          inventoryItem: { tracked: false, requiresShipping: true },
        })),
      ),
    },
    photos: f
      ? [
          { path: `/images/ring-${f}.jpg`, alt: e.title },
          { path: `/images/hand-${f}.jpg`, alt: `${e.title}, worn` },
          { path: `/images/sea-${f}.jpg`, alt: `${e.title} before its painted sea` },
        ]
      : [],
  };
});

const print = {
  input: {
    handle: PRINT_HANDLE,
    title: "Signed print of the painted sea",
    vendor: "Dea",
    productType: "Print",
    status: "ACTIVE",
    tags: ["dea", "print"],
    descriptionHtml: `<p>Each emblem’s sea, painted by hand in oil by our family painter. ${esc(PRINT.note)}, ${esc(PRINT.size)}.</p>`,
    productOptions: [{ name: OPT_PAINTING, values: PAINTINGS.map((p) => ({ name: p.title })) }],
    variants: PAINTINGS.map((p) => ({
      optionValues: [{ optionName: OPT_PAINTING, name: p.title }],
      price: money(PRINT.priceSek),
      sku: `DEA-PRINT-${p.slug.slice(0, 2).toUpperCase()}`,
      inventoryPolicy: "CONTINUE",
      inventoryItem: { tracked: false, requiresShipping: true },
    })),
  },
  photos: PAINTINGS.map((p) => ({ path: p.image, alt: `${p.title}, ${p.country}` })),
};

// ---------- run ----------
say(`\nDea · shop setup${DRY ? " (dry run, nothing is changed)" : ` → ${DOMAIN}`}\n`);
for (const item of [...rings, print]) {
  const n = (item.input.variants as unknown[]).length;
  if (DRY) {
    say(`  · ${item.input.title}  (${n} options, ${item.photos.length} photos)`);
    continue;
  }
  const r = await save(item.input as Record<string, unknown>, item.photos);
  await publish(r.id);
  say(`  ✓ ${item.input.title}  ${r.created ? "created" : "updated"}, ${r.variants} options`);
}
say(DRY ? "\nRun without --dry to create these in your store.\n" : "\nDone. Your pieces are in the store and visible to the site.\n");
