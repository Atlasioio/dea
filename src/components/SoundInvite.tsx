"use client";

import { useEffect, useState } from "react";
import { useSound } from "@/lib/sound";

const KEY = "dea.sound-invite-closed";
const LIFE = 9000;

// Whenever the home page opens and the sea is not yet playing, a small note appears under the speaker,
// inviting them to hear it. Any tap starts the sound anyway; the note just says it out loud.
// It goes once the sea plays, after a few seconds, or when closed (then not again until the browser is reopened).
export function SoundInvite({ ready }: { ready: boolean }) {
  const { wanted, playing, toggle } = useSound();
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number; caret: number } | null>(null);

  useEffect(() => {
    if (!ready || playing || !wanted) return;
    let closed = false;
    try {
      closed = sessionStorage.getItem(KEY) === "1";
    } catch {}
    if (closed) return;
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
    }, 300);
    window.addEventListener("resize", place);
    const t = window.setTimeout(() => setShow(false), LIFE + 300);
    return () => {
      window.removeEventListener("resize", place);
      window.clearTimeout(open);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const visible = show && wanted && !playing;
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
          setShow(false);
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
        }} tabIndex={visible ? 0 : -1}>
        <svg viewBox="0 0 14 14" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
      </button>
    </div>
  );
}
