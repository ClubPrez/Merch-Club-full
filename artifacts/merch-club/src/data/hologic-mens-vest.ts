import { mensMeasureInstructions, mensSizeChart } from "./hologic-mens-sizing";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/loft-mens/`;

export const mensVest = {
  name: "Loft Mens Quilted Vest",
  path: "/showroom/hologic/loft-mens-vest",
  backPath: "/showroom/hologic/quarter-zip",
  backLabel: "Back to Quarter Zip collection",
  specifications: [
    { label: "Shell", value: "100% Nylon" },
    { label: "Lining", value: "100% Polyester" },
    { label: "Insulation", value: "70% Down / 30% Feather" },
  ],
  features: ["Ribbed collar", "Laser quilted"],
  photos: [
    "Front view", "Front angled view", "Side view", "Back view",
    "Back angled view", "Back construction detail", "Open front and lining",
    "On model — front", "On model — back", "On model — side",
    "On model — pocket detail", "Additional styling view",
  ].map((label, index) => ({
    id: index + 1, label,
    thumbnail: `${base}view-${index + 1}-600.jpg`,
    image: `${base}view-${index + 1}-2000.jpg`,
    width: 2000, height: 2000,
  })),
  inventory: [
    { size: "S", quantity: 36 }, { size: "M", quantity: 144 },
    { size: "L", quantity: 156 }, { size: "XL", quantity: 130 },
    { size: "XXL", quantity: 67 },
  ],
  inventoryNote:
    "Supplier inventory snapshot supplied for this presentation, not a live stock feed. Availability may change and must be confirmed before ordering. Stock for other sizes was not supplied.",
  inventoryImage: `${base}inventory-snapshot.png`,
  sizeChartImage: `${base}mens-size-chart.png`,
  sizeChart: mensSizeChart,
  measurementNote: "Men's body measurements in inches, not garment measurements.",
  measureInstructions: mensMeasureInstructions,
};
