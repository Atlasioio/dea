import Link from "next/link";
import { SITE } from "@/config/site";
import { NewsletterForm } from "./NewsletterForm";

function Instagram() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTok() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3.5v11.25a3.75 3.75 0 1 1-3.75-3.75" />
      <path d="M14 3.5c.4 2.6 2.3 4.4 5 4.6" />
    </svg>
  );
}

export function Footer() {
  const { instagram, tiktok } = SITE.social;
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div className="footer-col footer-brand">
          <span className="site-mark">Dea</span>
          <span className="muted">Every place has an emblem. Rings in 18k gold, each with its sea painted by hand.</span>
          {(instagram || tiktok) && (
            <div className="footer-social">
              {instagram && (
                <a href={instagram} className="icon-btn" target="_blank" rel="noopener" aria-label="Dea on Instagram">
                  <Instagram />
                </a>
              )}
              {tiktok && (
                <a href={tiktok} className="icon-btn" target="_blank" rel="noopener" aria-label="Dea on TikTok">
                  <TikTok />
                </a>
              )}
            </div>
          )}
        </div>
        <div className="footer-col">
          <span className="footer-head">Shop</span>
          <Link href="/shop">Rings</Link>
          <Link href="/shop/paintings">Paintings</Link>
          <Link href="/bag">Your bag</Link>
        </div>
        <div className="footer-col">
          <span className="footer-head">The house</span>
          <Link href="/about">Our story</Link>
          <Link href="/atelier">Atelier</Link>
          <a href={`mailto:${SITE.contactEmail}`}>Contact us</a>
          <a href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent("Care and repairs")}`}>Care and repairs</a>
        </div>
        <div className="footer-col footer-news">
          <span className="footer-head">Letters from the atelier</span>
          <span className="muted">New places, new paintings, and the next collections. Rarely, never noisy.</span>
          <NewsletterForm />
        </div>
      </div>
      <div className="footer-legal">
        <span>© Dea. Made to order in 18k gold.</span>
        <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>
      </div>
    </footer>
  );
}
