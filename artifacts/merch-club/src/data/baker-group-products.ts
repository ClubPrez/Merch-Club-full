import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";
import {
  bakerMeasureInstructions,
  bakerMensSizeChart,
  bakerMensSizeChartImage,
  bakerWomensSizeChart,
  bakerWomensSizeChartImage,
} from "./baker-group-sizing";

const imgBase = `${import.meta.env.BASE_URL}images/showrooms/baker-group/`;

const makeGallery = (slug: string, views: { file: string; label: string; kind: "Garment" | "Detail" }[]): GalleryItem[] =>
  views.map(({ file, label, kind }) => ({
    label,
    kind,
    group: "Baker Group × Belimo mockups",
    width: 960,
    height: 1200,
    thumbnail: `${imgBase}${slug}/${file}-600.webp`,
    image: `${imgBase}${slug}/${file}-1200.webp`,
  }));

const CO_BRAND_PRICING = {
  unitPrice: "$71.42",
  summary: "Co-branded unit pricing",
  includes: ["Baker Group left chest", "Belimo left sleeve", "Baker Group back yoke"],
};

const CO_BRAND_DECORATION_DESC =
  "Three-location co-branded decoration prepared for Baker Group × Belimo: white Baker Group wordmark on the left chest, Belimo wordmark with orange accent on the left sleeve, and tonal black Baker Group emblem centered on the upper back yoke.";

export const bakerTheoryGallery = makeGallery("theory-mens", [
  { file: "front", label: "Baker Group × Belimo · front view", kind: "Garment" },
  { file: "angled-front", label: "Baker Group × Belimo · angled front & sleeve placement", kind: "Garment" },
  { file: "back", label: "Baker Group × Belimo · back view with tonal yoke mark", kind: "Garment" },
]);

export const bakerEssenceGallery = makeGallery("essence-womens", [
  { file: "front", label: "Baker Group × Belimo · front view", kind: "Garment" },
  { file: "angled-front", label: "Baker Group × Belimo · angled front & sleeve placement", kind: "Garment" },
  { file: "back", label: "Baker Group × Belimo · back view with reflective strip & yoke mark", kind: "Garment" },
]);

export const bakerKineticGallery = makeGallery("kinetic-womens", [
  { file: "front", label: "Baker Group × Belimo · front view", kind: "Garment" },
  { file: "angled-front", label: "Baker Group × Belimo · angled front & sleeve placement", kind: "Garment" },
  { file: "back", label: "Baker Group × Belimo · back view with tonal yoke mark", kind: "Garment" },
]);

export const bakerTheoryMens: ProductResearchData = {
  name: "Levelwear Theory Midlayer (Men's)",
  path: "/showroom/baker-group/theory-mens",
  backPath: "/showroom/baker-group",
  backLabel: "Back to Baker Group × Belimo",
  sourceUrl: "https://us.levelwear.com/products/theory-quarter-zip",
  sourceLabel: "Levelwear product page (JL55L)",
  description:
    "Crafted from an 88% polyester and 12% spandex blend with a soft peached hand-feel, the Theory quarter-zip midlayer combines flexibility with moisture-wicking, anti-pilling, and anti-static performance. Stylized contrast piping along the quarter-zip placket gives it a crisp, modern finish suited for both field leadership and client events.",
  specifications: [
    { label: "Display name", value: "Levelwear Theory Midlayer (Men's)" },
    { label: "Brand / Style", value: "Levelwear · JL55L" },
    { label: "Color", value: "Heather Charcoal" },
    { label: "Fabric", value: "88% polyester, 12% spandex (peached hand-feel)" },
    { label: "Performance", value: "Moisture-wicking · Anti-pilling · Anti-static" },
    { label: "Unit price", value: "$71.42 per unit" },
  ],
  features: [
    "Soft peached hand-feel with four-way stretch recovery",
    "Moisture-wicking, anti-pilling, and anti-static finish",
    "Quarter-zip stand-up collar with stylized contrast piping",
    "Raglan sleeve construction for natural shoulder mobility",
    "Three-location Baker Group × Belimo co-branding",
  ],
  decoration: {
    title: "Baker Group × Belimo three-location decoration",
    description: CO_BRAND_DECORATION_DESC,
    image: `${imgBase}theory-mens/angled-front-1200.webp`,
  },
  pricing: CO_BRAND_PRICING,
  photos: bakerTheoryGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Baker Group × Belimo co-branded mockups (left chest, left sleeve, and back yoke).",
  inventory: [],
  inventoryPending: true,
  inventoryNote: "Stock by size has not yet been pulled for this presentation. Availability will be confirmed with Levelwear before ordering.",
  availabilityNotice: {
    title: "Inventory confirmation pending",
    body: "Live Levelwear stock counts by size (S–3XL) will be verified prior to order submission.",
  },
  sizeChartImage: bakerMensSizeChartImage,
  sizeChart: bakerMensSizeChart,
  measurementNote: "Levelwear men's body measurements in inches, not garment measurements.",
  measureInstructions: bakerMeasureInstructions,
};

