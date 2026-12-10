import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";
import { ladiesVest } from "./hologic-ladies-vest";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/alyssa-womens/`;

export const alyssaWomensGallery: GalleryItem[] = [
  { file: "front", label: "White (001) · on model, front", width: 960, height: 1200, kind: "Model" as const },
  { file: "angled-front", label: "White (001) · on model, angled front & side mesh panel", width: 1200, height: 1200, kind: "Model" as const },
  { file: "back", label: "White (001) · on model, back", width: 1200, height: 1200, kind: "Model" as const },
  { file: "garment-front", label: "White (001) · isolated garment front", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "detail-vent", label: "White (001) · mock neck, zipper & inner-arm ventilation", width: 1200, height: 1200, kind: "Detail" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

export const alyssaWomens: ProductResearchData = {
  name: "Levelwear Alyssa Women's Full Zip Jacket",
  path: "/showroom/hologic/alyssa-womens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://order.levelwear.com/U/products/JL01L",
  sourceLabel: "Levelwear product page (JL01L)",
  description:
    "A versatile stretch knit midlayer full-zip designed for golf and leisure, crafted from an 88% polyester / 12% spandex blend with perforated inner-arm ventilation panels, raglan sleeves for mobility, thumbholes at the cuffs and a drop-tail hem for extra coverage.",
  specifications: [
    { label: "Display name", value: "Levelwear Alyssa Women's Full-Zip" },
    { label: "Brand / Style", value: "Levelwear · JL01L" },
    { label: "Color", value: "White (001)" },
    { label: "Fabric", value: "88% polyester, 12% spandex knit" },
  ],
  features: [
    "Inner arm perforated ventilation panels for breathability",
    "Raglan sleeves for unrestricted range of motion",
    "Mock neck with full front zipper",
    "Front pockets",
    "Thumbholes at cuffs to keep sleeves in place",
    "Drop-tail hem for added coverage",
  ],
  photos: alyssaWomensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Official Levelwear White (001) supplier photographs, shown undecorated. Ready for HOLOGIC mockups.",
  mockupsPending: true,
  inventory: [
    { size: "XS", quantity: 162 },
    { size: "S", quantity: "200+" },
    { size: "M", quantity: "200+" },
    { size: "L", quantity: "200+" },
    { size: "XL", quantity: "200+" },
    { size: "XXL", quantity: 122 },
  ],
  inventoryNote:
    "White (001) ASAP counts transcribed from the supplied Levelwear snapshot (XS: 162, S–XL: 200+ each, XXL: 122; supplier total displays 200+). “200+” is a supplier display cap, not an exact count. Not a live feed or reserved inventory. Inventory as of December 9, 2026. Subject to change.",
  availabilityNotice: {
    title: "White (001) · Deep ASAP stock (XS–XXL)",
    body: "Immediate ASAP inventory supplied across XS–XXL (162 XS, 200+ each in S–XL, 122 XXL). Inventory as of December 9, 2026. Subject to change.",
  },
  sizeChartImage: ladiesVest.sizeChartImage,
  sizeChart: ladiesVest.sizeChart,
  measurementNote: ladiesVest.measurementNote,
  measureInstructions: ladiesVest.measureInstructions,
};
