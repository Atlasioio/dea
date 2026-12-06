// The Dea catalogue: the emblems, each a signature ring, in three golds.
// Display prices live here. Shopify is the source of truth at checkout,
// so keep these in sync with the variant prices in your Shopify admin.

export type FormKey = "origami" | "silhouette" | "flow";
export type MetalKey = "yellow" | "rose" | "white";

export type Form = {
  key: FormKey;
  name: string;
  note: string;
  priceSek: number;
};

export type Metal = {
  key: MetalKey;
  name: string;
  swatch: [string, string];
};

export type Emblem = {
  slug: string;
  country: string;
  native: string;
  title: string;
  symbol: string;
  symbolShort: string;
  // One short line about the emblem, shown under its name on /soon.
  caption: string;
  // The place it is pinned to on the Origins page.
  city: string;
  coord: string;
  storyTitle: string;
  story: string;
  images: Partial<Record<FormKey, string>>;
  // The ring as designed: its gold, its band and its touch of the sea.
  metal: MetalKey;
  band: string;
  stone?: string;
  // One calm sentence about the ring, shown under its price on its page.
  desc: string;
};

export const FORMS: Form[] = [
  { key: "origami", name: "Signature", note: "The emblem on a fine textured band", priceSek: 12500 },
  { key: "silhouette", name: "Silhouette", note: "Flat, finely engraved", priceSek: 7900 },
  { key: "flow", name: "Flow", note: "Becomes the band", priceSek: 19500 },
];

export const METALS: Metal[] = [
  { key: "yellow", name: "18k yellow gold", swatch: ["#F3D892", "#A27A32"] },
  { key: "rose", name: "18k rose gold", swatch: ["#F0C2A8", "#9C5E47"] },
  { key: "white", name: "18k white gold", swatch: ["#F4F3EF", "#97958F"] },
];

export const SIZES = ["48", "50", "52", "54", "56", "58"];

export const ENGRAVING_MAX = 24;

