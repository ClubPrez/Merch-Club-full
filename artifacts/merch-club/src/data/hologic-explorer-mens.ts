import { mensMeasureInstructions, mensSizeChart } from "./hologic-mens-sizing";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/explorer-mens/`;
const referenceBase = `${import.meta.env.BASE_URL}images/showrooms/hologic/loft-mens/`;

export const explorerMens = {
  name: "Explorer Men's Full Zip Jacket",
  path: "/showroom/hologic/explorer-mens-jacket",
  backPath: "/showroom/hologic/explorer-mens",
  backLabel: "Back to men's Explorer presentation",
  sourceUrl: "https://us.levelwear.com/products/explorer",
  sourceLabel: "Product details from Levelwear",
  specifications: [
    { label: "Style", value: "XT80L — Explorer" },
    { label: "Presented color", value: "Navy (003)" },
    { label: "Main fabric", value: "91% Recycled Polyester, 9% Spandex" },
    { label: "Insulation", value: "Polyester fill" },
  ],
  features: [
    "Moisture wicking",
    "Anti-static",
    "Anti-pilling",
    "Quilted contrast front panels",
    "Two-way front zip with stand-up collar",
    "Zippered front pockets",
    "Raglan sleeves",
    "Bungee cord adjustable hem",
  ],
  availabilityNotice: {
    title: "Delayed option — March 1, 2027 availability",
    body: "Plan this men's option around the March 1, 2027 supplier restock. The limited ASAP quantities in the inventory snapshot do not cover a full size run. Delivery would follow stock confirmation, decoration and shipping; March 1 is not a promised delivery date.",
  },
  decoration: {
    title: "Custom HOLOGIC placket",
    description: "A proposed custom HOLOGIC-branded inner placket is shown in the apparel gallery above. This is custom decoration, not a feature of the undecorated reference garment.",
    image: `${base}hologic-placket.png`,
  },
  photos: [
    "Front view", "Front angled view", "Alternate front view",
    "Back view", "Back angled view", "Alternate back view", "Open front",
    "On model — front", "On model — back", "On model — angled view",
    "On model — side", "On model — chest detail", "On model — full-length view",
  ].map((label, index) => ({
    id: index + 1,
    label,
    thumbnail: `${base}view-${index + 1}-600.webp`,
    image: `${base}view-${index + 1}-2000.webp`,
    width: index === 12 ? 1333 : 2000,
    height: 2000,
  })),
  inventory: [
    { size: "S", quantity: 54 }, { size: "M", quantity: 20 },
    { size: "L", quantity: 0 }, { size: "XL", quantity: 0 },
    { size: "XXL", quantity: 0 }, { size: "XXXL", quantity: 14 },
    { size: "XXXXL", quantity: 0 },
  ],
  incomingInventory: [
    { label: "2027-Mar-01", quantities: [120, "200+", "200+", "200+", "200+", 89, 10] },
  ],
  inventoryNote: "Navy supplier inventory transcribed from the supplied snapshot, not a live stock feed or reserved inventory. Zero means zero in the supplied ASAP row. The March 1, 2027 row is a supplier availability projection, not a delivery date or an additional shipment to add to ASAP stock. Confirm all availability before ordering. “200+” is reported as supplied and is not an exact count.",
  sizeChartImage: `${referenceBase}mens-size-chart.png`,
  sizeChart: mensSizeChart,
  measurementNote: "Levelwear men's body measurements in inches, not garment measurements.",
  measureInstructions: mensMeasureInstructions,
};

export const explorerPresentation = {
  client: "HOLOGIC",
  title: "Champions Club 2027",
  description: "Full-zip apparel options prepared for HOLOGIC by Merch Club.",
  pages: [
    { sourcePage: 4, detail: "Branding & placket detail" },
    { sourcePage: 5, detail: "Garment & custom HOLOGIC placket" },
    { sourcePage: 6, detail: "On model — front, back & styling" },
  ].map((page, index) => ({
    id: index + 1,
    title: explorerMens.name,
    detail: page.detail,
    thumbnail: `${base}board-${page.sourcePage}-600.webp`,
    image: `${base}board-${page.sourcePage}-2000.webp`,
    width: 1545,
    height: 2000,
  })),
};
