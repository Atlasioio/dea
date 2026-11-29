import type { Metadata } from "next";
import { CollectionGrid } from "@/components/CollectionGrid";

export const metadata: Metadata = {
  title: "The Origins",
  description: "Six guardians, one for each country. Choose yours, then make it your own in 18k gold.",
};

export default function OriginsPage() {
  return (
    <>
      <section className="wrap stack" style={{ alignItems: "center", textAlign: "center", gap: 18, paddingBlock: "80px 48px" }}>
        <span className="eyebrow">Collection</span>
        <h1 className="display" style={{ fontSize: "clamp(52px, 6vw, 80px)" }}>
          The Origins
        </h1>
        <p className="lede" style={{ maxWidth: 520 }}>
          Six guardians, one for each country. Choose yours, then make it your own.
        </p>
      </section>
      <section className="wrap" style={{ paddingBottom: 120 }}>
        <CollectionGrid />
      </section>
      <section style={{ borderTop: "1px solid var(--line)" }}>
        <div className="wrap row-between" style={{ paddingBlock: 72, alignItems: "center" }}>
          <div>
            <h2 className="display" style={{ fontSize: 40 }}>
              Not sure which guardian is yours?
            </h2>
            <p className="prose" style={{ marginTop: 8 }}>
              A Dea advisor can help, by video or in person.
            </p>
          </div>
          <a href="mailto:hello@dea.example" className="btn">
            Book a private appointment
          </a>
        </div>
      </section>
    </>
  );
}