export const bakerEssenceWomens: ProductResearchData = {
  name: "Levelwear Essence Midlayer (Women's)",
  path: "/showroom/baker-group/essence-womens",
  backPath: "/showroom/baker-group",
  backLabel: "Back to Baker Group × Belimo",
  sourceUrl: "https://us.levelwear.com/products/essence-quarter-zip",
  sourceLabel: "Levelwear product page (JT07L)",
  description:
    "A lightweight women's quarter-zip pullover engineered from 88% polyester and 12% spandex with moisture-wicking and anti-static performance. Designed with underarm perforations for breathability, a drop-tail hem for extra coverage, a reflective strip across the upper back, and a hidden side zip pocket for essentials.",
  specifications: [
    { label: "Display name", value: "Levelwear Essence Midlayer (Women's)" },
    { label: "Brand / Style", value: "Levelwear · JT07L" },
    { label: "Color", value: "Heather Charcoal" },
    { label: "Fabric", value: "88% polyester, 12% spandex" },
    { label: "Performance", value: "Moisture-wicking · Anti-static · Breathable" },
    { label: "Unit price", value: "$71.42 per unit" },
  ],
  features: [
    "Lightweight stretch knit with moisture-wicking and anti-static finish",
    "Underarm perforations for increased breathability",
    "Drop-tail hem for added coverage during movement",
    "Reflective strip on upper back for low-light visibility",
    "Hidden side pocket for secure storage",
    "Three-location Baker Group × Belimo co-branding",
  ],
  decoration: {
    title: "Baker Group × Belimo three-location decoration",
    description: CO_BRAND_DECORATION_DESC,
    image: `${imgBase}essence-womens/angled-front-1200.webp`,
  },
  pricing: CO_BRAND_PRICING,
  photos: bakerEssenceGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Baker Group × Belimo co-branded mockups (left chest, left sleeve, and back yoke).",
  inventory: [],
  inventoryPending: true,
  inventoryNote: "Stock by size has not yet been pulled for this presentation. Availability will be confirmed with Levelwear before ordering.",
  availabilityNotice: {
    title: "Inventory confirmation pending",
    body: "Live Levelwear stock counts by size (XS–XXL) will be verified prior to order submission.",
  },
  sizeChartImage: bakerWomensSizeChartImage,
  sizeChart: bakerWomensSizeChart,
  measurementNote: "Women's body measurements in inches, not garment measurements.",
  measureInstructions: bakerMeasureInstructions,
};

