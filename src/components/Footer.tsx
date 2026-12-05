import Link from "next/link";
import { SITE } from "@/config/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-col">
          <span className="site-mark">Dea</span>
          <span className="muted">Every place has an emblem. Rings in 18k gold, each with its sea painted by hand.</span>
        </div>
        <div className="footer-col">
          <span className="footer-head">Shop</span>
          <Link href="/shop">Rings</Link>
          <Link href="/shop/paintings">Paintings</Link>
        </div>
        <div className="footer-col">
          <span className="footer-head">The house</span>
          <Link href="/atelier">Atelier</Link>
          <Link href="/about">Our story</Link>
          <a href={`mailto:${SITE.contactEmail}`}>Contact</a>
          <span className="muted">Care and repairs</span>
        </div>
        <div className="footer-col">
          <span className="footer-head">Letters from the atelier</span>
          <span className="muted">New places, new paintings, and the next collections. Rarely, never noisy.</span>
        </div>
      </div>
      <div className="footer-legal">© Dea. Made to order in 18k gold. This is our first collection; more jewellery will follow.</div>
    </footer>
  );
}
