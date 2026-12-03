"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart";
import { SEAS } from "@/lib/seas";

// The painted sea at the top of every inner page, like morning light, fading into the paper
// as you scroll. Each page has its own sea: a ring's page shows its own, the bag shows the sea
// of what is in it.
export function PageWash() {
  const path = usePathname();
  const { items } = useCart();
  const [scrolled, setScrolled] = useState(false);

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
  else if (path.startsWith("/bag") && items[0] && SEAS[items[0].emblem]) slug = items[0].emblem;

  // the shop opens on the shore itself: sea at the top, waves washing in, sand fading into the page
  if (path === "/shop" || path.startsWith("/shop/")) {
    return (
      <div className="page-shore" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/sea/shore.jpg" alt="" />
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
