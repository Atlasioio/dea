import Link from "next/link";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="wordmark" style={{ paddingLeft: 0 }}>
          DEA
        </div>
        <div className="footer-col">
          <span className="label">Client care</span>
          <a href="mailto:hello@dea.example">Contact</a>
          <Link href="/origins">Ring sizes</Link>
          <span>Care and repairs</span>
        </div>
        <div className="footer-col">
          <span className="label">The house</span>
          <Link href="/#atelier">Our atelier</Link>
          <Link href="/origins">The guardians</Link>
        </div>
        <div className="footer-col">
          <span className="label">Letters from the atelier</span>
          <span className="muted">New guardians, stories from the bench. Rarely, never noisy.</span>
        </div>
      </div>
      <div className="wrap footer-legal">© Dea. Made to order in 18k gold.</div>
    </footer>
  );
}
