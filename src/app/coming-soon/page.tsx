import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Coming soon",
  description: `Every place has an emblem. Dea opens ${SITE.launchLabel}: rings in 18k gold, each carrying the emblem of a place.`,
};

export default function ComingSoonPage() {
  return <ComingSoon />;
}
