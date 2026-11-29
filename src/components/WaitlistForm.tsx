"use client";

import { useActionState, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";
import { EMBLEMS } from "@/lib/catalog";

const initial: WaitlistState = { status: "idle" };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initial);
  const [emblem, setEmblem] = useState("");

  if (state.status === "done") {
    return (
      <div className="waitlist-done" role="status">
        <span className="serif" style={{ fontSize: 34, lineHeight: 1.1 }}>
          {state.returning ? "You’re already on the list." : "You’re on the list."}
        </span>
        <span className="prose">We’ll write once, when the doors open, so you can choose your emblem first.</span>
      </div>
    );
  }

  return (
    <form action={action} className="waitlist" id="waitlist" noValidate>
      <label htmlFor="wl-email" className="label">
        Join the waitlist for first access
      </label>
      <div className="waitlist-row">
        <input
          id="wl-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="Your email"
          defaultValue={state.status === "error" ? state.email : ""}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? "wl-error" : "wl-note"}
          required
        />
        <button type="submit" className="btn btn-primary waitlist-btn" disabled={pending}>
          {pending ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      {/* Honeypot for bots, hidden from people and screen readers */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <input type="hidden" name="emblem" value={emblem} />
      {state.status === "error" ? (
        <p id="wl-error" className="notice notice-error" role="alert" style={{ margin: 0 }}>
          {state.message}
        </p>
      ) : (
        <p id="wl-note" className="muted" style={{ margin: 0, fontSize: 13 }}>
          One email when we open. Nothing else, ever.
        </p>
      )}
      <fieldset className="waitlist-emblems">
        <legend className="muted">Which emblem is yours? (optional)</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {EMBLEMS.map((g) => (
            <button
              key={g.slug}
              type="button"
              className="chip chip-sm"
              aria-pressed={emblem === g.slug}
              onClick={() => setEmblem(emblem === g.slug ? "" : g.slug)}
            >
              {g.native}
            </button>
          ))}
        </div>
      </fieldset>
    </form>
  );
}
