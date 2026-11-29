"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SITE } from "@/config/site";
import { EMBLEMS } from "@/lib/catalog";

const STEP_MS = 6000; // how long each emblem stays before the next one
const TICK_MS = 100;
const LAUNCH = new Date(SITE.launchAt).getTime();

const pad = (n: number) => String(n).padStart(2, "0");
const nameOf = (symbolShort: string, country: string) => {
  const animal = symbolShort.replace(/^the\s+/i, "");
  return `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${country}`;
};

// The launching-soon hero: a slow loop through the emblems that holds while
// you hover (or tap) one, a countdown to the launch, and one clear action.
export function LaunchHero() {
  const [{ index, progress }, setLoop] = useState({ index: 0, progress: 0 });
  const [hover, setHover] = useState(-1);
  const [chosen, setChosen] = useState(-1);
  // Read the clock only in the browser; the page itself is prerendered.
  const [now, setNow] = useState<number | null>(null);

  const shown = hover >= 0 ? hover : chosen >= 0 ? chosen : index;
  const looping = hover < 0 && chosen < 0;

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(Date.now());
      if (!looping) return;
      setLoop(({ index: i, progress: p }) => {
        const next = p + TICK_MS / STEP_MS;
        return next >= 1 ? { index: (i + 1) % EMBLEMS.length, progress: 0 } : { index: i, progress: next };
      });
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [looping]);

  const left = now === null ? null : Math.max(0, LAUNCH - now);
  const part = (fn: (ms: number) => string) => (left === null ? "–" : fn(left));
  const countdown = [
    { value: part((ms) => String(Math.floor(ms / 864e5))), label: "Days" },
    { value: part((ms) => pad(Math.floor(ms / 36e5) % 24)), label: "Hours" },
    { value: part((ms) => pad(Math.floor(ms / 6e4) % 60)), label: "Minutes" },
    { value: part((ms) => pad(Math.floor(ms / 1e3) % 60)), label: "Seconds" },
  ];

  const current = EMBLEMS[shown];
  const fill = (i: number) => (i !== shown ? 0 : looping ? progress : 1);

  // When the pointer leaves, carry on from the emblem it was resting on.
  const release = () => {
    if (hover >= 0) setLoop({ index: hover, progress: 0 });
    setHover(-1);
  };
  const pick = (i: number) => {
    setChosen((c) => (c === i ? -1 : i));
    setLoop({ index: i, progress: 0 });
  };

  return (
    <main className="launch">
      <section className="launch-copy">
        <span className="launch-wordmark">DEA</span>

        <div className="launch-hero">
          <span className="launch-label launch-gold">Launching {SITE.launchLabel}</span>
          <h1 className="launch-display">
            Every place
            <br />
            has an emblem.
            <br />
            <em>Which is yours?</em>
          </h1>
          <p className="launch-body">
            Emblems of places around the world, folded into 18k gold, with a hidden line inside that only you will
            read.
          </p>
          <Link href={SITE.reserveHref} className="launch-cta">
            <span className="launch-label">Reserve my ring</span>
            <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M0 5h16M12 1l4 4-4 4" />
            </svg>
          </Link>
        </div>

        <div className="launch-count">
          <span className="launch-label launch-muted">Doors open in</span>
          <div className="launch-count-row" role="timer" aria-label={`Launching ${SITE.launchLabel}`}>
            {countdown.map((c) => (
              <div key={c.label}>
                <div className="launch-num">{c.value}</div>
                <div className="launch-small">{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="launch-media" aria-label="The emblems" onMouseLeave={release}>
        <div className="launch-photo" onMouseEnter={() => setHover(shown)}>
          {EMBLEMS.map((e, i) => (
            <Image
              key={e.slug}
              src={e.images.origami!}
              alt={`${nameOf(e.symbolShort, e.country)}, an 18k gold ring`}
              fill
              priority={i === 0}
              sizes="(max-width: 900px) 100vw, 50vw"
              className="launch-img"
              data-active={i === shown}
            />
          ))}
        </div>

        <div className="launch-tabs">
          {EMBLEMS.map((e, i) => (
            <button
              key={e.slug}
              type="button"
              className="launch-tab"
              data-active={i === shown}
              aria-pressed={i === chosen}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onBlur={release}
              onClick={() => pick(i)}
            >
              <span className="launch-tab-track">
                <span className="launch-tab-fill" style={{ transform: `scaleX(${fill(i)})` }} />
              </span>
              {e.country}
            </button>
          ))}
        </div>

        <div className="launch-caption" aria-live="polite">
          <span className="launch-label launch-ink2">
            N° {pad(shown + 1)} · <span className="launch-native">{current.native}</span>
          </span>
          <span className="launch-heading">{nameOf(current.symbolShort, current.country)}</span>
          <span className="launch-small launch-ink2">{current.caption}</span>
        </div>
      </section>
    </main>
  );
}
