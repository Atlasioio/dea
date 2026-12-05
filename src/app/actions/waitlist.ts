"use server";

import { EMBLEMS } from "@/lib/catalog";
import { commerce } from "@/lib/commerce";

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

  const shop = commerce();
  if (!shop.canSubscribe) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[newsletter] No shop connected yet; would save", email, tags);
      return { status: "done", returning: false };
    }
    return { status: "error", message: "Our letters open soon. Please try again in a little while.", email };
  }

  try {
    const outcome = await shop.subscribe(email, tags);
    return { status: "done", returning: outcome === "exists" };
  } catch (err) {
    console.error("[newsletter] couldn’t save sign-up", err);
    return { status: "error", message: "Something went wrong on our side. Please try again in a moment.", email };
  }
}
