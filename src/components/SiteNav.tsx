import Link from "next/link";
import { BagLink } from "./BagLink";
import { NavLink } from "./NavLink";
import { SoundToggle } from "./SoundToggle";
import { SoundInvite } from "./SoundInvite";

// The one navigation bar on every page. On the home page it floats over the painting;
// everywhere else it sits on paper at the top of the page.
export function SiteNav({ over = false }: { over?: boolean }) {
  return (
    <header className={over ? "site-nav site-nav-over" : "site-nav"}>
      <Link href="/" className="site-mark" aria-label="Dea, home">
        Dea
      </Link>
      <nav className="site-links" aria-label="Main">
        <SoundToggle word={over} />
        <NavLink href="/shop">Shop</NavLink>
        <NavLink href="/about">About</NavLink>
        <BagLink />
      </nav>
      {/* the home page shows its own note once its opening has played */}
      {!over && <SoundInvite />}
    </header>
  );
}
