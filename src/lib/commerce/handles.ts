import { METALS, SIZES } from "@/lib/catalog";
import type { MetalKey } from "@/lib/catalog";

// How Dea's pieces are named inside the shop system. The setup command creates them exactly like this.
export const RING_HANDLE = (slug: string) => `dea-ring-${slug}`;
export const PRINT_HANDLE = "dea-print";
export const OPT_GOLD = "Gold";
export const OPT_SIZE = "Size";
export const OPT_PAINTING = "Painting";

export const goldName = (k: MetalKey) => METALS.find((m) => m.key === k)!.name;
export const goldKey = (name: string) => METALS.find((m) => m.name.toLowerCase() === name.toLowerCase())?.key;
export const variantKey = (metal: MetalKey, size: string) => `${metal}:${size}`;
export { SIZES };
