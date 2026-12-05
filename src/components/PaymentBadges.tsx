// The ways to pay, as small quiet badges under the checkout button.
// Placeholders in Dea's own type: swap in the official marks (Shopify provides them) before launch.
const METHODS = ["Klarna", "Swish", "Apple Pay", "Card"];

export function PaymentBadges() {
  return (
    <ul className="pay-badges" aria-label="Ways to pay">
      {METHODS.map((m) => (
        <li key={m} className="pay-badge">
          {m}
        </li>
      ))}
    </ul>
  );
}
