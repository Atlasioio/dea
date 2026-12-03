import type { Metadata } from "next";
import { AtlasCollection } from "@/components/AtlasCollection";
import { ShopHeader } from "@/components/ShopHeader";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Rings",
  description: "Every place has an emblem. Choose yours, in 18k gold, with a hidden line engraved inside.",
};

export default function ShopPage() {
  return (
    <>
      <ShopHeader active="rings" />
      <AtlasCollection />
      <section className="atlas-help">
        <div>
          <h2 className="atlas-heading">Not sure which emblem is yours?</h2>
          <p className="atlas-small">A Dea advisor can help, by video or in person.</p>
        </div>
        <a href={`mailto:${SITE.contactEmail}?subject=${encodeURIComponent("A private appointment")}`} className="btn-dea btn-dea-outline">
          Book a private appointment
        </a>
      </section>
    </>
  );
}
