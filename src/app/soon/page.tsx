import type { Metadata } from "next";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/inter-tight/400.css";
import "@fontsource/inter-tight/500.css";
import "@fontsource/fraunces/300.css";
import "@fontsource/fraunces/400.css";
import "@fontsource/fraunces/300-italic.css";
import { Voyage } from "@/components/Voyage";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Launching soon",
  description: `Every place has an emblem. Dea opens ${SITE.launchLabel}: emblems of places around the world, folded into 18k gold.`,
};

export default function SoonPage() {
  return <Voyage variant="soon" />;
}
