import Link from "next/link";
import { BagLink } from "./BagLink";

export function Header() {
  return (
    <header className="header">
      <div className="wrap header-inner">
        <nav className="nav nav-left" aria-label="Shop">
          <Link href="/origins">Origins</Link>
          <Link href="/origins">Rings</Link>
          <Link href="/#atelier">The Atelier</Link>
        </nav>
        <Link href="/" className="wordmark" aria-label="Dea, home">
          DEA
        </Link>
        <nav className="nav nav-right" aria-label="Account">
          <Link href="/origins" className="hide-sm">
            Shop
          </Link>
          <BagLink />
        </nav>
      </div>
    </header>
  );
}
