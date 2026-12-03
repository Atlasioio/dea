import Link from "next/link";

// The top of the shop: rings first, paintings second, and a word on what's to come.
export function ShopHeader({ active }: { active: "rings" | "paintings" }) {
  return (
    <section className="shop-head">
      <div>
        <span className="shop-kicker">The first collection</span>
        <nav className="shop-tabs" aria-label="Shop">
          <Link href="/shop" aria-current={active === "rings" ? "page" : undefined}>
            Rings
          </Link>
          <Link href="/shop/paintings" aria-current={active === "paintings" ? "page" : undefined}>
            Paintings
          </Link>
        </nav>
      </div>
      <p className="shop-note">
        Dea begins with rings: one emblem for each place, in 18k gold, each with its sea painted by hand.
        Necklaces, earrings and more will follow in later collections.
      </p>
    </section>
  );
}
