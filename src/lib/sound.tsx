"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// The sound of the sea, shared by the whole site so it keeps playing as you browse.
// It is on whenever the site is opened or reloaded: it always tries to play straight away. Most browsers
// only let a fresh page make sound once the visitor has clicked, tapped or pressed a key (Chrome sometimes
// allows it on sites people visit often), so when the browser says no it stays "on" but waiting, a small
// "Hear the sea" note appears, and the sound starts on the first touch anywhere. Turning it off holds until a reload.
// It plays fully on the home page and more softly on the others.

const SRC = "/sea/sea-ambience-v2.mp3";
const HOME = 0.5;
const INNER = 0.22;
// full sound by the sea itself: the home page and the coming-soon page
const loud = (p: string) => p === "/" || p === "/coming-soon";
const UNLOCK = ["pointerdown", "keydown", "touchend", "click"] as const;

// blocked: the browser said no to sound on this load, so it needs one tap (the "Hear the sea" note says so)
type Sound = { wanted: boolean; playing: boolean; blocked: boolean; toggle: () => void; mute: () => void };
const Ctx = createContext<Sound>({ wanted: true, playing: false, blocked: false, toggle: () => {}, mute: () => {} });
export const useSound = () => useContext(Ctx);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const wantedRef = useRef(true);
  const [wanted, setWanted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const level = useRef(loud(path) ? HOME : INNER);

  const ramp = useCallback((to: number, ms: number, done?: () => void) => {
    const a = audio.current;
    if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume, t0 = performance.now();
    const step = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / ms));
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fade.current = requestAnimationFrame(step);
      else done?.();
    };
    fade.current = requestAnimationFrame(step);
  }, []);

  const unlock = useRef<(e?: Event) => void>(() => {});
  const listen = (on: boolean) =>
    UNLOCK.forEach((ev) => (on ? window.addEventListener : window.removeEventListener)(ev, unlock.current, true));

  const start = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.volume = 0;
    a.play().then(
      () => {
        listen(false);
        setBlocked(false);
        setPlaying(true);
        ramp(level.current, 2400);
      },
      (err: unknown) => {
        // blocked until the first interaction: try again then
        if (err instanceof DOMException && err.name === "NotAllowedError") setBlocked(true);
        listen(true);
      },
    );
     
  }, [ramp]);

  useEffect(() => {
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    audio.current = a;
    unlock.current = (e?: Event) => {
      // "Not now" on the note is the one tap that shouldn't start the sea
      if (e?.target instanceof Element && e.target.closest(".sound-invite-x")) return;
      listen(false);
      if (wantedRef.current) start();
    };
    start();
    return () => {
      listen(false);
      cancelAnimationFrame(fade.current);
      a.pause();
      a.src = "";
      audio.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // louder by the sea on the home page, softer while shopping
  useEffect(() => {
    level.current = loud(path) ? HOME : INNER;
    if (playing) ramp(level.current, 1200);
  }, [path, playing, ramp]);

  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (wanted && !playing) {
      // "on" but still waiting for the browser: this tap is the one that starts it
      start();
      return;
    }
    if (wanted) {
      wantedRef.current = false;
      setWanted(false);
      setPlaying(false);
      listen(false);
      ramp(0, 600, () => a.pause());
    } else {
      wantedRef.current = true;
      setWanted(true);
      start();
    }
     
  }, [wanted, playing, start, ramp]);

  // "Not now": quiet until a reload, or until the speaker is tapped
  const mute = useCallback(() => {
    wantedRef.current = false;
    setWanted(false);
    listen(false);
  }, []);

  return <Ctx.Provider value={{ wanted, playing, blocked, toggle, mute }}>{children}</Ctx.Provider>;
}
