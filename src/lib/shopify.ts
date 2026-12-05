import "server-only";

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-10";

export function shopifyConfigured() {
  return Boolean(domain && token);
}

type GraphQLResponse<T> = { data?: T; errors?: { message: string }[] };

// Always a fresh request. Product and price reads are cached one level up, in getStore().
export async function storefront<T>(query: string, variables: Record<string, unknown>): Promise<T> {
  if (!domain || !token) throw new Error("Shopify is not configured");

  const res = await fetch(`https://${domain}/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Shopify responded ${res.status}`);
  const json = (await res.json()) as GraphQLResponse<T>;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new Error("Shopify returned no data");
  return json.data;
}

export type CartLineInput = {
  merchandiseId: string;
  quantity: number;
  attributes: { key: string; value: string }[];
};

const CART_CREATE = /* GraphQL */ `
  mutation CartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { checkoutUrl }
      userErrors { field message }
    }
  }
`;

type CartCreateResult = {
  cartCreate: {
    cart: { checkoutUrl: string } | null;
    userErrors: { field: string[] | null; message: string }[];
  };
};

export async function createCheckout(
  lines: CartLineInput[],
  attributes: { key: string; value: string }[],
  note?: string,
) {
  const data = await storefront<CartCreateResult>(CART_CREATE, {
    input: { lines, attributes, note: note || undefined, buyerIdentity: { countryCode: "SE" } },
  });
  const { cart, userErrors } = data.cartCreate;
  if (userErrors.length) throw new Error(userErrors.map((e) => e.message).join("; "));
  if (!cart) throw new Error("Shopify did not return a cart");
  return cart.checkoutUrl;
}
