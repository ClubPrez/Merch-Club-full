import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/cascade-sherpa-womens/`;

export const cascadeSherpaWomensGallery: GalleryItem[] = [
  { file: "front", label: "Shell/Navy Blue · on model, front", width: 960, height: 1200, kind: "Model" as const },
  { file: "angled-side", label: "Shell/Navy Blue · on model, side profile", width: 960, height: 1200, kind: "Model" as const },
  { file: "back", label: "Shell/Navy Blue · on model, back", width: 960, height: 1200, kind: "Model" as const },
  { file: "garment-front", label: "Shell/Navy Blue · isolated garment front", width: 800, height: 1000, kind: "Garment" as const },
  { file: "garment-back", label: "Shell/Navy Blue · isolated garment back", width: 800, height: 1000, kind: "Garment" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

const sizes = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const seattle = [19, 168, 225, 225, 234, 88, 65];
const cincinnati = [0, 50, 137, 82, 54, 24, 15];
const dallas = [36, 157, 235, 184, 129, 56, 29];

export const cascadeSherpaWomens: ProductResearchData = {
  name: "Cutter & Buck Cascade Epic Comfort Recycled Sherpa Fleece Women's Full Zip Jacket",
  path: "/showroom/hologic/cascade-sherpa-womens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://www.cbcorporate.com/Product/LCO00055/",
  sourceLabel: "Cutter & Buck corporate product page (LCO00055)",
  description:
    "A plush deep-pile recycled sherpa fleece full-zip jacket engineered for warmth, breathability and easy layering, with a brushed fleece interior, contrasting navy woven collar trim and flattering drop-shoulder construction. Designed for golf, travel, outdoor wear and everyday versatility.",
  specifications: [
    { label: "Display name", value: "Cutter & Buck Cascade Sherpa Women's Full-Zip" },
    { label: "Brand / SKU", value: "Cutter & Buck · LCO00055SHNV" },
    { label: "Color", value: "Shell/Navy Blue" },
    { label: "Fleece body", value: "71% recycled polyester, 29% polyester sherpa fleece" },
    { label: "Woven trim", value: "100% recycled polyester woven" },
    { label: "Recycled content", value: "Global Recycled Standard certified · approx. 25 post-consumer recycled plastic bottles on average" },
    { label: "Care", value: "Machine wash" },
    { label: "Origin", value: "Imported" },
  ],
  features: [
    "Relaxed fit for easy layering",
    "Flattering drop-shoulder detail",
    "Woven overlay at outer collar and pockets",
    "Sporty Vislon zipper with ergonomic puller",
    "Secure zip front pockets",
    "Elastic at sleeve cuffs and bottom hem",
    "Locker loop",
    "Cutter & Buck logo trims",
  ],
  photos: cascadeSherpaWomensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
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
    "Combined on-hand availability across Seattle, WA (1,024), Cincinnati, OH (362) and Dallas, TX (826), totaling 2,212 units across XS–3XL. Counts use only the on-hand rows (excluding future restock projections). Inventory as of December 9, 2026. Subject to change.",
  availabilityNotice: {
    title: "Shell/Navy Blue · 2,212 units combined (XS–3XL)",
    body: "Combined on-hand stock across Seattle, Cincinnati and Dallas with an expandable warehouse breakdown below. Inventory as of December 9, 2026. Subject to change.",
  },
  sizeChart: [
    { size: "XS", numeric: "2", chest: "34", waist: "26", hip: "36.5" },
    { size: "S", numeric: "4 – 6", chest: "35 – 36", waist: "27 – 28", hip: "37.5 – 38.5" },
    { size: "M", numeric: "8 – 10", chest: "37 – 38", waist: "29 – 30", hip: "39.5 – 40.5" },
    { size: "L", numeric: "12 – 14", chest: "39.5 – 41", waist: "31.5 – 33", hip: "42 – 43.5" },
    { size: "XL", numeric: "16 – 18", chest: "42.5 – 44.5", waist: "34.5 – 36.5", hip: "45 – 47" },
    { size: "2XL", numeric: "20", chest: "46", waist: "38", hip: "48.5" },
    { size: "3XL", numeric: "22", chest: "47.5", waist: "39.5", hip: "50" },
  ],
  measurementNote: "Official Cutter & Buck women's tops size guide. Body measurements in inches, not garment dimensions.",
  measureInstructions: [
    { label: "Chest / Bust", text: "Measure at the fullest part of your chest, keeping the tape parallel to the floor." },
    { label: "Waist", text: "Measure at the smallest part of your waist, below the rib cage and above the hip bone." },
    { label: "Hip", text: "Measure at the fullest part of your seat, keeping the tape parallel to the floor." },
  ],
};
