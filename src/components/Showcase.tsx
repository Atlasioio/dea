"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { GUARDIANS } from "@/lib/catalog";

const INTERVAL = 4200;

// A slow, quiet slideshow of the six guardians. Pauses on hover and for
// people who prefer reduced motion; the ticks let anyone step through it.
export function Showcase() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % GUARDIANS.length), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, paused]);

  const current = GUARDIANS[index];

  return (
    <section
      className="showcase"
      aria-roledescription="carousel"
      aria-label="The six guardians"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {GUARDIANS.map((g, i) => (
        <div key={g.slug} className="showcase-slide" data-active={i === index} aria-hidden={i !== index}>
          <Image
            src={g.images.origami!}
            alt={`${g.symbol} ring in 18k gold, the guardian of ${g.country}`}
            fill
            priority={i === 0}
            sizes="(max-width: 900px) 100vw, 55vw"
          />
        </div>
      ))}
      <div className="showcase-caption" aria-live="polite">
        <span className="serif italic showcase-native">{current.native}</span>
        <span className="label">
          {current.symbol} · {current.country}
        </span>
      </div>
      <div className="showcase-ticks">
        {GUARDIANS.map((g, i) => (
          <button
            key={g.slug}
            className="showcase-tick"
            aria-label={`Show ${g.country}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          >
            <span data-active={i === index} style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: paused ? "paused" : "running" }} />
          </button>
        ))}
      </div>
    </section>
  );
}
