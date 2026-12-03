import type { Metadata } from "next";
import { Voyage } from "@/components/Voyage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Launching soon",
  description: `Every place has an emblem. Dea opens ${SITE.launchLabel}: emblems of places around the world, folded into 18k gold.`,
};

export default function SoonPage() {
  return <Voyage variant="soon" />;
}
