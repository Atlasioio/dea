"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// A nav link that knows when its page is open: it then carries a quiet underline.
export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const here = path === href || path.startsWith(href + "/") || (href === "/shop" && path.startsWith("/emblems"));
  return (
    <Link href={href} className="nav-link" aria-current={here ? "page" : undefined}>
      {children}
    </Link>
  );
}
