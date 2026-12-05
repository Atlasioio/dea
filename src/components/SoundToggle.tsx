"use client";

import { useSound } from "@/lib/sound";

// The sound of the sea: four small bars that sway while it plays. The word shows on the home page only.
export function SoundToggle({ word = true }: { word?: boolean }) {
  const { wanted, playing, toggle } = useSound();
  // "on" from the start; until the browser allows sound the bars wait still, and the first tap starts them
  const on = wanted;
  return (
    <button
      type="button"
      className="sound-toggle"
      data-on={on || undefined}
      data-playing={(wanted && playing) || undefined}
      aria-pressed={on}
      aria-label={!on ? "Sound of the sea: off. Turn on" : playing ? "Sound of the sea: on. Turn off" : "Play the sound of the sea"}
      onClick={toggle}
    >
      <svg className="sound-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5h3.2L11.5 6v12l-4.3-3.5H4z" fill="currentColor" fillOpacity=".12" />
        {on && playing ? (
          <>
            <path className="sound-wave w1" d="M14.6 9.6a3.4 3.4 0 0 1 0 4.8" />
            <path className="sound-wave w2" d="M17.2 7.2a6.8 6.8 0 0 1 0 9.6" />
          </>
        ) : (
          <path d="M15.5 9.5l5 5M20.5 9.5l-5 5" />
        )}
      </svg>
      {word && <span className="sound-word">{!on ? "Sound off" : playing ? "Sound on" : "Tap for sound"}</span>}
    </button>
  );
}
