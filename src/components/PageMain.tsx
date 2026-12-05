"use client";

import { usePathname } from "next/navigation";

// Each page arrives with a soft fade, so moving around the site feels like turning a page, not a cut.
export function PageMain({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <main key={path} className="page-main">
      {children}
    </main>
  );
}
