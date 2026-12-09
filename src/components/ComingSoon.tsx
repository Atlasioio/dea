"use client";

import { useEffect, useState } from "react";
import { Instagram, TikTok } from "./Footer";
import { NewsletterForm } from "@/components/NewsletterForm";
import { SoundToggle } from "@/components/SoundToggle";
import { SITE } from "@/config/site";
import { SEAS, seaArt } from "@/lib/seas";
import { useSound } from "@/lib/sound";
import { usePrices } from "@/lib/store-context";

// The full-screen "coming soon" experience: the painted seas drift past one after another,
// with the sound of the sea. Browsers only allow sound after a tap, so it opens on a quiet
// first screen with one button; that tap starts the sound and the voyage.
// Turned on with COMING_SOON=true (see next.config.ts and the handover guide).

const ORDER = ["albania", "sweden", "spain", "italy", "china", "japan"].filter((s) => SEAS[s]);
const EVERY = 9000; // how long each sea stays before the next one drifts in
const LINES = ["Every place has a sea.", "And every sea, a story."];

type Stage = "gate" | "line0" | "line1" | "open";

export function ComingSoon() {
  const { wanted, playing, toggle } = useSound();
  const { canSubscribe } = usePrices();
  const [stage, setStage] = useState<Stage>("gate");
  const [sea, setSea] = useState(0);
  const [notify, setNotify] = useState(false);
  const [days, setDays] = useState<number | null>(null);

  // the seas keep turning, behind the first screen too
  useEffect(() => {
    const id = setInterval(() => setSea((i) => (i + 1) % ORDER.length), EVERY);
    return () => clearInterval(id);
  }, []);

  // the words arrive one at a time after entering
  useEffect(() => {
    if (stage === "gate" || stage === "open") return;
    const next: Stage = stage === "line0" ? "line1" : "open";
    const id = setTimeout(() => setStage(next), 3800);
    return () => clearTimeout(id);
  }, [stage]);

  const enter = () => {
    // this tap is what lets the browser play the sea
    if (!(wanted && playing)) toggle();
    const left = Math.ceil((Date.parse(SITE.launchAt) - Date.now()) / 864e5);
    setDays(left > 0 ? left : null);
    setStage("line0");
  };

  const slug = ORDER[sea];
  const place = SEAS[slug];

  return (
    <main className="cs" data-stage={stage}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="cs-tide" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.02" numOctaves={2} seed={3}>
            <animate attributeName="baseFrequency" dur="16s" values="0.004 0.02;0.005 0.026;0.004 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={10} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <div className="cs-seas" aria-hidden="true">
        {ORDER.map((s, i) => {
          const art = seaArt(SEAS[s].file);
          return (
            <picture key={s} className="cs-sea" data-on={i === sea || undefined}>
              {s === "albania" && <source media="(max-aspect-ratio: 3/4)" srcSet="/sea/paint-al-tall.jpg" />}
              <img src={art.painting} alt="" />
            </picture>
          );
        })}
      </div>
      <div className="cs-shade" aria-hidden="true" />

      {stage === "gate" ? (
        <div className="cs-gate">
          <p className="cs-mark">Dea</p>
          <p className="cs-when">Opening {SITE.launchLabel}</p>
          <button type="button" className="cs-enter" onClick={enter}>
            Enter
          </button>
          <p className="cs-hint">Best with sound on</p>
        </div>
      ) : (
        <>
          <header className="cs-top">
            <span className="cs-mark-sm">Dea</span>
            <SoundToggle word={false} />
          </header>

          <div className="cs-words">
            {LINES.map((l, i) => (
              <p key={l} className="cs-line" data-on={stage === `line${i}` || undefined}>
                {l}
              </p>
            ))}
            <div className="cs-final" data-on={stage === "open" || undefined}>
              <h1 className="cs-title">Dea</h1>
              <p className="cs-sub">Every place has an emblem. Rings in 18k gold, each carrying one.</p>
              <p className="cs-when">
                Opening {SITE.launchLabel}
                {days ? <span className="cs-days">{days} days to go</span> : null}
              </p>
              {/* the way in, as clear as a button can be: /preview lets this browser see the whole site */}
              <a className="cs-enter cs-notify" href="/preview">
                Enter the site
              </a>
              {(SITE.social.instagram || SITE.social.tiktok) && (
                <div className="cs-social">
                  {SITE.social.instagram && (
                    <a href={SITE.social.instagram} className="cs-icon" target="_blank" rel="noreferrer" aria-label="Dea on Instagram">
                      <Instagram />
                    </a>
                  )}
                  {SITE.social.tiktok && (
                    <a href={SITE.social.tiktok} className="cs-icon" target="_blank" rel="noreferrer" aria-label="Dea on TikTok">
                      <TikTok />
                    </a>
                  )}
                </div>
              )}
              {canSubscribe &&
                (notify ? (
                  <div className="cs-news">
                    <NewsletterForm />
                  </div>
                ) : (
                  <button type="button" className="cs-skip" onClick={() => setNotify(true)}>
                    Tell me when it opens
                  </button>
                ))}
            </div>
          </div>

          <p className="cs-place" aria-live="polite">
            <span>{place.sea}</span>
            <span className="cs-coord">{place.coord}</span>
          </p>
        </>
      )}
    </main>
  );
}
