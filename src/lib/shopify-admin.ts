import "server-only";

// Shopify Admin API, used for the newsletter and waitlist: each sign-up becomes a
// Shopify customer tagged "waitlist" who has agreed to email marketing,
// so you can email them from Shopify Email when the doors open.

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-10";
// Either a fixed token (older custom apps), or the Client ID + secret of an app made in
// Shopify's Dev Dashboard, which we swap for a token that lasts a day (see SHOP-SETUP.md).
const fixedToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const clientId = process.env.SHOPIFY_CLIENT_ID;
const clientSecret = process.env.SHOPIFY_CLIENT_SECRET;

export function adminConfigured() {
  return Boolean(domain && (fixedToken || (clientId && clientSecret)));
}

let held: { token: string; until: number } | null = null;

export async function adminToken(): Promise<string> {
  if (fixedToken) return fixedToken;
  if (!domain || !clientId || !clientSecret) throw new Error("Shopify Admin API is not configured");
  if (held && held.until > Date.now()) return held.token;
  const res = await fetch(`https://${domain}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: clientId, client_secret: clientSecret }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Shopify refused the app credentials (${res.status})`);
  const json = (await res.json()) as { access_token: string; expires_in?: number };
  // renew an hour early
  held = { token: json.access_token, until: Date.now() + ((json.expires_in ?? 86399) - 3600) * 1000 };
  return held.token;
}

const CUSTOMER_CREATE = /* GraphQL */ `
  mutation WaitlistCustomer($input: CustomerInput!) {
    customerCreate(input: $input) {
      customer { id }
      userErrors { field message }
    }
  }
`;

type Result = {
  data?: {
    customerCreate: { customer: { id: string } | null; userErrors: { field: string[] | null; message: string }[] };
  };
  errors?: { message: string }[];
};

export type WaitlistOutcome = "created" | "exists";

export async function addToWaitlist(email: string, tags: string[]): Promise<WaitlistOutcome> {
  if (!adminConfigured()) throw new Error("Shopify Admin API is not configured");
  const token = await adminToken();

  const res = await fetch(`https://${domain}/admin/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({
      query: CUSTOMER_CREATE,
      variables: {
        input: {
          email,
          tags: tags.includes("newsletter") ? tags : ["waitlist", ...tags],
          emailMarketingConsent: { marketingState: "SUBSCRIBED", marketingOptInLevel: "SINGLE_OPT_IN" },
        },
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Shopify responded ${res.status}`);
  const json = (await res.json()) as Result;
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join("; "));
  const errors = json.data?.customerCreate.userErrors ?? [];
  if (errors.some((e) => /taken|already/i.test(e.message))) return "exists";
  if (errors.length) throw new Error(errors.map((e) => e.message).join("; "));
  return "created";
}
