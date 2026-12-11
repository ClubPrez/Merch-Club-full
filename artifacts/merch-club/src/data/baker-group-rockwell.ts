import type { GalleryItem } from "@/components/showroom/product-gallery";

const images = `${import.meta.env.BASE_URL}images/showrooms/baker-group-rockwell/`;

export interface RockwellSizeOrderRow {
  size: string;
  label: string;
  quantity: number;
  unitPrice: number;
}

export const bakerGroupRockwellPresentation = {
  client: "Baker Group",
  partner: "Rockwell Automation",
  program: "Baker Group × Rockwell Automation",
  title: "Sport-Tek PosiCharge Tri-Blend Wicking 1/4-Zip Pullover",
  style: "ST407",
  color: "Black Triad Solid",
  sizeRange: "Adult Sizes: XS–4XL",
  womensNote: "A matching Women's option is also available in this style.",
  intro:
    "This lightweight pullover locks in color and wicks moisture. With unbeatable tri-blend softness, it's versatile enough for year-round wear.",
  seo: {
    title: "Baker Group × Rockwell Automation — Sport-Tek ST407 1/4-Zip Pullover",
    description:
      "Co-branded Baker Group × Rockwell Automation Sport-Tek PosiCharge Tri-Blend Wicking 1/4-Zip Pullover (ST407) in Black Triad Solid, with mockups, specs, and 150-unit size and pricing breakdown.",
    path: "/showroom/baker-group-rockwell",
  },
} as const;

export const bakerGroupRockwellGallery: GalleryItem[] = [
  {
    group: "Baker Group × Rockwell",
    kind: "Model",
    label: "Co-branded mockup · front (Baker Group left chest & Rockwell Automation left sleeve)",
    thumbnail: `${images}mockup-front-600.webp`,
    image: `${images}mockup-front-1200.webp`,
    width: 960,
    height: 1200,
  },
  {
    group: "Baker Group × Rockwell",
    kind: "Model",
    label: "Co-branded mockup · left sleeve (Rockwell Automation logo)",
    thumbnail: `${images}mockup-side-600.webp`,
    image: `${images}mockup-side-1200.webp`,
    width: 960,
    height: 1200,
  },
  {
    group: "Baker Group × Rockwell",
    kind: "Model",
    label: "Co-branded mockup · back (Baker Group mark on upper back yoke)",
    thumbnail: `${images}mockup-back-600.webp`,
    image: `${images}mockup-back-1200.webp`,
    width: 960,
    height: 1200,
  },
  {
    group: "Undecorated reference",
    kind: "Garment",
    label: "Undecorated garment reference · front (Black Triad Solid)",
    thumbnail: `${images}ref-form-front-600.webp`,
    image: `${images}ref-form-front-1200.webp`,
    width: 960,
    height: 1200,
  },
  {
    group: "Undecorated reference",
    kind: "Garment",
    label: "Undecorated garment reference · back (Black Triad Solid)",
    thumbnail: `${images}ref-form-back-600.webp`,
    image: `${images}ref-form-back-1200.webp`,
    width: 960,
    height: 1200,
  },
];

export const bakerGroupRockwellDecoration = [
  {
    location: "Left Chest",
    artwork: "Baker Group logo",
    note: "Crisp white and silver Baker Group wordmark with icon.",
  },
  {
    location: "Left Sleeve",
    artwork: "Rockwell Automation",
    note: "White RA icon and Rockwell Automation stacked wordmark on the upper left sleeve.",
  },
  {
    location: "Upper Back Yoke",
    artwork: "Baker Group icon",
    note: "Centered just below the back collar seam in silver and white.",
  },
] as const;

export const bakerGroupRockwellSpecs = [
  { label: "Style", value: "ST407 — Sport-Tek PosiCharge Tri-Blend Wicking 1/4-Zip Pullover" },
  { label: "Color", value: "Black Triad Solid" },
  { label: "Size Range", value: "Adult Sizes: XS–4XL (matching Women's option also available)" },
  { label: "Fabric (Black Triad Solid)", value: "4.6-ounce, 75/13/12 poly/cotton/rayon jersey with PosiCharge technology" },
  { label: "Fabric (Standard colors)", value: "4.4-ounce, 75/13/12 poly/cotton/rayon jersey with PosiCharge technology" },
] as const;

export const bakerGroupRockwellFeatures = [
  "4.4-ounce, 75/13/12 poly/cotton/rayon jersey with PosiCharge technology",
  "4.6-ounce, 75/13/12 poly/cotton/rayon jersey with PosiCharge technology (Black Triad Solid)",
  "Tear-away removable label",
  "Cadet collar",
  "Reverse coil zipper",
  "Set-in sleeves",
  "Open cuffs and hem",
] as const;

export const bakerGroupRockwellOrderRows: RockwellSizeOrderRow[] = [
  { size: "XS", label: "Black Triad Solid / X-SMALL", quantity: 0, unitPrice: 33.13 },
  { size: "S", label: "Black Triad Solid / SMALL", quantity: 1, unitPrice: 33.13 },
  { size: "M", label: "Black Triad Solid / MEDIUM", quantity: 10, unitPrice: 33.13 },
  { size: "L", label: "Black Triad Solid / LARGE", quantity: 40, unitPrice: 33.13 },
  { size: "XL", label: "Black Triad Solid / X-LARGE", quantity: 70, unitPrice: 33.13 },
  { size: "2XL", label: "Black Triad Solid / 2X-LARGE", quantity: 21, unitPrice: 33.79 },
  { size: "3XL", label: "Black Triad Solid / 3X-LARGE", quantity: 6, unitPrice: 37.13 },
  { size: "4XL", label: "Black Triad Solid / 4X-LARGE", quantity: 2, unitPrice: 38.79 },
];

export const bakerGroupRockwellTotals = {
  totalUnits: bakerGroupRockwellOrderRows.reduce((sum, r) => sum + r.quantity, 0),
  subtotal: Number(
    bakerGroupRockwellOrderRows
      .reduce((sum, r) => sum + r.quantity * r.unitPrice, 0)
      .toFixed(2),
  ),
} as const;

export const formatUsd = (amount: number): string =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
