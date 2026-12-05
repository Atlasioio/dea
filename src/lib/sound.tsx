"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

// The sound of the sea, shared by the whole site so it keeps playing as you browse.
// It is on whenever the site is opened or reloaded. Browsers only let a page make sound once the
// visitor has clicked, tapped or pressed a key, so until then it is "on" but waiting, and starts on
// that first touch (including a tap on the sound button itself). Turning it off holds until a reload.
// It plays fully on the home page and more softly on the others.

const SRC = "/sea/sea-ambience-v2.mp3";
const HOME = 0.5;
const INNER = 0.22;
// full sound by the sea itself: the home page and the coming-soon page
const loud = (p: string) => p === "/" || p === "/coming-soon";
const UNLOCK = ["pointerdown", "keydown", "touchend", "click"] as const;

type Sound = { wanted: boolean; playing: boolean; toggle: () => void };
const Ctx = createContext<Sound>({ wanted: true, playing: false, toggle: () => {} });
export const useSound = () => useContext(Ctx);

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const wantedRef = useRef(true);
  const [wanted, setWanted] = useState(true);
  const [playing, setPlaying] = useState(false);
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

  const unlock = useRef<() => void>(() => {});
  const listen = (on: boolean) =>
    UNLOCK.forEach((ev) => (on ? window.addEventListener : window.removeEventListener)(ev, unlock.current, true));

  const start = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.volume = 0;
    a.play().then(
      () => {
        listen(false);
        setPlaying(true);
        ramp(level.current, 2400);
      },
      () => listen(true), // blocked until the first interaction: try again then
    );
     
  }, [ramp]);

  useEffect(() => {
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    audio.current = a;
    unlock.current = () => {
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

  return <Ctx.Provider value={{ wanted, playing, toggle }}>{children}</Ctx.Provider>;
}
