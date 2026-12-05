import Link from "next/link";
import { BagLink } from "./BagLink";
import { SoundToggle } from "./SoundToggle";

// The one navigation bar on every page. On the home page it floats over the painting;
// everywhere else it sits on paper at the top of the page.
export function SiteNav({ over = false }: { over?: boolean }) {
  return (
    <header className={over ? "site-nav site-nav-over" : "site-nav"}>
      <Link href="/" className="site-mark" aria-label="Dea, home">
        Dea
      </Link>
      <nav className="site-links" aria-label="Main">
        {over && <SoundToggle />}
        <Link href="/shop">Shop</Link>
        <Link href="/atelier">Atelier</Link>
        <Link href="/about">About</Link>
        <BagLink />
      </nav>
    </header>
  );
}
