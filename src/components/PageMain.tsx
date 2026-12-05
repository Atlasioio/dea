"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

const TABS = ["/shop", "/shop/paintings"];

// Each page arrives with a soft fade. Between the shop's two tabs, Rings and Paintings,
// the header stays put and the collection slides in from the side it lives on.
export function PageMain({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [seen, setSeen] = useState<{ path: string; dir?: "left" | "right" }>({ path });
  if (seen.path !== path) {
    const a = TABS.indexOf(seen.path), b = TABS.indexOf(path);
    setSeen({ path, dir: a >= 0 && b >= 0 && a !== b ? (b > a ? "right" : "left") : undefined });
  }
  return (
    <main key={path} className="page-main" data-slide={seen.path === path ? seen.dir : undefined}>
      {children}
    </main>
  );
}
