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
      <span className="sound-bars" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </span>
      {word && <span className="sound-word">{!on ? "Sound off" : playing ? "Sound on" : "Tap for sound"}</span>}
    </button>
  );
}
