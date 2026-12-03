"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { BagLink } from "@/components/BagLink";
import { SITE } from "@/config/site";
import { EMBLEMS, formatSek, fromPrice } from "@/lib/catalog";
import { SEAS, seaArt } from "@/lib/seas";

// One continuous loop per place (18 s): the painted sea, whose water moves ->
// the ripples settle into fluted glass -> the glass melts, the painting fades to
// parchment and the ink draws in -> the ink redraws as the next place -> colour
// returns. The ring stays in one place throughout.
const LOOP = 18;
const PLACES = EMBLEMS.filter((e) => SEAS[e.slug]).map((e) => {
  const s = SEAS[e.slug];
  const animal = e.symbolShort.replace(/^the\s+/i, "");
  return {
    ...e,
    ...s,
    ...seaArt(s.file),
    title: `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${e.country}`,
    price: `From ${formatSek(fromPrice(e))}`,
  };
});
const N = PLACES.length;
const SCENES = ["The sea", "Through glass", "In ink"];
const JUMP = [0, 7, 12.9];

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
const mix = (a: number[], b: number[], k: number, alpha = 1) =>
  `rgba(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")},${alpha})`;

const Arrow = () => (
  <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
    <path d="M0 5h16M12 1l4 4-4 4" />
  </svg>
);

const SIGNATURE =
  "M10 33 C 3 24, 9 5, 21 7 C 32 9, 24 29, 13 35 C 25 30, 31 15, 35 20 C 38 25, 34 31, 39 28 C 44 25, 46 17, 50 21 C 53 26, 50 31, 55 28 C 61 24, 62 13, 67 17 C 71 21, 65 32, 71 30 C 77 28, 81 10, 87 5 C 91 2, 88 23, 85 32 C 91 24, 97 21, 101 25 C 105 29, 109 24, 115 21 C 119 19, 121 22, 119 24 M 17 38 C 44 33, 85 36, 128 27";

