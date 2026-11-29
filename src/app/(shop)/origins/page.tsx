import type { Metadata } from "next";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/400-italic.css";
import { AtlasCollection } from "@/components/AtlasCollection";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "The Origins",
  description: "Every place has an emblem. Choose yours, in 18k gold, with a hidden line engraved inside.",
};

export default function OriginsPage() {
  return (
    <>
      <AtlasCollection />
      <section className="atlas-help">
        <div>
          <h2 className="atlas-heading">Not sure which emblem is yours?</h2>
          <p className="atlas-small">A Dea advisor can help, by video or in person.</p>
        </div>
        <a href={`mailto:${SITE.contactEmail}`} className="atlas-link atlas-label">
          Book a private appointment
        </a>
      </section>
    </>
  );
}
