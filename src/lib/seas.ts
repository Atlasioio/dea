// The sea beside each emblem's place, and the art made for it (painting, ink drawing, water mask, ring cut-out).
// Keyed by emblem slug. Files live in /public/sea.
export type Sea = { sea: string; coord: string; line: string; file: string };

export const SEAS: Record<string, Sea> = {
  albania: { sea: "Ionian Sea", coord: "40.10° N, 19.74° E", line: "Born of the mountains, drawn to the sea.", file: "al" },
  sweden: { sea: "Baltic Sea", coord: "59.30° N, 18.90° E", line: "The quiet king of the northern forest.", file: "se" },
  china: { sea: "East China Sea", coord: "30.00° N, 122.10° E", line: "Bringer of rain, strength and good fortune.", file: "cn" },
  japan: { sea: "Sagami Bay", coord: "35.20° N, 139.40° E", line: "A thousand cranes, a thousand years of luck.", file: "jp" },
  spain: { sea: "Balearic Sea", coord: "41.90° N, 3.20° E", line: "The rarest cat, at home only in Iberia.", file: "es" },
  italy: { sea: "Tyrrhenian Sea", coord: "40.63° N, 14.60° E", line: "La Stella d’Italia. Venus, the evening star.", file: "it" },
};

export const seaArt = (file: string) => ({
  painting: `/sea/paint-${file}.jpg`,
  ink: `/sea/dither-${file}.png`,
  water: `/sea/water-${file}.png`,
  ring: `/sea/emblem-${file}.png`,
});
