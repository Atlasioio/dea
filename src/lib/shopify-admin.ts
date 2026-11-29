import "server-only";

// Shopify Admin API, used only for the waitlist: each sign-up becomes a
// Shopify customer tagged "waitlist" who has agreed to email marketing,
// so you can email them from Shopify Email when the doors open.

const domain = process.env.SHOPIFY_STORE_DOMAIN;
const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const apiVersion = process.env.SHOPIFY_API_VERSION ?? "2026-10";

export function adminConfigured() {
  return Boolean(domain && token);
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
  if (!domain || !token) throw new Error("Shopify Admin API is not configured");

  const res = await fetch(`https://${domain}/admin/api/${apiVersion}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({
      query: CUSTOMER_CREATE,
      variables: {
        input: {
          email,
          tags: ["waitlist", ...tags],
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
