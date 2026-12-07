import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/stealth-womens/`;
const sizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL"];
const seattle = [0, 77, 334, 487, 454, 328, 161, 93, 0, 0];
const cincinnati = [0, 3, 4, 0, 9, 20, 40, 32, 0, 0];

export const stealthWomensGallery: GalleryItem[] = [
  { file: "hologic-front", label: "Liberty Navy · HOLOGIC chest and HEALTH sleeve mockup", width: 584, height: 1102 },
  { file: "hologic-lifestyle", label: "Liberty Navy · HOLOGIC outdoor styling mockup", width: 598, height: 912 },
  { file: "hologic-angled-front", label: "Liberty Navy · angled HOLOGIC chest and HEALTH sleeve mockup", width: 367, height: 720 },
  { file: "champions-back", label: "Liberty Navy · Champions Club back-neck mockup", width: 408, height: 719 },
].map(({ file, label, width, height }) => ({
  label, width, height, kind: "Model", group: "HOLOGIC mockup",
  thumbnail: `${base}${file}-600.webp`, image: `${base}${file}-1200.webp`,
}));

export const stealthWomens: ProductResearchData = {
  name: "Cutter & Buck Stealth Recycled Hybrid Quilted Women's Windbreaker Jacket",
  path: "/showroom/hologic/stealth-womens",
  backPath: "/showroom/hologic",
  backLabel: "Back to all options",
  description: "The iconic Stealth Recycled Hybrid Quilted Women's Windbreaker Jacket is engineered with lightweight warmth for exceptional versatility—designed for work, golf, tennis, boating, workouts, or everyday adventures. High-quality stretch knit DryTec polyester is paired with lightly quilted outerwear fabric for a versatile mid-layer or outerwear layer. A staff favorite, the Stealth also makes a perfect gift.",
  specifications: [
    { label: "Brand / style", value: "Cutter & Buck · LCK00042" },
    { label: "Color", value: "Liberty Navy" },
    { label: "Shell", value: "100% woven polyester" },
    { label: "Knit", value: "89% polyester, 11% spandex heather jersey knit" },
    { label: "Fabric weight", value: "6.49 oz/yd²" },
    { label: "Country of origin", value: "Vietnam · imported" },
    { label: "Care", value: "Machine wash" },
    { label: "In-house decoration", value: "Embroidery" },
    { label: "Packaging", value: "Individual polybag" },
    { label: "Shipping weight", value: "0.71 (unit not supplied)" },
    { label: "Sustainable attributes", value: "None listed in the supplied product details" },
  ],
  features: [
    "Mock collar with full zip",
    "Weather-resistant quilted solid front panel and back yoke",
    "Knit jersey heathered sleeves, side body and back",
    "Invisible zipper pockets at front",
    "C&B pennant heat transfer on back neck",
    "Made without PVCs or PFAS",
  ],
  photos: stealthWomensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Supplied Liberty Navy decoration mockups show HOLOGIC chest, HEALTH sleeve and Champions Club back-neck placements.",
  mockupsPending: false,
  inventory: sizes.map((size, i) => ({ size, quantity: seattle[i] + cincinnati[i] })),
  inventoryNote: "Liberty Navy on-hand snapshot supplied December 7, 2026. Combined Seattle, WA (1,934 units) and Cincinnati, OH (108 units), totaling 2,042 units. Counts use only the on-hand rows; order-quantity and order-total zeros are not stock. Not live or reserved inventory. Confirm availability before ordering.",
  availabilityNotice: {
    title: "Liberty Navy · 2,042 units combined",
    body: "Combined on-hand stock from Seattle and Cincinnati, shown by size below. Supplier snapshot supplied December 7, 2026; not reserved stock or a delivery commitment. Supplied decoration mockups show HOLOGIC, HEALTH and Champions Club placements.",
  },
  sizeChart: [],
  sizingPending: true,
  measurementNote: "A style-specific Cutter & Buck size guide has not yet been supplied or verified.",
  measureInstructions: [],
};
