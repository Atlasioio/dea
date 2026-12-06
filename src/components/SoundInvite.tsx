"use client";

import { useEffect, useState } from "react";
import { useSound } from "@/lib/sound";

// When the browser won't let the sea play on its own (a fresh load or a reload, before any tap),
// a small note appears under the speaker. It shows on every load, on every page, and stays until
// the sea plays (any tap anywhere starts it) or "Not now" is pressed, which keeps the sea quiet until the next reload.
export function SoundInvite({ ready = true, delay = 1200 }: { ready?: boolean; delay?: number }) {
  const { wanted, playing, blocked, toggle, mute } = useSound();
  const [show, setShow] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; caret: number } | null>(null);

  useEffect(() => {
    if (!ready || !blocked || playing || !wanted || dismissed) return;
    const place = () => {
      const el = document.querySelector(".site-nav .sound-toggle .sound-icon");
      if (!el) return;
      const r = el.getBoundingClientRect();
      // the note opens to the right of the speaker, stays on screen, and its arrow points at the speaker
      const cx = r.left + r.width / 2;
      const width = 232;
      const left = Math.round(Math.max(12, Math.min(cx - 34, window.innerWidth - width - 12)));
      setPos({ top: r.bottom + 12, left, caret: Math.round(cx - left - 5) });
    };
    const open = window.setTimeout(() => {
      place();
      setShow(true);
    }, delay);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("resize", place);
      window.clearTimeout(open);
    };
  }, [ready, blocked, playing, wanted, dismissed, delay]);

  const visible = show && wanted && blocked && !playing && !dismissed;
  if (!pos) return null;
  return (
    <div className="sound-invite" data-show={visible || undefined} style={{ top: pos.top, left: pos.left, ["--caret" as string]: `${pos.caret}px` }} aria-hidden={!visible}>
      <button type="button" className="sound-invite-btn" onClick={toggle} tabIndex={visible ? 0 : -1}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" fill="currentColor" fillOpacity=".12" />
          <path d="M14.6 9.6a3.4 3.4 0 0 1 0 4.8" />
          <path d="M17.2 7.2a6.8 6.8 0 0 1 0 9.6" />
        </svg>
        Hear the sea
      </button>
      <button type="button" className="sound-invite-x" aria-label="Not now" onClick={() => {
          setDismissed(true);
          mute();
        }} tabIndex={visible ? 0 : -1}>
        <svg viewBox="0 0 14 14" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
      </button>
    </div>
  );
}
