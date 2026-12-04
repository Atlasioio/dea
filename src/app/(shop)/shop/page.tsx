import type { Metadata } from "next";
import { AtlasCollection } from "@/components/AtlasCollection";

export const metadata: Metadata = {
  title: "Rings",
  description: "Every place has an emblem. Choose yours, in 18k gold, with a hidden line engraved inside.",
};

export default function ShopPage() {
  return <AtlasCollection />;
}
