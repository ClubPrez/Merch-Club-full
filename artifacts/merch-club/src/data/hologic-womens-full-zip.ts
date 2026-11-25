import { ladiesVest } from "./hologic-ladies-vest";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/herring-womens/`;

export const womensFullZip = {
  name: "Herring Women's Full Zip",
  path: "/showroom/hologic/herring-womens-full-zip",
  backPath: "/showroom/hologic/quarter-zip",
  backLabel: "Back to Quarter Zip collection",
  specifications: [
    { label: "Main fabric", value: "63% Polyester, 25% Nylon, 12% Spandex" },
  ],
  features: [
    "Herringbone jacquard self-fabric with peached face and brushed back",
    "Full front zip with stand-up collar",
    "Zippered front pockets",
    "High-low hem detail",
  ],
  photos: [
    "Front view", "Front angled view", "Alternate angled view", "Back view",
    "Open front and fabric detail", "On model — front", "On model — back",
    "On model — side", "On model — fit", "On model — collar detail",
  ].map((label, index) => ({
    id: index + 1, label,
    thumbnail: `${base}view-${index + 1}-600.jpg`,
    image: `${base}view-${index + 1}-2000.jpg`,
    width: 2000, height: 2000,
  })),
  inventory: [
    { size: "XS", quantity: 68 }, { size: "S", quantity: "200+" },
    { size: "M", quantity: "200+" }, { size: "L", quantity: "200+" },
    { size: "XL", quantity: 126 }, { size: "XXL", quantity: 1 },
  ],
  incomingInventory: [
    { label: "2026-Dec-17", quantities: [92, "200+", "200+", "200+", "200+", 137] },
    { label: "2027-Apr-10", quantities: [146, "200+", "200+", "200+", "200+", 160] },
  ],
  inventoryNote:
    "Supplier inventory snapshot supplied for this presentation, not a live stock feed. ASAP is the supplied current-availability row; dated rows are supplier projections, not guaranteed or reserved stock. Availability and future quantities must be confirmed before ordering. “200+” is reported as supplied, not an exact count.",
  inventoryImage: `${base}inventory-snapshot.png`,
  sizeChartImage: ladiesVest.sizeChartImage,
  sizeChart: ladiesVest.sizeChart,
  measurementNote: ladiesVest.measurementNote,
  measureInstructions: ladiesVest.measureInstructions,
};
