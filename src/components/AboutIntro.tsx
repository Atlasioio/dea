"use client";

import { useEffect, useState } from "react";

const KEY = "dea.about-intro";

// The first time About opens in a visit: the painting of the cliffs hangs framed on the paper,
// grows to fill the screen like the home page's opening, then dissolves into the page beneath.
export function AboutIntro({ src }: { src: string }) {
  const [phase, setPhase] = useState<"off" | "framed" | "grow" | "fade">("off");

  useEffect(() => {
    let seen = true;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
      sessionStorage.setItem(KEY, "1");
    } catch {}
    if (seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ts = [
      window.setTimeout(() => setPhase("framed"), 0),
      window.setTimeout(() => setPhase("grow"), 1000),
      window.setTimeout(() => setPhase("fade"), 2500),
      window.setTimeout(() => setPhase("off"), 3500),
    ];
    return () => ts.forEach(clearTimeout);
  }, []);

  if (phase === "off") return null;
  return (
    <div className="ab-intro" data-phase={phase} aria-hidden="true" onClick={() => setPhase("fade")}>
      <span className="ab-intro-frame" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ab-intro-art" src={src} alt="" />
    </div>
  );
}
