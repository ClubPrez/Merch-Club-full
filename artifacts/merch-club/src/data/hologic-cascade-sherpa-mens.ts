import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/cascade-sherpa-mens/`;

export const cascadeSherpaMensGallery: GalleryItem[] = [
  { file: "front", label: "Shell/Navy Blue · on model, front", width: 800, height: 1000, kind: "Model" as const },
  { file: "angled-side", label: "Shell/Navy Blue · on model, side profile", width: 800, height: 1000, kind: "Model" as const },
  { file: "back", label: "Shell/Navy Blue · on model, back", width: 800, height: 1000, kind: "Model" as const },
  { file: "lifestyle-1", label: "Shell/Navy Blue · on model, outdoor lifestyle", width: 800, height: 534, kind: "Model" as const },
  { file: "lifestyle-2", label: "Shell/Navy Blue · on model, waterfront styling", width: 800, height: 535, kind: "Model" as const },
  { file: "lifestyle-3", label: "Shell/Navy Blue · on model, full-length lifestyle", width: 800, height: 535, kind: "Model" as const },
  { file: "garment-back", label: "Shell/Navy Blue · isolated garment back", width: 800, height: 1000, kind: "Garment" as const },
  { file: "lifestyle-detail", label: "Shell/Navy Blue · collar, navy woven shoulder overlay & sleeve C&B pennant", width: 800, height: 535, kind: "Detail" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

const sizes = ["S", "M", "L", "XL", "2XL", "3XL"];
const seattle = [75, 446, 398, 275, 110, 46];
const cincinnati = [38, 200, 230, 169, 102, 26];
const dallas = [24, 84, 159, 129, 63, 17];

export const cascadeSherpaMens: ProductResearchData = {
  name: "Cutter & Buck Cascade Epic Comfort Recycled Sherpa Fleece Men's Full Zip Jacket",
  path: "/showroom/hologic/cascade-sherpa-mens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://www.cbcorporate.com/product/MCO00070SHNV/",
  sourceLabel: "Cutter & Buck corporate product page (MCO00070SHNV)",
  description:
    "A premium cold-weather layer featuring plush recycled sherpa fleece, a contrasting navy woven overlay and a brushed interior for warmth and breathable comfort. Designed for everyday wear, travel and outdoor adventures.",
  pricing: {
    unitPrice: "$93.17",
    summary: "All-inclusive per unit",
    includes: [
      "Garment (MCO00070SHNV · Shell/Navy Blue)",
      "Three custom embroidery locations",
      "Shipping included",
    ],
  },
  specifications: [
    { label: "Display name", value: "Cutter & Buck Cascade Sherpa Full-Zip" },
    { label: "Brand / SKU", value: "Cutter & Buck · MCO00070SHNV" },
    { label: "Color", value: "Shell/Navy Blue" },
    { label: "Fleece body", value: "71% recycled polyester, 29% polyester" },
    { label: "Woven trim", value: "100% recycled polyester" },
    { label: "Recycled content", value: "Global Recycled Standard certified · approx. 31 recycled plastic bottles on average" },
    { label: "Care", value: "Machine washable" },
    { label: "Origin", value: "Imported" },
  ],
  features: [
    "Reinforced woven collar and shoulder detailing",
    "Vislon zipper with ergonomic pull",
    "Zippered chest and hand pockets",
    "Elasticated cuffs and hem",
    "Hanging loop",
    "Cutter & Buck branded trims",
  ],
  photos: cascadeSherpaMensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Official Cutter & Buck Shell/Navy Blue supplier photographs, shown undecorated. Ready for HOLOGIC mockups.",
  mockupsPending: true,
  inventory: sizes.map((size, i) => ({
    size,
    quantity: seattle[i] + cincinnati[i] + dallas[i],
  })),
  warehouseBreakdown: [
    { location: "Seattle, WA", quantities: seattle, total: seattle.reduce((a, b) => a + b, 0) },
    { location: "Cincinnati, OH", quantities: cincinnati, total: cincinnati.reduce((a, b) => a + b, 0) },
    { location: "Dallas, TX", quantities: dallas, total: dallas.reduce((a, b) => a + b, 0) },
  ],
  inventoryNote:
    "Combined availability across Seattle, WA (1,350), Cincinnati, OH (765) and Dallas, TX (476), totaling 2,591 units across S–3XL. XS and 4XL–6XL have no reported inventory and are not shown as available. Inventory as of December 9, 2026. Subject to change.",
  availabilityNotice: {
    title: "Shell/Navy Blue · 2,591 units combined (S–3XL)",
    body: "Combined on-hand stock across Seattle, Cincinnati and Dallas with an expandable warehouse breakdown below. XS and 4XL–6XL have no reported inventory. Inventory as of December 9, 2026. Subject to change.",
  },
  sizeChart: [
    { size: "S", neck: "15.5 – 16", chest: "36 – 38", waist: "31 – 32", sleeve: "32.5 – 33" },
    { size: "M", neck: "16.5 – 17", chest: "39 – 41", waist: "33 – 35", sleeve: "33 – 33.5" },
    { size: "L", neck: "17 – 17.5", chest: "42 – 44", waist: "36 – 38", sleeve: "33.5 – 34" },
    { size: "XL", neck: "18 – 18.5", chest: "45 – 48", waist: "39 – 43", sleeve: "34 – 34.5" },
    { size: "2XL", neck: "18.5 – 19", chest: "49 – 52", waist: "44 – 48", sleeve: "34.5 – 35" },
    { size: "3XL", neck: "19.5 – 20.5", chest: "54 – 56", waist: "49 – 53", sleeve: "35 – 36" },
  ],
  measurementNote: "Official Cutter & Buck men's tops size guide. Body measurements in inches, not garment dimensions.",
  measureInstructions: [
    { label: "Neck", text: "Measure at the center of your neck, keeping the tape slightly loose." },
    { label: "Chest", text: "Measure at the fullest part of your chest, keeping the tape parallel to the floor." },
    { label: "Waist", text: "Measure at the smallest part of your waist, below the rib cage and above the hip bone." },
    { label: "Sleeve length", text: "With your arm bent slightly, measure from the center back of your neck along your shoulder, over your elbow to your wrist bone." },
  ],
};
