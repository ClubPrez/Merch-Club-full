import { mensMeasureInstructions, mensSizeChart } from "./hologic-mens-sizing";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/herring-mens/`;

export const mensQuarterZip = {
  name: "Herring Men's Quarter-Zip",
  path: "/showroom/hologic/herring-mens-quarter-zip",
  backPath: "/showroom/hologic/quarter-zip",
  backLabel: "Back to Quarter Zip collection",
  specifications: [
    { label: "Main fabric", value: "63% Polyester, 25% Nylon, 12% Spandex" },
    { label: "Contrast", value: "Recycled Polyester/Spandex" },
  ],
  features: [
    "Contrast solid panel at front and back yoke",
    "Quarter zip with stand-up collar",
    "Forward shoulder seams",
    "Self fabric sleeve cuffs",
  ],
  photos: [
    "Front view", "Front angled view", "Alternate angled view", "Back view",
    "Garment construction detail", "On model — front", "On model — back",
    "On model — side", "On model — angled view", "On model — shoulder detail",
  ].map((label, index) => ({
    id: index + 1, label,
    thumbnail: `${base}view-${index + 1}-600.jpg`,
    image: `${base}view-${index + 1}-2000.jpg`,
    width: 2000, height: 2000,
  })),
  inventory: [
    { size: "S", quantity: 183 }, { size: "M", quantity: "200+" },
    { size: "L", quantity: "200+" }, { size: "XL", quantity: "200+" },
    { size: "XXL", quantity: "200+" }, { size: "XXXL", quantity: 68 },
  ],
  incomingInventory: [
    { label: "2027-Jan-17", quantities: ["200+", "200+", "200+", "200+", "200+", 110] },
    { label: "2027-Feb-27", quantities: ["200+", "200+", "200+", "200+", "200+", "200+"] },
  ],
  inventoryNote:
    "Supplier inventory snapshot supplied for this presentation, not a live stock feed. ASAP is the supplied current-availability row; dated rows are supplier projections, not guaranteed or reserved stock. Availability and future quantities must be confirmed before ordering. “200+” is reported as supplied, not an exact count.",
  inventoryImage: `${base}inventory-snapshot.png`,
  sizeChartImage: `${base}mens-size-chart.png`,
  sizeChart: mensSizeChart,
  measurementNote: "Men's body measurements in inches, not garment measurements.",
  measureInstructions: mensMeasureInstructions,
};
