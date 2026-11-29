import type { Metadata } from "next";
import "@fontsource/bodoni-moda/400.css";
import "@fontsource/bodoni-moda/400-italic.css";
import { LaunchHero } from "@/components/LaunchHero";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  title: "Launching soon",
  description: `Every place has an emblem. Dea opens ${SITE.launchLabel}: emblems of places around the world, folded into 18k gold, with a hidden line inside.`,
};

export default function SoonPage() {
  return <LaunchHero />;
}