export const bakerKineticWomens: ProductResearchData = {
  name: "Levelwear Kinetic Midlayer (Women's)",
  path: "/showroom/baker-group/kinetic-womens",
  backPath: "/showroom/baker-group",
  backLabel: "Back to Baker Group × Belimo",
  sourceUrl: "https://us.levelwear.com/products/kinetic-quarter-zip",
  sourceLabel: "Levelwear product page (JL07L)",
  description:
    "The women's companion to the Men's Theory Midlayer, built with the same soft peached hand-feel fabric, moisture-wicking, anti-pilling, and anti-static properties, and clean stylized piping along the quarter-zip placket in a tailored women's cut.",
  specifications: [
    { label: "Display name", value: "Levelwear Kinetic Midlayer (Women's)" },
    { label: "Brand / Style", value: "Levelwear · JL07L" },
    { label: "Color", value: "Dark Charcoal Heather" },
    { label: "Fabric", value: "88% polyester, 12% spandex (peached hand-feel)" },
    { label: "Performance", value: "Moisture-wicking · Anti-pilling · Anti-static" },
    { label: "Unit price", value: "$71.42 per unit" },
  ],
  features: [
    "Women's companion style to the Men's Theory Midlayer (JL55L)",
    "Soft peached hand-feel with stretch comfort",
    "Moisture-wicking, anti-pilling, and anti-static finish",
    "Stylized piping along the quarter-zip placket",
    "Three-location Baker Group × Belimo co-branding",
  ],
  decoration: {
    title: "Baker Group × Belimo three-location decoration",
    description: CO_BRAND_DECORATION_DESC,
    image: `${imgBase}kinetic-womens/angled-front-1200.webp`,
  },
  pricing: CO_BRAND_PRICING,
  photos: bakerKineticGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Baker Group × Belimo co-branded mockups (left chest, left sleeve, and back yoke).",
  inventory: [],
  inventoryPending: true,
  inventoryNote: "Stock by size has not yet been pulled for this presentation. Availability will be confirmed with Levelwear before ordering.",
  availabilityNotice: {
    title: "Inventory confirmation pending",
    body: "Live Levelwear stock counts by size (XS–XXL) will be verified prior to order submission.",
  },
  sizeChartImage: bakerWomensSizeChartImage,
  sizeChart: bakerWomensSizeChart,
  measurementNote: "Women's body measurements in inches, not garment measurements.",
  measureInstructions: bakerMeasureInstructions,
};

export interface BakerGroupProduct {
  id: string;
  label: string;
  name: string;
  style: string;
  fit: string;
  path: string;
  priceLabel: string;
  summary: string;
  chartTitle: string;
  gallery: GalleryItem[];
  data: ProductResearchData;
}

export const bakerGroupPresentation = {
  client: "Baker Group",
  program: "Baker Group × Belimo · 2026",
  title: "Midlayer Apparel Options",
};

export const bakerGroupProducts: BakerGroupProduct[] = [
  {
    id: "theory-mens",
    label: "Theory (Men's)",
    name: "Levelwear Theory Midlayer (Men's)",
    style: "JL55L",
    fit: "Men's Quarter-Zip",
    path: "/showroom/baker-group/theory-mens",
    priceLabel: "$71.42 / unit",
    summary: "Heather Charcoal · Peached stretch knit with contrast zipper piping · 3 branded mockup views",
    chartTitle: "Levelwear men's sizing chart",
    gallery: bakerTheoryGallery,
    data: bakerTheoryMens,
  },
  {
    id: "essence-womens",
    label: "Essence (Women's)",
    name: "Levelwear Essence Midlayer (Women's)",
    style: "JT07L",
    fit: "Women's Quarter-Zip",
    path: "/showroom/baker-group/essence-womens",
    priceLabel: "$71.42 / unit",
    summary: "Heather Charcoal · Lightweight breathable knit with drop-tail hem, back reflective strip & hidden pocket",
    chartTitle: "Levelwear women's sizing chart",
    gallery: bakerEssenceGallery,
    data: bakerEssenceWomens,
  },
  {
    id: "kinetic-womens",
    label: "Kinetic (Women's)",
    name: "Levelwear Kinetic Midlayer (Women's)",
    style: "JL07L",
    fit: "Women's Quarter-Zip",
    path: "/showroom/baker-group/kinetic-womens",
    priceLabel: "$71.42 / unit",
    summary: "Dark Charcoal Heather · Women's companion to the Men's Theory with peached hand-feel & stylized piping",
    chartTitle: "Levelwear women's sizing chart",
    gallery: bakerKineticGallery,
    data: bakerKineticWomens,
  },
];

export const resolveBakerGroupSlug = (slug: string): BakerGroupProduct | null =>
  bakerGroupProducts.find((p) => p.id === slug) ?? null;
