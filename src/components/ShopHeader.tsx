import Link from "next/link";
import type { ReactNode } from "react";

// The top of the shop: rings first, paintings second, and (on the right) the page's own controls.
export function ShopHeader({ active, right }: { active: "rings" | "paintings"; right?: ReactNode }) {
  return (
    <section className="shop-head">
      <div>
        <span className="t-small shop-note">The first collection. Necklaces and earrings will follow.</span>
        <nav className="shop-tabs" aria-label="Shop">
          <Link href="/shop" aria-current={active === "rings" ? "page" : undefined}>
            Rings
          </Link>
          <Link href="/shop/paintings" aria-current={active === "paintings" ? "page" : undefined}>
            Paintings
          </Link>
        </nav>
      </div>
      {right}
    </section>
  );
}
