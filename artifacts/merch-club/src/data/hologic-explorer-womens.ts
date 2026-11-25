import { ladiesVest } from "./hologic-ladies-vest";
import type { ProductResearchData } from "@/components/showroom/product-research";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/explorer-womens/`;

export const explorerWomens: ProductResearchData = {
  name: "Explorer Women's Full Zip Jacket",
  path: "/showroom/hologic/explorer-womens-jacket",
  backPath: "/showroom/hologic/explorer-womens",
  backLabel: "Back to women's Explorer presentation",
  sourceUrl: "https://us.levelwear.com/products/explorer-womens-full-zip-jacket",
  sourceLabel: "Product details from Levelwear",
  specifications: [
    { label: "Style", value: "XT15L — Explorer" },
    { label: "Presented color", value: "Navy (003)" },
    { label: "Main fabric", value: "91% Recycled Polyester, 9% Spandex" },
    { label: "Insulation", value: "Polyester fill" },
  ],
  features: [
    "Moisture wicking", "Anti-static", "Anti-pilling",
    "Quilted contrast front panels", "Full front zip with stand-up collar",
    "Zippered front pockets", "Thumbhole on cuffs", "High-low hem detail",
  ],
  availabilityNotice: {
    title: "Immediate stock in the supplied snapshot",
    body: "The women's Explorer has ASAP inventory across XS–XXL. These are supplied supplier counts, not reserved stock or a promised delivery date. Confirm stock, decoration and shipping before ordering.",
  },
  decoration: {
    title: "Custom HOLOGIC placket",
    description: "The supplied branded proof includes the proposed custom HOLOGIC inner placket. This custom decoration is separate from the undecorated reference garment.",
    image: `${import.meta.env.BASE_URL}images/showrooms/hologic/explorer-mens/hologic-placket.png`,
  },
  photos: [
    "Front", "Angled front", "Alternate front", "Back", "Angled back",
    "Alternate back", "Open front", "On model — front", "On model — back",
    "On model — angled", "On model — side", "On model — detail", "On model — styling",
  ].map((label, i) => ({
    id: i + 1, label, thumbnail: `${base}view-${i + 1}-600.webp`,
    image: `${base}view-${i + 1}-2000.webp`, width: 2000, height: 2000,
  })),
  inventory: [
    { size: "XS", quantity: 32 }, { size: "S", quantity: 132 },
    { size: "M", quantity: 161 }, { size: "L", quantity: 128 },
    { size: "XL", quantity: 50 }, { size: "XXL", quantity: 27 },
  ],
  incomingInventory: [
    { label: "2027-Mar-01", quantities: [25, 154, "200+", "200+", 184, 55] },
  ],
  inventoryNote: "Navy counts transcribed from the supplied snapshot, not a live feed or reserved inventory. The March 1, 2027 row is a supplier projection, not an additional shipment to add to ASAP stock or a delivery promise. “200+” is not an exact count. Other sizes were not supplied.",
  sizeChartImage: ladiesVest.sizeChartImage,
  sizeChart: ladiesVest.sizeChart,
  measurementNote: ladiesVest.measurementNote,
  measureInstructions: ladiesVest.measureInstructions,
};

export const explorerWomensPresentation = {
  client: "HOLOGIC",
  title: "Champions Club 2027",
  description: "Individual branded views extracted from proof pages 7–9. Explore the undecorated garment, product details and immediate inventory separately.",
  pages: [
    "On model — front & custom placket", "Garment — angled back",
    "Garment — alternate back", "Garment — straight back", "Garment — front",
    "On model — chest detail", "On model — angled front",
    "On model — back", "On model — front",
  ].map((detail, i) => ({
    id: i + 1, title: explorerWomens.name, detail,
    thumbnail: `${base}proof-${i + 1}-600.webp`,
    image: `${base}proof-${i + 1}-2000.webp`, width: 2000, height: 2000,
  })),
};
