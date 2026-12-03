"use client";

import { useEffect, useRef, useState } from "react";

const SRC = "/sea/sea-ambience-v2.mp3";
const VOLUME = 0.5;
const PREF = "dea-sound";

// The sea, playing softly on the home page: waves, gulls and a little wind.
// Browsers only allow sound after the visitor has interacted with the page, so if
// autoplay is blocked it starts on the first click, tap or key press instead.
export function SoundToggle() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const [on, setOn] = useState(false);

  const ramp = (to: number, ms: number, done?: () => void) => {
    const a = audio.current;
    if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume, start = performance.now();
    const step = (now: number) => {
      // the frame time can be a hair earlier than `start`, so keep k (and the volume) within 0..1
      const k = Math.max(0, Math.min(1, (now - start) / ms));
      a.volume = Math.max(0, Math.min(1, from + (to - from) * k));
      if (k < 1) fade.current = requestAnimationFrame(step);
      else done?.();
    };
    fade.current = requestAnimationFrame(step);
  };

  const start = () => {
    const a = audio.current;
    if (!a) return Promise.resolve(false);
    a.volume = 0;
    return a.play().then(
      () => {
        setOn(true);
        ramp(VOLUME, 2400);
        return true;
      },
      () => false,
    );
  };

  useEffect(() => {
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    audio.current = a;

    let wanted = true;
    try {
      wanted = window.localStorage.getItem(PREF) !== "off";
    } catch {
      // no storage: default to sound on
    }

    const events = ["pointerdown", "keydown", "touchend"] as const;
    const onFirst = (e: Event) => {
      // a press on the toggle itself is handled by the toggle
      if ((e.target as Element | null)?.closest?.(".sound-toggle")) return;
      events.forEach((ev) => window.removeEventListener(ev, onFirst));
      start();
    };

    if (wanted) {
      start().then((ok) => {
        if (!ok) events.forEach((ev) => window.addEventListener(ev, onFirst));
      });
    }

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onFirst));
      cancelAnimationFrame(fade.current);
      a.pause();
      a.src = "";
      audio.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (on) {
      setOn(false);
      ramp(0, 600, () => a.pause());
      try { window.localStorage.setItem(PREF, "off"); } catch {}
    } else {
      start();
      try { window.localStorage.setItem(PREF, "on"); } catch {}
    }
  };

  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={on || undefined}
      aria-pressed={on}
      aria-label={on ? "Sound of the sea: on. Turn off" : "Sound of the sea: off. Turn on"}
      onClick={toggle}
    >
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-word">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
