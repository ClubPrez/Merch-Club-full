import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/stealth-mens/`;
const sizes = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL"];
const seattle = [0, 107, 11, 225, 295, 175, 107, 0, 0, 0];
const cincinnati = [0, 25, 1, 12, 46, 69, 19, 0, 0, 0];
const dallas = [0, 27, 2, 124, 85, 50, 28, 0, 0, 0];

export const stealthMensGallery: GalleryItem[] = [
  { file: "hologic-front", label: "Liberty Navy · HOLOGIC chest and HEALTH sleeve mockup", width: 667, height: 966, kind: "Model" as const, group: "HOLOGIC mockup" },
  { file: "champions-back", label: "Liberty Navy · Champions Club back and HEALTH sleeve mockup", width: 622, height: 893, kind: "Model" as const, group: "HOLOGIC mockup" },
  { file: "hologic-lifestyle", label: "Liberty Navy · HOLOGIC outdoor styling mockup", width: 320, height: 695, kind: "Model" as const, group: "HOLOGIC mockup" },
  { file: "champions-collar", label: "Liberty Navy · Champions Club back-neck decoration detail", width: 467, height: 576, kind: "Detail" as const, group: "HOLOGIC mockup" },
  { file: "angled-front", label: "Liberty Navy · undecorated on-model angled front", width: 960, height: 1200, kind: "Model" as const, group: "Undecorated reference" },
  { file: "chest-detail", label: "Liberty Navy · undecorated quilting, zipper and chin-guard detail", width: 960, height: 1200, kind: "Detail" as const, group: "Undecorated reference" },
].map(({ file, ...photo }) => ({
  ...photo,
  thumbnail: `${base}${file}-600.webp`, image: `${base}${file}-1200.webp`,
}));

export const stealthMens: ProductResearchData = {
  name: "Cutter & Buck Stealth Recycled Hybrid Quilted Men's Windbreaker Jacket",
  path: "/showroom/hologic/stealth-mens",
  backPath: "/showroom/hologic",
  backLabel: "Back to all options",
  description: "The iconic Stealth Recycled Hybrid Quilted Men's Windbreaker Jacket is engineered with lightweight warmth for exceptional versatility—designed for work, golf, tennis, boating, workouts, or everyday adventures. High-quality stretch knit DryTec polyester is paired with lightly quilted outerwear fabric for a versatile mid-layer or outerwear layer to reach for year-round. A staff favorite, the Stealth also makes a perfect gift.",
  specifications: [
    { label: "Brand / style", value: "Cutter & Buck · MCK09406" },
    { label: "Color", value: "Liberty Navy · LYN" },
    { label: "Shell", value: "100% woven polyester" },
    { label: "Knit back and sleeves", value: "89% polyester, 11% spandex heather jersey knit" },
    { label: "Fabric weight", value: "6.49 oz/yd²" },
    { label: "Country of origin", value: "Vietnam · imported" },
    { label: "Care", value: "Machine wash" },
    { label: "In-house decoration", value: "Embroidery" },
    { label: "Packaging", value: "Individual polybag" },
    { label: "Shipping weight", value: "0.88 (unit not supplied)" },
    { label: "HTS code", value: "6101.30.2010" },
    { label: "Sustainable attributes", value: "Color-specific attributes were not supplied" },
  ],
  features: [
    "Full-zip hybrid quilted construction",
    "Breathable, moisture-wicking fabric",
    "Zip pockets",
    "Chin guard and locker loop",
    "Made without PVCs or PFAS",
  ],
  photos: stealthMensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Supplied Liberty Navy decoration mockups show HOLOGIC, HEALTH and Champions Club placements. Undecorated supplier references are labeled separately.",
  mockupsPending: false,
  inventory: sizes.map((size, i) => ({ size, quantity: seattle[i] + cincinnati[i] + dallas[i] })),
  inventoryNote: "On-hand snapshot supplied December 7, 2026. Combined Seattle, WA (920 units), Cincinnati, OH (172 units) and Dallas, TX (316 units), totaling 1,408 units. Counts use only the on-hand rows; order-quantity and order-total zeros are not stock. Not live or reserved inventory. Confirm availability before ordering.",
  availabilityNotice: {
    title: "Liberty Navy · 1,408 units combined",
    body: "Combined Seattle, Cincinnati and Dallas on-hand stock, shown by size below. Medium is limited to 14 units. Snapshot supplied December 7, 2026; not reserved stock or a delivery commitment. Supplied HOLOGIC, HEALTH and Champions Club decoration mockups are shown alongside labeled undecorated references.",
  },
  sizeChart: [],
  sizingPending: true,
  measurementNote: "A style-specific Cutter & Buck size guide has not yet been supplied or verified.",
  measureInstructions: [],
};
