"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type React from "react";
import { SiteNav } from "@/components/SiteNav";
import { visit } from "@/lib/visit";
import { SoundToggle } from "@/components/SoundToggle";
import { SoundInvite } from "@/components/SoundInvite";
import { usePrices } from "@/lib/store-context";
import { SITE } from "@/config/site";
import { EMBLEMS, formatSek } from "@/lib/catalog";
import { SEAS, seaArt } from "@/lib/seas";

// Each place rests for a while: the painted sea, its water moving, gulls crossing.
// Then the painting turns, pane by pane like louvres, into the next place.
// The ring stays in one place throughout.
const LOOP = 12;
const TURN = 9.4; // the panes start turning
const TURN_LEN = LOOP - TURN;
const INTRO = 3.8; // first visit: framed painting -> full screen -> the page appears
const PLACES = EMBLEMS.filter((e) => SEAS[e.slug]).map((e) => {
  const s = SEAS[e.slug];
  const animal = e.symbolShort.replace(/^the\s+/i, "");
  return {
    ...e,
    ...s,
    ...seaArt(s.file),
    title: `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${e.country}`,
  };
});
const N = PLACES.length;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const smooth = (v: number) => v * v * (3 - 2 * v);

const Arrow = () => (
  <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M0 5h16M12 1l4 4-4 4" />
  </svg>
);

// A few distant birds, in only some of the paintings, each flock somewhere else in the sky.
// Positions are shares of the painting; they drift a little way and mostly glide.
// [x, y, size, drift (share of painting width, + is rightwards), flap phase]
type Bird = readonly [number, number, number, number, number];
// On phones: where in each painting the visible slice is centred, so the cliffs, Fuji or the evening star stay in view.
// On phones, a place can have a painting composed for a tall screen.
const TALL: Record<string, { src: string; water: string; ratio: number }> = {
  al: { src: "/sea/paint-al-tall.jpg", water: "/sea/water-al-tall.png", ratio: 864 / 1536 },
};
const FOCUS: Record<string, number> = { al: 0.44, se: 0.43, cn: 0.38, jp: 0.66, es: 0.37, it: 0.68 };

const FLOCKS: Record<string, readonly Bird[]> = {
  "al-tall": [[0.62, 0.17, 0.5, -0.06, 0], [0.7, 0.19, 0.4, -0.055, 1.9]],
  al: [[0.7, 0.355, 0.42, -0.07, 0], [0.735, 0.37, 0.34, -0.065, 1.9], [0.69, 0.385, 0.3, -0.072, 3.3]],
  es: [[0.79, 0.16, 0.4, 0.05, 0.7], [0.83, 0.185, 0.32, 0.046, 2.4]],
  it: [[0.77, 0.165, 0.44, 0.045, 1.2], [0.81, 0.19, 0.36, 0.04, 0.2], [0.745, 0.2, 0.3, 0.05, 2.8]],
};

function birdPath(flap: number) {
  // two tapered brush strokes: thick at the body, thin at the tips, which rise and fall with the flap
  const ty = 7 - 6.5 * flap, cy = 3 - 5 * flap;
  return (
    `M0 ${ty} Q 6 ${cy - 3.2}, 13 9.4 Q 7 ${cy - 0.6}, 0 ${ty} Z ` +
    `M26 ${ty + 0.6} Q 20 ${cy - 3}, 13 9.4 Q 19 ${cy - 0.4}, 26 ${ty + 0.6} Z ` +
    `M11.6 9.2 Q 13 11.4, 14.6 9.2 Z`
  );
}

const SIGNATURE =
  "M10 33 C 3 24, 9 5, 21 7 C 32 9, 24 29, 13 35 C 25 30, 31 15, 35 20 C 38 25, 34 31, 39 28 C 44 25, 46 17, 50 21 C 53 26, 50 31, 55 28 C 61 24, 62 13, 67 17 C 71 21, 65 32, 71 30 C 77 28, 81 10, 87 5 C 91 2, 88 23, 85 32 C 91 24, 97 21, 101 25 C 105 29, 109 24, 115 21 C 119 19, 121 22, 119 24 M 17 38 C 44 33, 85 36, 128 27";