export const EMBLEMS: Emblem[] = [
  {
    slug: "albania",
    country: "Albania",
    native: "Shqipëria",
    title: "The Eagle of Albania",
    symbol: "The eagle",
    symbolShort: "the eagle",
    city: "Tirana",
    coord: "41.33° N, 19.82° E",
    caption: "Born of the mountains, drawn to the sea.",
    storyTitle: "Why the eagle?",
    story:
      "Albanians call their homeland Shqipëria, a name popularly tied to shqiponjë, the eagle. The double-headed eagle has stood for the country for centuries, on old banners and on today’s flag.",
    images: { origami: "/images/ring-al.jpg" },
    metal: "yellow",
    band: "A wave band, like the Ionian below",
    stone: "A drop of Ionian sea glass",
    desc: "A wave band like the Ionian below, with a drop of Ionian sea glass held by the eagle.",
  },
  {
    slug: "sweden",
    country: "Sweden",
    native: "Sverige",
    title: "The Moose of Sweden",
    symbol: "The moose",
    symbolShort: "the moose",
    city: "Stockholm",
    coord: "59.33° N, 18.07° E",
    caption: "The quiet king of the northern forest.",
    storyTitle: "Why the moose?",
    story:
      "Sweden has no official national animal, yet everyone knows its quiet king of the forest. The älg is calm, strong and never far from home.",
    images: { origami: "/images/ring-se.jpg" },
    metal: "white",
    band: "A hammered band, like light on still water",
    stone: "A blush-pink inlay, like the Baltic dusk",
    desc: "A hammered band like light on still water, a blush-pink inlay like the Baltic dusk, and a small moose resting on top.",
  },
  {
    slug: "china",
    country: "China",
    native: "中国",
    title: "The Dragon of China",
    symbol: "The dragon",
    symbolShort: "the dragon",
    city: "Beijing",
    coord: "39.90° N, 116.41° E",
    caption: "Bringer of rain, strength and good fortune.",
    storyTitle: "Why the dragon?",
    story:
      "In Chinese tradition the lóng brings rain, strength and good fortune. It is often shown chasing a flaming pearl, the wisdom it never stops seeking.",
    images: { origami: "/images/ring-cn.jpg" },
    metal: "yellow",
    band: "Two fine wires, gently twisted",
    stone: "A bead of celadon jade",
    desc: "Two fine wires, gently twisted, with a small dragon and a bead of celadon jade.",
  },
  {
    slug: "japan",
    country: "Japan",
    native: "日本",
    title: "The Crane of Japan",
    symbol: "The crane",
    symbolShort: "the crane",
    city: "Tokyo",
    coord: "35.68° N, 139.69° E",
    caption: "A thousand cranes, a thousand years of luck.",
    storyTitle: "Why the crane?",
    story:
      "In Japan the tsuru stands for long life and good fortune. Folding a thousand paper cranes is said to grant a single wish.",
    images: { origami: "/images/ring-jp.jpg" },
    metal: "rose",
    band: "A faceted band, like folded paper",
    stone: "An Akoya pearl, the rising sun",
    desc: "A faceted band like folded paper, with a small crane and an Akoya pearl for the rising sun.",
  },
  {
    slug: "spain",
    country: "Spain",
    native: "España",
    title: "The Lynx of Spain",
    symbol: "The lynx",
    symbolShort: "the lynx",
    city: "Madrid",
    coord: "40.42° N, 3.70° W",
    caption: "The rarest cat, at home only in Iberia.",
    storyTitle: "Why the lynx?",
    story:
      "The Iberian lynx lives nowhere else on earth. Once down to fewer than a hundred, it has slowly returned to Spain’s hills and pine forests: a quiet emblem of wild Spain, and of the things worth keeping.",
    images: { origami: "/images/ring-es.jpg" },
    metal: "yellow",
    band: "A fine rope band",
    stone: "A bead of lapis, the Mediterranean blue",
    desc: "A fine rope band with a small lynx and a bead of lapis, the Mediterranean blue.",
  },
  {
    slug: "italy",
    country: "Italy",
    native: "Italia",
    title: "The Star of Italy",
    symbol: "The star",
    symbolShort: "the star",
    city: "Rome",
    coord: "41.90° N, 12.50° E",
    caption: "La Stella d’Italia. Venus, the evening star.",
    storyTitle: "Why the star?",
    story:
      "Italy’s oldest national symbol is not an animal but a star. The Stella d’Italia goes back to ancient Greece, when Venus, the evening star in the west, came to stand for the Italian peninsula. Today it sits at the heart of the emblem of Italy.",
    images: { origami: "/images/ring-it.jpg" },
    metal: "yellow",
    band: "A diamond-cut band that glitters like the evening sea",
    stone: "A small diamond, the evening star",
    desc: "A diamond-cut band that glitters like the evening sea, and a small diamond for the evening star.",
  },
];

export const LIFESTYLE = {
  hand: "/images/hand.jpg",
  engraving: "/images/engrave.jpg",
  box: "/images/box-dea.jpg",
  atelier: "/images/atelier.jpg",
};

export function getEmblem(slug: string) {
  return EMBLEMS.find((g) => g.slug === slug);
}

export function getForm(key: FormKey) {
  return FORMS.find((f) => f.key === key) ?? FORMS[0];
}

export function getMetal(key: MetalKey) {
  return METALS.find((m) => m.key === key) ?? METALS[0];
}

export function availableForms(g: Emblem) {
  return FORMS.filter((f) => g.images[f.key]);
}

export function fromPrice(g: Emblem) {
  return Math.min(...availableForms(g).map((f) => f.priceSek));
}

const sek = new Intl.NumberFormat("sv-SE", {
  style: "currency",
  currency: "SEK",
  maximumFractionDigits: 0,
});

export function formatSek(amount: number) {
  return sek.format(amount);
}
