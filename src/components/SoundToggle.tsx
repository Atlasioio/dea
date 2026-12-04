"use client";

import { useEffect, useRef, useState } from "react";
import { visit } from "@/lib/visit";

const SRC = "/sea/sea-ambience-v2.mp3";
const VOLUME = 0.5;

// The sea, playing softly on the home page: waves, gulls and a little wind.
// It is on whenever the page is opened or reloaded. Browsers only let a page make sound
// once the visitor has clicked, tapped or pressed a key, so until then it is "on" but waiting,
// and it starts on that first touch. Turning it off holds while browsing, until a reload.
const UNLOCK = ["pointerdown", "keydown", "touchend", "click"] as const;

export function SoundToggle() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fade = useRef(0);
  const [wanted, setWanted] = useState(() => !visit.soundOff);
  const [playing, setPlaying] = useState(false);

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

  const unlock = useRef<(e: Event) => void>(() => {});
  const stopListening = () => UNLOCK.forEach((ev) => window.removeEventListener(ev, unlock.current, true));

  const start = () => {
    const a = audio.current;
    if (!a) return;
    a.volume = 0;
    a.play().then(
      () => {
        stopListening();
        setPlaying(true);
        ramp(VOLUME, 2400);
      },
      () => {
        // blocked until the first interaction: try again then
        UNLOCK.forEach((ev) => window.addEventListener(ev, unlock.current, true));
      },
    );
  };

  useEffect(() => {
    const a = new Audio(SRC);
    a.loop = true;
    a.preload = "auto";
    audio.current = a;
    unlock.current = (e: Event) => {
      // a press on the toggle itself is handled by the toggle
      if ((e.target as Element | null)?.closest?.(".sound-toggle")) return;
      stopListening();
      start();
    };
    if (!visit.soundOff) start();
    return () => {
      stopListening();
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
    if (wanted) {
      setWanted(false);
      setPlaying(false);
      visit.soundOff = true;
      stopListening();
      ramp(0, 600, () => a.pause());
    } else {
      setWanted(true);
      visit.soundOff = false;
      start();
    }
  };

  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={wanted || undefined}
      data-playing={playing || undefined}
      aria-pressed={wanted}
      aria-label={wanted ? "Sound of the sea: on. Turn off" : "Sound of the sea: off. Turn on"}
      onClick={toggle}
    >
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="sound-word">{wanted ? "Sound on" : "Sound off"}</span>
    </button>
  );
}