export function Voyage({ variant = "home" }: { variant?: "home" | "soon" }) {
  const root = useRef<HTMLElement>(null);
  const hold = useRef(false);
  const introRef = useRef(0);
  const intro0 = useRef(true);
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const prices = usePrices();
  const [clock, setClock] = useState<{ i: number; t: number; to?: number; fast?: boolean }>({ i: 0, t: 0 });
  // phones: the row of places scrolls sideways, and keeps the current place in view
  const placesRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  // the frame opens towards the screen edge on whichever side has more places to scroll to
  const edges = () => {
    const row = placesRef.current, wrap = wrapRef.current;
    if (!row || !wrap) return;
    const max = row.scrollWidth - row.clientWidth;
    wrap.toggleAttribute("data-more-left", max > 2 && row.scrollLeft > 4);
    wrap.toggleAttribute("data-more-right", max > 2 && row.scrollLeft < max - 4);
  };
  // The first visit opens on Albania as a framed painting that grows to fill the screen.
  // The intro has its own clock, so Albania's own time only starts once it is done.
  const [intro, setIntro] = useState(0);
  const uid = useId().replace(/:/g, "");

  // Keep the Voyage at the top on refresh; give scroll memory back to the browser on other pages.
  useEffect(() => {
    if (variant !== "home") return;
    try { history.scrollRestoration = "manual"; } catch {}
    return () => { try { history.scrollRestoration = "auto"; } catch {} };
  }, [variant]);

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // plays on every load of the home page; coming back to it from another page skips it
    // a refresh or a first visit plays it; coming back to the home page from another page doesn't
    const seen = visit.leftHome;
    if (still || seen) introRef.current = INTRO;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const el = root.current;
      if (el) {
        const w = el.clientWidth, h = el.clientHeight;
        setSize((s) => (s.w === w && s.h === h ? s : { w, h }));
      }
      if (introRef.current < INTRO && !still) {
        introRef.current = Math.min(INTRO, introRef.current + dt);
        setIntro(introRef.current);
      } else if (introRef.current >= INTRO && intro0.current) {
        intro0.current = false;
        setIntro(INTRO);
      } else if (!still) {
        // hovering the list keeps the current place; a turn already under way still finishes
        setClock((c) => {
          const { i, t } = c;
          // a turn you asked for runs about twice as fast as the slow, timed one
          const step = c.fast && t >= TURN ? dt * 2.1 : dt;
          // while hovering, the place still comes to life (its name is signed), it just doesn't turn
          if (!c.to && hold.current && t + step >= TURN - 0.8) return c;
          return t + step >= LOOP ? { i: c.to ?? (i + 1) % N, t: 0 } : { ...c, t: t + step };
        });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { w: W, h: H } = size;
  const phone = W < 760;
  const { i, t } = clock;
  const nx = clock.to ?? (i + 1) % N;
  const here = PLACES[i], next = PLACES[nx];

  // turn = 0 at rest, 0..1 while the panes turn
  const turn = clamp((t - TURN) / TURN_LEN);
  const turning = turn > 0;
  const settle = clamp(t / 1.1) * (1 - clamp((t - (TURN - 0.7)) / 0.7)); // life on the resting painting
  const textOut = smooth(clamp((turn - 0.12) / 0.26));
  const textIn = smooth(clamp((turn - 0.62) / 0.3));
  const shown = turn >= 0.5 ? next : here;
  const textOp = turn >= 0.5 ? textIn : 1 - textOut;
  // the old ring leaves before the new one arrives, so the two never blur together
  const ringOut = smooth(clamp((turn - 0.16) / 0.26));
  const ringIn = smooth(clamp((turn - 0.5) / 0.32));
  // the place's own name is written by hand in the corner of the painting, then the painter signs under it
  const write = clamp((t - 0.6) / 1.5);
  const sigDraw = clamp((t - 2.2) / 1.3);
  const ripple = phone ? 16 : 22;

  // Each painting covers the screen. On phones a place may have its own tall painting;
  // otherwise the wide one is used, and its slice is centred where the painting says.
  const art = (pl: typeof here) => {
    const tall = phone ? TALL[pl.file] : undefined;
    const ratio = tall ? tall.ratio : 1.5;
    const w = W / H > ratio ? W : H * ratio, h = w / ratio;
    const f = tall ? 0.5 : phone ? FOCUS[pl.file] ?? 0.5 : 0.5;
    const x = Math.round(Math.min(0, Math.max(W - w, W / 2 - f * w)));
    return { src: tall?.src ?? pl.painting, water: tall?.water ?? pl.water, w, h, x, y: Math.round((H - h) / 2), file: tall ? `${pl.file}-tall` : pl.file };
  };
  const A = art(here), B = art(next);
  const pw = A.w, ph = A.h, px = A.x, py = A.y;
  const fw = phone ? 30 : 48;
  const panes = Math.ceil(W / fw);
  // the ring sits in the middle of the screen, between the place's name above and the button below
  const ringH = phone ? Math.min(W * 0.72, H * 0.33) : Math.max(300, Math.min(H * 0.45, 560));
  const ringX = W / 2;
  const ringY = phone ? Math.max(H * 0.3, 224) : Math.max(232, H * 0.29);

  // intro: a framed painting on paper, then it grows to fill the screen
  const q = intro / INTRO;
  const grow = ease(clamp((q - 0.3) / 0.5));
  const framed = q < 1;
  const fRatio = pw / ph;
  const fW0 = phone ? Math.min(W * (fRatio < 1 ? 0.62 : 0.8), H * 0.62 * fRatio) : Math.min(W * 0.44, H * 0.56 * 1.5), fH0 = fW0 / fRatio;
  const fX0 = (W - fW0) / 2, fY0 = (H - fH0) / 2 - (phone ? 0 : H * 0.02);
  const lerp = (a: number, b: number) => a + (b - a) * grow;
  const clipT = lerp(fY0, 0), clipL = lerp(fX0, 0), clipR = lerp(W - fX0 - fW0, 0), clipB = lerp(H - fY0 - fH0, 0);
  const sc0 = fW0 / pw;
  const scl = lerp(sc0, 1);
  const shiftY = lerp(fY0 + fH0 / 2 - H / 2, 0);
  const paintIn = smooth(clamp(q / 0.22));
  const frameOp = paintIn * (1 - smooth(clamp((q - 0.32) / 0.18)));
  const ui = smooth(clamp((q - 0.78) / 0.22));
  const clipStyle = framed ? { clipPath: `inset(${clipT}px ${clipR}px ${clipB}px ${clipL}px)`, opacity: paintIn } : undefined;
  // while framed, the whole painting sits centred in its frame; it slides to its phone slice as it grows
  const offX = -(px + pw / 2 - W / 2) * scl * (1 - grow);
  const paintStyle = framed ? { transform: `translate(${offX}px, ${shiftY}px) scale(${scl})` } : undefined;

  const slice = (g: typeof A, k: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={g.src} alt="" style={{ left: g.x - k * fw, top: g.y, width: g.w, height: g.h }} />
  );

  const cta =
    variant === "soon"
      ? { href: SITE.reserveHref, label: "Reserve my ring" }
      : { href: `/emblems/${shown.slug}`, label: "Make it yours" };

  const selected = turn >= 0.5 ? nx : i;
  // choosing a place turns the panes to it, a little quicker than the timed turn
  const go = (k: number) => {
    const still = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClock((c) => {
      const cur = c.t >= TURN && (c.t - TURN) / TURN_LEN >= 0.5 ? c.to ?? (c.i + 1) % N : c.i;
      if (k === cur && c.t < TURN) return { i: c.i, t: Math.min(c.t, 1.2) };
      if (still || c.t >= TURN) return { i: k, t: 0 };
      return { i: c.i, t: TURN, to: k, fast: true };
    });
  };
  useEffect(() => {
    const row = placesRef.current;
    if (!row || row.scrollWidth <= row.clientWidth + 2) return;
    const pill = row.querySelectorAll<HTMLElement>(".vy-place")[selected];
    if (!pill) return;
    row.scrollTo({ left: pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
  }, [selected]);
  useEffect(() => {
    edges();
    window.addEventListener("resize", edges);
    return () => window.removeEventListener("resize", edges);
     
  }, []);

  return (
    <section ref={root} className="vy" aria-label="The emblems and their seas">
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id={`tide-${uid}`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.028" numOctaves={2} seed={4}>
            <animate attributeName="baseFrequency" dur="16s" values="0.004 0.028;0.005 0.034;0.004 0.028" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={ripple} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={`echo-${uid}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.01 0.06" numOctaves={2} seed={9}>
            <animate attributeName="baseFrequency" dur="9s" values="0.01 0.06;0.012 0.07;0.01 0.06" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale={26} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {framed && (
        <div className="vy-layer vy-intro" aria-hidden="true">
          <span
            className="vy-intro-frame"
            style={{ left: fX0, top: fY0, width: fW0, height: fH0, opacity: frameOp, transform: `translateY(${(1 - paintIn) * 16}px)` }}
          />
        </div>
      )}

      <div className="vy-layer" aria-hidden="true" style={clipStyle}>
      <div className="vy-layer vy-art" style={paintStyle}>
        {!turning ? (
          <>
            {/* at rest: the painting, and a rippling copy of its water only */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="vy-paint" src={A.src} alt="" style={{ left: px, top: py, width: pw, height: ph }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="vy-paint vy-water"
              src={A.src}
              alt=""
              style={{
                left: px, top: py, width: pw, height: ph, opacity: settle,
                filter: `url(#tide-${uid})`, WebkitMaskImage: `url(${A.water})`, maskImage: `url(${A.water})`,
              }}
            />
          </>
        ) : (
          <div className="vy-panes">
            {/* what you glimpse between the panes: the next place, in shadow */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="vy-paint vy-behind" src={B.src} alt="" style={{ left: B.x, top: B.y, width: B.w, height: B.h }} />
            {Array.from({ length: panes }, (_, k) => {
              // a wave from left to right; each pane turns half a revolution
              const d = (k / Math.max(1, panes - 1)) * 0.46;
              const a = ease(clamp((turn - d) / 0.54));
              const deg = 180 * a;
              const lift = Math.sin(Math.PI * a); // 0 flat, 1 edge-on
              const front = deg < 90;
              const light = front ? a * 2 : (1 - a) * 2; // 0 flat, 1 edge-on
              return (
                <div
                  key={k}
                  className="vy-pane"
                  style={{
                    left: k * fw,
                    width: fw + 1,
                    transform: `translateZ(${-lift * fw * 0.55}px) rotateY(${deg}deg)`,
                  }}
                >
                  <div className="vy-face">
                    {slice(A, k)}
                    <span className="vy-sheen" style={{ opacity: front ? light : 0 }} />
                  </div>
                  <div className="vy-face vy-back">
                    {slice(B, k)}
                    <span className="vy-sheen" style={{ opacity: front ? 0 : light }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      </div>

      <div className="vy-ui" style={framed ? { opacity: ui } : undefined}>
      {/* a faint movement of air across the sky, and a few far-off birds */}
      <div className="vy-layer vy-wind" aria-hidden="true" style={{ opacity: settle }} />
      {FLOCKS[A.file] && (
        <svg className="vy-birds" width={W} height={H} aria-hidden="true" style={{ opacity: turning ? 0 : settle }}>
          {FLOCKS[A.file].map(([fx, fy, s, drift, phase], k) => {
            const p = t / TURN;
            const scale = s * (phone ? 0.8 : 1);
            const x = px + pw * (fx + drift * p);
            const y = py + ph * fy + Math.sin(t * 0.7 + phase) * 3 * s;
            // long glides with an occasional few wingbeats
            const beat = Math.max(0, Math.sin(t * 0.55 + phase * 1.7));
            const flap = 0.2 + 0.45 * Math.pow(beat, 6) * Math.sin(t * 9 + phase);
            return <path key={k} d={birdPath(flap)} transform={`translate(${x} ${y}) scale(${scale})`} strokeWidth={0.6} />;
          })}
        </svg>
      )}

      <div className="vy-layer vy-wash" aria-hidden="true" />

      <div className="vy-sign" aria-hidden="true" style={{ opacity: turning ? 0 : Math.min(1, settle * 3) }}>
        <span
          className="vy-sign-name"
          style={{
            WebkitMaskImage: `linear-gradient(90deg, #000 ${write * 112 - 12}%, transparent ${write * 112}%)`,
            maskImage: `linear-gradient(90deg, #000 ${write * 112 - 12}%, transparent ${write * 112}%)`,
          }}
        >
          {here.native}
        </span>
        <svg className="vy-sign-mark" viewBox="0 0 130 40">
          <path d={SIGNATURE} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sigDraw} />
        </svg>
      </div>

      {/* the ring, always in the same place */}
      <div className="vy-ring" style={{ left: ringX, top: ringY, height: ringH }}>
        {PLACES.map((p, k) => {
          const op = k === i ? 1 - ringOut : k === nx && turning ? ringIn : 0;
          const sc = k === i ? 1 - 0.04 * ringOut : 0.96 + 0.04 * ringIn;
          return op > 0.001 ? (
            <div key={p.slug} className="vy-ring-one" style={{ opacity: op, transform: `translateX(-50%) scale(${sc})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="vy-float" src={p.ring} alt={`${p.title}, an 18k gold ring`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="vy-reflection" src={p.ring} alt="" style={{ opacity: 0.3 * settle, filter: `url(#echo-${uid}) blur(1px)` }} />
            </div>
          ) : null;
        })}
      </div>

      {/* words */}
      {variant === "soon" ? (
        <header className="site-nav site-nav-over">
          <span className="site-mark">Dea</span>
          <span className="site-links">
            <SoundToggle />
            <span>Opens {SITE.launchLabel}</span>
          </span>
        </header>
      ) : (
        <SiteNav over />
      )}
      {variant === "home" && <SoundInvite ready={intro >= INTRO} delay={1500} />}

      <div className="vy-copy" style={{ opacity: textOp, transform: `translateY(${(1 - textOp) * 12}px)` }}>
        <div className="vy-small vy-muted">
          The {shown.sea}<span className="vy-coord">, {shown.coord}</span>
        </div>
        <div className="vy-sea">
          {shown.country} <span className="vy-native">{shown.native}</span>
        </div>
        <p className="vy-body"><span className="vy-what">{shown.title}, in 18k gold. </span><span className="vy-line">{shown.line}</span></p>
      </div>

      <h1 className="vy-head">Every place has an <em>emblem.</em></h1>

      <div className="vy-act">
        <Link href={cta.href} className="vy-cta" aria-label={variant === "soon" ? undefined : `Make it yours: ${shown.title}, from ${formatSek(prices.from(shown.slug))}`}>
          {/* a gold sheen crosses the button each time a new ring arrives */}
          <span key={`${shown.slug}-${ui > 0.99 ? 1 : 0}`} className="vy-cta-shine" aria-hidden="true" />
          <span className="vy-cta-label">{cta.label}</span> <Arrow />
        </Link>
        {variant !== "soon" && (
          <span className="vy-price" style={{ opacity: textOp }}>
            From {formatSek(prices.from(shown.slug))}
            <span className="vy-price-note">Recycled 18k gold</span>
          </span>
        )}
      </div>

      <div className="vy-places-wrap" ref={wrapRef}>
      <div className="vy-places" ref={placesRef} onScroll={edges} onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)}>
        <div className="vy-small vy-wide vy-muted">Which is yours?</div>
        {PLACES.map((p, k) => {
          const on = k === (turn >= 0.5 ? nx : i);
          return (
            <button key={p.slug} type="button" className="vy-place" aria-current={on || undefined} onClick={() => go(k)}>
              <span className="vy-place-name">
                {p.country}
              </span>
              <span className="vy-bar">
                <span style={{ width: `${k === i ? clamp(t / TURN) * 100 : 0}%` }} />
              </span>
              {/* on phones the time until the next place runs around the selected pill's edge */}
              <span className="vy-pill-time" aria-hidden="true" style={{ "--p": `${k === i ? clamp(t / TURN) * 100 : 0}%` } as React.CSSProperties} />
            </button>
          );
        })}
      </div>
      </div>
      </div>
    </section>
  );
}
