"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { SEAS } from "@/lib/seas";
import { visit } from "@/lib/visit";

// The painted sea at the top of every inner page, like morning light, fading into the paper
// as you scroll. Each page has its own sea: a ring's page shows its own, the bag shows the sea
// of what is in it.
export function PageWash() {
  const path = usePathname();
  const { items } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const back = useRef(false);

  // Next.js scrolls a new page so its content sits at the top, which skips past the painted
  // sea above it. Open each page at the very top instead (back and forward keep their place).
  useEffect(() => {
    visit.leftHome = true;
  }, []);
  useEffect(() => {
    const onPop = () => (back.current = true);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  useEffect(() => {
    if (back.current) {
      back.current = false;
      return;
    }
    if (window.location.hash) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    const id = requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
    return () => cancelAnimationFrame(id);
  }, [path]);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-scrolled", scrolled);
  }, [scrolled]);

  let slug = "albania";
  const ring = path.match(/^\/emblems\/([^/]+)/);
  if (ring && SEAS[ring[1]]) slug = ring[1];
  else if (path.startsWith("/shop/paintings")) slug = "italy";
  else if (path.startsWith("/about")) slug = "sweden";
  else if (path.startsWith("/bag") && items[0] && SEAS[items[0].emblem]) slug = items[0].emblem;

  // the shop opens on the shore itself: sea at the top, waves washing in, sand fading into the page
  // the shop opens on the shore; the bag too, with the tide a little further out
  if (path === "/shop" || path.startsWith("/shop/") || path.startsWith("/bag")) {
    return (
      <div className={path.startsWith("/bag") ? "page-shore page-shore-low" : "page-shore"} aria-hidden="true">
        {/* the water rolls gently, like the seas on the home page; the sand stays still */}
        <svg width="0" height="0" style={{ position: "absolute" }}>
          <filter id="shore-tide" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.005 0.03" numOctaves={2} seed={7}>
              <animate attributeName="baseFrequency" dur="14s" values="0.005 0.03;0.006 0.037;0.005 0.03" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale={14} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sea/shore.jpg" alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="page-shore-water" src="/sea/shore.jpg" alt="" />
      </div>
    );
  }

  return (
    <div className="page-wash" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={slug} src={`/sea/paint-${SEAS[slug].file}.jpg`} alt="" />
    </div>
  );
}
