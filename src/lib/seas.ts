// The sea beside each emblem's place, and the art made for it (painting, ink drawing, water mask, ring cut-out).
// Keyed by emblem slug. Files live in /public/sea.
export type Sea = { sea: string; coord: string; line: string; file: string };

export const SEAS: Record<string, Sea> = {
  albania: { sea: "Ionian Sea", coord: "40.10° N, 19.74° E", line: "The double-headed eagle, watching east and west.", file: "al" },
  sweden: { sea: "Baltic Sea", coord: "59.30° N, 18.90° E", line: "The quiet king of the northern forest.", file: "se" },
  china: { sea: "East China Sea", coord: "30.00° N, 122.10° E", line: "Bringer of rain, strength and good fortune.", file: "cn" },
  japan: { sea: "Sagami Bay", coord: "35.20° N, 139.40° E", line: "A thousand years of luck, folded in gold.", file: "jp" },
  greece: { sea: "Aegean Sea", coord: "37.40° N, 25.30° E", line: "Athena’s owl, the wisdom of Athens.", file: "gr" },
  italy: { sea: "Tyrrhenian Sea", coord: "40.63° N, 14.60° E", line: "La Stella d’Italia. Venus, the evening star.", file: "it" },
};

export const seaArt = (file: string) => ({
  painting: `/sea/paint-${file}.jpg`,
  ink: `/sea/dither-${file}.png`,
  water: `/sea/water-${file}.png`,
  ring: `/sea/ring-${file}.png`,
});
