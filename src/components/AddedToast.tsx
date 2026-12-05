"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { formatSek, type Emblem } from "@/lib/catalog";
import { usePrices } from "@/lib/store-context";
import { PRINT, getPainting } from "@/lib/paintings";

const LIFE = 10000; // ms before it leaves on its own (paused while hovered or focused)

// Shown after a ring goes in the bag: a confirmation, and the painting of the same sea as a print.
export function AddedToast({ emblem, ringName, onClose }: { emblem: Emblem; ringName: string; onClose: () => void }) {
  const printPrice = usePrices().print;
  const { items, add } = useCart();
  const painting = getPainting(emblem.slug);
  const hasPrint = items.some((i) => i.kind === "print" && i.emblem === emblem.slug);
  const [printAdded, setPrintAdded] = useState(false);
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const left = useRef(LIFE);

  useEffect(() => {
    if (paused || leaving) return;
    const start = performance.now();
    const id = window.setTimeout(() => setLeaving(true), left.current);
    return () => {
      window.clearTimeout(id);
      left.current = Math.max(0, left.current - (performance.now() - start));
    };
  }, [paused, leaving]);

  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(onClose, 280);
    return () => window.clearTimeout(id);
  }, [leaving, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLeaving(true);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      className="toast"
      data-leaving={leaving || undefined}
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="toast-head">
        <span className="toast-tick" aria-hidden="true">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span className="toast-title">Added to your bag</span>
        <button type="button" className="toast-close" aria-label="Close" onClick={() => setLeaving(true)}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
        </button>
      </div>
      <p className="toast-ring">{ringName}</p>

      {painting && !hasPrint && !printAdded && (
        <div className="toast-offer">
          <span className="frame frame-xs">
            <Image src={painting.image} alt={`${painting.title}, painted by hand in oil`} width={240} height={160} />
          </span>
          <div className="toast-offer-copy">
            <span className="toast-kicker">Its sea, for your wall</span>
            <span className="toast-offer-title">{painting.title}</span>
            <span className="toast-small">Signed print, {PRINT.size}</span>
          </div>
        </div>
      )}
      {printAdded && <p className="toast-small toast-done">{painting?.title} print added too.</p>}

      <div className="toast-actions">
        {painting && !hasPrint && !printAdded ? (
          <button
            type="button"
            className="btn-dea toast-btn"
            onClick={() => {
              add({ kind: "print", emblem: emblem.slug, priceSek: printPrice });
              setPrintAdded(true);
            }}
          >
            Add the print · {formatSek(printPrice)}
          </button>
        ) : (
          <Link href="/bag" className="btn-dea toast-btn">
            View bag
          </Link>
        )}
        {painting && !hasPrint && !printAdded && (
          <Link href="/bag" className="icon-btn toast-bag" aria-label="View bag">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
              <path d="M5.5 8.5h13l-1 11.5h-11z" />
              <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" strokeLinecap="round" />
            </svg>
          </Link>
        )}
      </div>
      <span className="toast-timer" style={{ animationPlayState: paused || leaving ? "paused" : "running", animationDuration: `${LIFE}ms` }} />
    </div>
  );
}
