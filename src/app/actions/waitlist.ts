"use server";

import { EMBLEMS } from "@/lib/catalog";
import { addToWaitlist, adminConfigured } from "@/lib/shopify-admin";

export type WaitlistState =
  | { status: "idle" }
  | { status: "error"; message: string; email: string }
  | { status: "done"; returning: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function joinWaitlist(_prev: WaitlistState, formData: FormData): Promise<WaitlistState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const emblem = String(formData.get("emblem") ?? "");

  // Honeypot: real people never see or fill this field.
  if (formData.get("company")) return { status: "done", returning: false };

  if (!EMAIL.test(email)) {
    return { status: "error", message: "Please enter a valid email address.", email };
  }

  const tags = EMBLEMS.some((g) => g.slug === emblem) ? [`emblem-${emblem}`] : [];
  if (formData.get("list") === "newsletter") tags.push("newsletter");

  if (!adminConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[waitlist] Shopify not configured; would add", email, tags);
      return { status: "done", returning: false };
    }
    return { status: "error", message: "The waitlist isn’t open just yet. Please try again shortly.", email };
  }

  try {
    const outcome = await addToWaitlist(email, tags);
    return { status: "done", returning: outcome === "exists" };
  } catch (err) {
    console.error("[waitlist] Shopify error", err);
    return { status: "error", message: "Something went wrong on our side. Please try again in a moment.", email };
  }
}