export function Voyage({ variant = "home" }: { variant?: "home" | "soon" }) {
  const root = useRef<HTMLElement>(null);
  const hold = useRef(false);
  const [size, setSize] = useState({ w: 1440, h: 900 });
  const [clock, setClock] = useState({ i: 0, t: 0 });
  const uid = useId().replace(/:/g, "");

  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      if (!hold.current && !still) {
        setClock(({ i, t }) => (t + dt >= LOOP ? { i: (i + 1) % N, t: 0 } : { i, t: t + dt }));
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  const { w: W, h: H } = size;
  const phone = W < 760;
  const { i, t } = clock;
  const nx = (i + 1) % N;
  const seg = (a: number, b: number) => ease(clamp((t - a) / (b - a)));
  const m1 = seg(4, 6.8), m2 = seg(10, 12.8), m3a = seg(15, 16.4), m3b = seg(16, 18);
  const late = t >= 15;
  const glass = clamp(m1 - m2);
  const inkAmt = late ? 1 - m3b : m2;
  const swell = t > 4 && t < 6.8 ? 1 + 1.6 * Math.sin(Math.PI * m1) : 1;
  const ripple = (late ? m3b : 1 - m1 * 0.85) * (phone ? 16 : 22) * swell;
  const out = (m: number) => clamp(1 - 2 * m), inn = (m: number) => clamp(2 * m - 1);
  const w0 = late ? inn(m3b) : out(m1);
  const w1 = inn(m1) * out(m2);
  const w2 = late ? out(m3b) * Math.abs(1 - 2 * m3a) : inn(m2);
  const weights = [w0, w1, late ? 1 - m3b : m2];
  const scene = weights.indexOf(Math.max(...weights));
  const shown = PLACES[t >= 15.7 ? nx : i];
  const painted = PLACES[t >= 16 ? nx : i];
  const ink = mix([26, 23, 20], [31, 53, 80], inkAmt);
  const muted = mix([26, 23, 20], [31, 53, 80], inkAmt, 0.72);
  const faint = mix([26, 23, 20], [31, 53, 80], inkAmt, 0.45);
  const fade = (v: number) => ({ opacity: v, transform: `translateY(${(1 - v) * 14}px)` });

  // The painting covers the frame at 3:2, cut into vertical strips that bend into fluted glass.
  const pw = W / H > 1.5 ? W : H * 1.5, ph = pw / 1.5;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  const fw = phone ? 26 : 40;
  const strips = Math.ceil(W / fw) + 1;
  const ringH = phone ? Math.min(W * 0.82, H * 0.38) : Math.max(320, Math.min(H * 0.56, 560));
  const ringX = phone ? W / 2 : W * 0.53;
  const ringY = phone ? H * 0.2 : H * 0.12;
  const sigDraw = late ? clamp((t - 16.3) / 1.7) : 1;

  const cta =
    variant === "soon"
      ? { href: SITE.reserveHref, label: "Reserve my ring" }
      : { href: `/emblems/${shown.slug}`, label: `Make it yours · ${shown.price}` };

  return (
    <section ref={root} className="vy" aria-label="The emblems and their seas" style={{ color: ink }}>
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

      {/* painting: strips + a rippling copy of the water only */}
      <div
        className="vy-layer"
        style={{ filter: `saturate(${1 - inkAmt}) sepia(${0.3 * inkAmt}) brightness(${1 + 0.3 * inkAmt})` }}
        aria-hidden="true"
      >
        {Array.from({ length: strips }, (_, k) => {
          const a = clamp(glass * 1.45 - (k / strips) * 0.45);
          return (
            <div key={k} className="vy-strip" style={{ left: k * fw, width: fw }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={painted.painting}
                alt=""
                style={{
                  left: px - k * fw, top: py, width: pw, height: ph,
                  transformOrigin: `${k * fw - px + fw / 2}px 50%`,
                  transform: `scaleX(${1 + 0.32 * a})`,
                  filter: `blur(${1.4 * a}px)`,
                }}
              />
              <span className="vy-flute" style={{ opacity: a }} />
            </div>
          );
        })}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="vy-water"
          src={painted.painting}
          alt=""
          style={{
            left: px, top: py, width: pw, height: ph, opacity: clamp(1 - glass * 1.6),
            filter: `url(#tide-${uid})`, WebkitMaskImage: `url(${painted.water})`, maskImage: `url(${painted.water})`,
          }}
        />
      </div>

      <div className="vy-layer vy-paper" style={{ opacity: inkAmt * 0.9 }} aria-hidden="true" />
      {PLACES.map((p, k) => {
        const op = k === i ? (late ? 1 - m3a : m2) : k === nx && late ? Math.min(m3a, 1 - m3b) : 0;
        return op > 0.001 ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={p.slug} className="vy-ink" src={p.ink} alt="" aria-hidden="true" style={{ opacity: op }} />
        ) : null;
      })}
      <div className="vy-layer vy-wash0" style={{ opacity: w0 }} aria-hidden="true" />
      <div className="vy-layer vy-wash1" style={{ opacity: w1 }} aria-hidden="true" />
      <div className="vy-layer vy-wash2" style={{ opacity: inkAmt }} aria-hidden="true" />

      <svg className="vy-signature" viewBox="0 0 130 40" aria-hidden="true" style={{ opacity: (1 - inkAmt) * (1 - 0.5 * glass) }}>
        <path d={SIGNATURE} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - sigDraw} />
      </svg>

      {/* the ring, always in the same place */}
      <div className="vy-ring" style={{ left: ringX, top: ringY, height: ringH }}>
        <div className="vy-glow" style={{ width: ringH * 1.1, height: ringH * 1.1, marginLeft: -ringH * 0.55, opacity: inkAmt }} />
        {PLACES.map((p, k) => {
          const op = k === i ? (late ? out(m3a) : 1) : k === nx && late ? inn(m3a) : 0;
          const sc = k === i && late ? 1 - 0.08 * m3a : k === nx && late ? 0.92 + 0.08 * m3a : 1;
          return op > 0.001 ? (
            <div key={p.slug} className="vy-ring-one" style={{ opacity: op, transform: `translateX(-50%) scale(${sc})` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="vy-float" src={p.ring} alt={`${p.title}, an 18k gold ring`} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="vy-reflection" src={p.ring} alt="" style={{ opacity: 0.32 * (late ? m3b : 1 - m1), filter: `url(#echo-${uid}) blur(1px)` }} />
            </div>
          ) : null;
        })}
      </div>

      {/* words */}
      <header className="vy-nav">
        <Link href="/" className="vy-mark">Dea</Link>
        {variant === "soon" ? (
          <span className="vy-small">Opens {SITE.launchLabel}</span>
        ) : (
          <nav className="vy-links">
            <Link href="/origins">Origins</Link>
            <BagLink />
          </nav>
        )}
      </header>

      <div className="vy-copy" style={fade(w0)}>
        <div className="vy-small" style={{ color: muted }}>{shown.country} · {shown.coord}</div>
        <div className="vy-sea">{shown.sea}</div>
        <p className="vy-body">{shown.title}, folded in 18k gold. <span className="vy-wide">{shown.line}</span></p>
      </div>
      <div className="vy-scene" style={fade(w1)}>
        <h1 className="vy-head">Every place has an <em>emblem.</em></h1>
        <div className="vy-copy">
          <div className="vy-small" style={{ color: muted }}>Seen through the {shown.sea}</div>
          <div className="vy-title">{shown.title}</div>
        </div>
      </div>
      <div className="vy-scene" style={fade(w2)}>
        <div className="vy-head vy-ink-head">
          <div className="vy-fr">The only colour is <em>gold.</em></div>
          <p className="vy-body vy-wide">Every emblem comes from a place and the sea beside it. We draw the place in ink, and make the emblem in 18k gold.</p>
        </div>
        <div className="vy-copy">
          <div className="vy-small" style={{ color: muted }}>{shown.sea} · {shown.coord}</div>
          <div className="vy-title vy-fr">{shown.title}</div>
        </div>
      </div>

      <Link href={cta.href} className="vy-cta" style={{ background: ink }}>
        {cta.label} <Arrow />
      </Link>

      <div className="vy-places" onMouseEnter={() => (hold.current = true)} onMouseLeave={() => (hold.current = false)}>
        <div className="vy-small vy-wide" style={{ color: muted }}>{SCENES[scene]}</div>
        {PLACES.map((p, k) => (
          <div key={p.slug} className="vy-place">
            <button type="button" className="vy-place-name" style={{ color: k === (t >= 15.7 ? nx : i) ? ink : faint }} onClick={() => setClock({ i: k, t: 0 })}>
              <span className="vy-wide">{p.sea}</span>
              <span className="vy-narrow">{p.country}</span>
            </button>
            <span className="vy-segs">
              {[0, 1, 2].map((j) => (
                <button key={j} type="button" className="vy-seg" aria-label={`${p.sea}, ${SCENES[j].toLowerCase()}`} onClick={() => setClock({ i: k, t: JUMP[j] })}>
                  <span style={{ width: `${k === i ? clamp((t - j * 6) / 6) * 100 : 0}%`, background: ink }} />
                </button>
              ))}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
