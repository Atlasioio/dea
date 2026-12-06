// The paintings: one sea per emblem, painted by hand in oil by our family painter.
// Prints are sold through the bag; originals are one of a kind, so they go by enquiry.
import { EMBLEMS, getEmblem } from "./catalog";
import { SEAS, seaArt } from "./seas";

export const PRINT = {
  priceSek: 1900,
  size: "50\u00a0×\u00a033\u00a0cm",
  note: "Giclée on cotton rag, signed and numbered, edition of 100",
};

export const ORIGINAL = { size: "60 × 40 cm", medium: "Oil on linen" };

export type Painting = {
  slug: string; // the emblem it belongs to
  country: string;
  sea: string;
  title: string;
  image: string;
  ring: string;
  ringName: string; // e.g. "The Eagle of Albania"
};

export const PAINTINGS: Painting[] = EMBLEMS.filter((e) => SEAS[e.slug]).map((e) => {
  const s = SEAS[e.slug];
  const art = seaArt(s.file);
  const animal = e.symbolShort.replace(/^the\s+/i, "");
  const ringName = `The ${animal.charAt(0).toUpperCase()}${animal.slice(1)} of ${e.country}`;
  return { slug: e.slug, country: e.country, sea: s.sea, title: `The ${s.sea}`, image: art.painting, ring: art.ring, ringName };
});

export function getPainting(slug: string) {
  return getEmblem(slug) ? PAINTINGS.find((p) => p.slug === slug) : undefined;
}
