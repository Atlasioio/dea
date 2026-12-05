"use client";

import { useActionState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";

const initial: WaitlistState = { status: "idle" };

// "Letters from the atelier": the footer's newsletter sign-up.
export function NewsletterForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  if (state.status === "done") {
    return (
      <p className="news-done" role="status">
        {state.returning ? "You’re already on the list. Thank you." : "Thank you. Our next letter will find you."}
      </p>
    );
  }

  return (
    <form action={action} className="news" noValidate>
      <label htmlFor="news-email" className="sr-only">
        Your email
      </label>
      <div className="news-row">
        <input
          id="news-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Your email"
          defaultValue={state.status === "error" ? state.email : ""}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? "news-error" : undefined}
          required
        />
        <button type="submit" className="btn-dea news-btn" disabled={pending}>
          {pending ? "…" : "Subscribe"}
        </button>
      </div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <input type="hidden" name="list" value="newsletter" />
      {state.status === "error" && (
        <p id="news-error" className="news-error" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}
