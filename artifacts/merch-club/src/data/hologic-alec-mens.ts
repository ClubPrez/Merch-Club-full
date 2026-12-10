import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";
import { mensMeasureInstructions, mensSizeChart } from "./hologic-mens-sizing";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/alec-mens/`;
const referenceBase = `${import.meta.env.BASE_URL}images/showrooms/hologic/loft-mens/`;

export const alecMensGallery: GalleryItem[] = [
  { file: "front", label: "White (001) · on model, front", width: 960, height: 1200, kind: "Model" as const },
  { file: "angled-right", label: "White (001) · on model, angled right & sleeve mark", width: 1200, height: 1200, kind: "Model" as const },
  { file: "angled-left", label: "White (001) · on model, angled left", width: 1200, height: 1200, kind: "Model" as const },
  { file: "back", label: "White (001) · on model, back", width: 1200, height: 1200, kind: "Model" as const },
  { file: "garment-front", label: "White (001) · isolated garment front", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "garment-back", label: "White (001) · isolated garment back", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "detail-mesh", label: "White (001) · collar, sleeve mark & underarm mesh ventilation", width: 1200, height: 1200, kind: "Detail" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

export const alecMens: ProductResearchData = {
  name: "Levelwear Alec Men's Full Zip Jacket",
  path: "/showroom/hologic/alec-mens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://order.levelwear.com/U/products/JL57L",
  sourceLabel: "Levelwear product page (JL57L)",
  description:
    "A performance stretch full-zip built from 88% polyester and 12% spandex with a soft peached hand feel, moisture-wicking, anti-static and anti-pilling properties, contrast mesh panels at the underarm and undersleeve for breathability, and self-fabric sleeve cuffs and body band.",
  specifications: [
    { label: "Display name", value: "Levelwear Alec Men's Full-Zip" },
    { label: "Brand / Style", value: "Levelwear · JL57L" },
    { label: "Color", value: "White (001)" },
    { label: "Fabric", value: "88% polyester, 12% spandex (peached hand feel)" },
    { label: "Performance", value: "Moisture-wicking · Anti-static · Anti-pilling" },
  ],
  features: [
    "Moisture-wicking, anti-static and anti-pilling fabric",
    "Soft peached hand feel",
    "Contrast mesh panels at underarm and undersleeve for breathability",
    "Self-fabric sleeve cuffs and body band for a secure fit",
    "Full front zipper with stand-up collar",
  ],
  photos: alecMensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Official Levelwear White (001) supplier photographs, shown undecorated. Ready for HOLOGIC mockups.",
  mockupsPending: true,
  inventory: [
    { size: "S", quantity: 49 },
    { size: "M", quantity: 148 },
    { size: "L", quantity: "200+" },
    { size: "XL", quantity: 182 },
    { size: "XXL", quantity: 67 },
    { size: "XXXL", quantity: 46 },
  ],
  inventoryNote:
    "White (001) ASAP counts transcribed from the supplied Levelwear snapshot (S: 49, M: 148, L: 200+, XL: 182, XXL: 67, XXXL: 46; supplier total displays 200+). “200+” is a supplier display cap, not an exact count. Not a live feed or reserved inventory. Inventory as of December 9, 2026. Subject to change.",
  availabilityNotice: {
    title: "White (001) · Strong ASAP stock (S–XXXL)",
    body: "Immediate ASAP inventory supplied across S–XXXL (49 S, 148 M, 200+ L, 182 XL, 67 XXL, 46 XXXL). Inventory as of December 9, 2026. Subject to change.",
  },
  sizeChartImage: `${referenceBase}mens-size-chart.png`,
  sizeChart: mensSizeChart,
  measurementNote: "Levelwear men's body measurements in inches, not garment measurements.",
  measureInstructions: mensMeasureInstructions,
};
