// The Dea catalogue: the emblems, three forms, three golds.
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
};

export const FORMS: Form[] = [
  { key: "origami", name: "Origami", note: "Folded facets", priceSek: 12500 },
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
    title: "The Eagle of Shqipëria",
    symbol: "The eagle",
    symbolShort: "the eagle",
    city: "Tirana",
    coord: "41.33° N, 19.82° E",
    caption: "The fearless queen of the mountain sky.",
    storyTitle: "Why the eagle?",
    story:
      "Albanians call their homeland Shqipëria, a name popularly tied to shqiponjë, the eagle. The double-headed eagle has stood for the country for centuries, on old banners and on today’s flag.",
    images: {
      origami: "/images/emblem-al.jpg",
      silhouette: "/images/al-sil-leather.jpg",
      flow: "/images/al-flow-leather.jpg",
    },
  },
  {
    slug: "sweden",
    country: "Sweden",
    native: "Sverige",
    title: "The Moose of Sverige",
    symbol: "The moose",
    symbolShort: "the moose",
    city: "Stockholm",
    coord: "59.33° N, 18.07° E",
    caption: "The quiet king of the northern forest.",
    storyTitle: "Why the moose?",
    story:
      "Sweden has no official national animal, yet everyone knows its quiet king of the forest. The älg is calm, strong and never far from home.",
    images: { origami: "/images/emblem-se.jpg", silhouette: "/images/se-sil-leather.jpg" },
  },
  {
    slug: "china",
    country: "China",
    native: "中国",
    title: "The Dragon and the Pearl",
    symbol: "The dragon",
    symbolShort: "the dragon",
    city: "Beijing",
    coord: "39.90° N, 116.41° E",
    caption: "Bringer of rain, strength and good fortune.",
    storyTitle: "Why the dragon?",
    story:
      "In Chinese tradition the lóng brings rain, strength and good fortune. It is often shown chasing a flaming pearl, the wisdom it never stops seeking.",
    images: { origami: "/images/emblem-cn.jpg", flow: "/images/cn-flow-leather.jpg" },
  },
  {
    slug: "japan",
    country: "Japan",
    native: "日本",
    title: "The Crane of a Thousand Years",
    symbol: "The crane",
    symbolShort: "the crane",
    city: "Tokyo",
    coord: "35.68° N, 139.69° E",
    caption: "A thousand years of luck, folded in gold.",
    storyTitle: "Why the crane?",
    story:
      "In Japan the tsuru stands for long life and good fortune. Folding a thousand paper cranes is said to grant a single wish.",
    images: { origami: "/images/emblem-jp.jpg", silhouette: "/images/jp-sil-leather.jpg" },
  },
  {
    slug: "greece",
    country: "Greece",
    native: "Ελλάδα",
    title: "The Owl of Athena",
    symbol: "The owl",
    symbolShort: "the owl",
    city: "Athens",
    coord: "37.98° N, 23.73° E",
    caption: "Athena’s owl, the wisdom of Athens.",
    storyTitle: "Why the owl?",
    story:
      "The little owl was the emblem of Athena and of Athens, struck on the city’s silver coins 2,500 years ago. It still means wisdom today.",
    images: { origami: "/images/emblem-gr.jpg" },
  },
  {
    slug: "italy",
    country: "Italy",
    native: "Italia",
    title: "La Stella d’Italia",
    symbol: "The star",
    symbolShort: "the star",
    city: "Rome",
    coord: "41.90° N, 12.50° E",
    caption: "La Stella d’Italia. Venus, the evening star.",
    storyTitle: "Why the star?",
    story:
      "Italy’s oldest national symbol is not an animal but a star. The Stella d’Italia goes back to ancient Greece, when Venus, the evening star in the west, came to stand for the Italian peninsula. Today it sits at the heart of the emblem of Italy.",
    images: { origami: "/images/emblem-it.jpg" },
  },
];

export const LIFESTYLE = {
  hand: "/images/hand.jpg",
  engraving: "/images/engrave.jpg",
  box: "/images/box.jpg",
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
