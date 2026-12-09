"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// The About painting as a postcard from home. It leans toward the pointer, and a tap (or Enter)
// turns it over with a soft, springy flip: on the back, a few lines by hand, a stamp and a postmark.
export function Postcard() {
  const [flipped, setFlipped] = useState(false);
  const [touched, setTouched] = useState(false);
  const tilt = useRef<HTMLSpanElement>(null);

  const lean = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse" || !tilt.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    tilt.current.style.setProperty("--ry", `${x * 10}deg`);
    tilt.current.style.setProperty("--rx", `${-y * 8}deg`);
  };
  const rest = () => {
    tilt.current?.style.setProperty("--ry", "0deg");
    tilt.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <button
      type="button"
      className="pc"
      data-flipped={flipped || undefined}
      data-touched={touched || undefined}
      aria-pressed={flipped}
      aria-label={flipped ? "Turn the postcard back to the painting" : "Turn the postcard over"}
      onClick={() => {
        setTouched(true);
        setFlipped((f) => !f);
      }}
      onPointerMove={lean}
      onPointerLeave={rest}
    >
      <span className="pc-tilt" ref={tilt}>
        <span className="pc-turn">
          <span className="pc-face pc-front">
            <Image
              src="/about/cliffs.jpg"
              alt="A woman sitting on the cliffs above the Ionian Sea, looking out across the water, painted in oil"
              width={1024}
              height={1280}
              sizes="(max-width: 900px) 80vw, 440px"
              priority
            />
            <span className="pc-note">Home, by the sea</span>
            <span className="pc-hint" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12a8 8 0 1 1-2.34-5.66" />
                <path d="M20 4v5h-5" />
              </svg>
            </span>
          </span>

          <span className="pc-face pc-back" aria-hidden={!flipped}>
            <span className="pc-head">Postcard</span>
            <span className="pc-message">
              Wherever you are now, a little of home can go with you.
              <br />
              Every ring carries its own sea, painted by hand and kept in gold.
              <span className="pc-sign">
                With love,
                <br />
                Dea Jewellery
              </span>
              <span className="pc-ps">P.S. Kështu e ka jeta.</span>
            </span>
            <span className="pc-right">
              <span className="pc-stamp">
                <Image src="/about/cliffs.jpg" alt="" width={1024} height={1280} sizes="80px" />
              </span>
              <span className="pc-mark">
                Shqipëria
                <br />
                ·
                <br />
                Ionian Sea
              </span>
              <span className="pc-to">
                <span>To everyone</span>
                <span>far from home</span>
                <span />
              </span>
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}
