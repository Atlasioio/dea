import type { Metadata } from "next";
import { PaintingCard } from "@/components/PaintingCard";
import { ShopHeader } from "@/components/ShopHeader";
import { SITE } from "@/config/site";
import { ORIGINAL, PAINTINGS, PRINT } from "@/lib/paintings";

export const metadata: Metadata = {
  title: "Paintings",
  description: "The sea beside each emblem’s place, painted by hand in oil. Signed prints, painted by hand in oil.",
};

export default function PaintingsPage() {
  return (
    <>
      <ShopHeader active="paintings" />
      <section className="paintings-intro">
        <p>
          Every emblem has a sea, painted by hand in oil by our family painter. Each comes as a signed print,{" "}
          {PRINT.size} on cotton rag, in an edition of 100. The originals are painted in {ORIGINAL.medium.toLowerCase()}, and
          you are welcome to write to us about them.
        </p>
        <a href={SITE.painterHref} className="painting-link" target="_blank" rel="noopener">
          More of the painter’s work
        </a>
      </section>
      <section className="paintings">
        {PAINTINGS.map((p, i) => (
          <PaintingCard key={p.slug} painting={p} priority={i < 2} />
        ))}
      </section>
    </>
  );
}
