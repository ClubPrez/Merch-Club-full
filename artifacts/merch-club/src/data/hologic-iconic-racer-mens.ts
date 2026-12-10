import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/iconic-racer-mens/`;

export const iconicRacerMensGallery: GalleryItem[] = [
  { file: "front", label: "White · on model, front", width: 960, height: 1200, kind: "Model" as const },
  { file: "angled-front", label: "White · on model, angled front", width: 1200, height: 1200, kind: "Model" as const },
  { file: "back", label: "White · on model, back", width: 1200, height: 1200, kind: "Model" as const },
  { file: "side-profile", label: "White · on model, side profile", width: 1200, height: 1200, kind: "Model" as const },
  { file: "lifestyle", label: "White · on model, relaxed styling", width: 1200, height: 1200, kind: "Model" as const },
  { file: "garment-front", label: "White · flat-lay garment front", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "detail-collar", label: "White · double-snap throat latch, shoulder epaulettes & logo pocket", width: 1200, height: 1200, kind: "Detail" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

export const iconicRacerMens: ProductResearchData = {
  name: "Members Only Men's Classic Iconic Racer Jacket",
  path: "/showroom/hologic/iconic-racer-mens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://membersonly.com/products/mens-classic-iconic-racer-jacket?variant=18814653562939",
  sourceLabel: "Members Only product page (MM070111 · White)",
  description:
    "The signature Members Only Classic Iconic Racer jacket in crisp White — a lightweight, fully lined slim-fit silhouette with a stand collar, double-snap throat latch, shoulder epaulettes, trademark chest logo pocket and ribbed cuffs and hem for year-round wear.",
  specifications: [
    { label: "Display name", value: "Members Only Men's Classic Iconic Racer" },
    { label: "Brand / Style", value: "Members Only · MM070111" },
    { label: "Color", value: "White" },
    { label: "Shell fabric", value: "65% polyester, 35% cotton" },
    { label: "Lining", value: "100% polyester (fully lined)" },
    { label: "Fit", value: "Slim fit (brand recommends sizing up if between sizes or for a more relaxed fit)" },
    { label: "Care", value: "Machine wash" },
  ],
  features: [
    "Double-snap iconic throat latch with stand collar",
    "Signature shoulder epaulettes",
    "Trademark front chest logo pocket",
    "Full zip closure and two waist pockets",
    "Discreet inside pocket",
    "Elasticated cuffs and hem",
    "Lightweight year-round polyester/cotton shell, fully lined",
  ],
  photos: iconicRacerMensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Official Members Only White product photographs, shown undecorated. Ready for HOLOGIC mockups.",
  mockupsPending: true,
  inventory: [],
  inventoryPending: true,
  inventoryNote:
    "Supplier inventory snapshot for Members Only Men's Classic Iconic Racer in White has not yet been provided. Confirm current stock before ordering.",
  availabilityNotice: {
    title: "White · Inventory pending",
    body: "Supplier stock counts have not yet been supplied for the Members Only Men's Classic Iconic Racer. Official product photographs and Members Only sizing are included below.",
  },
  sizeChart: [
    { size: "XS", neck: "18", chest: "40", waist: "38", sleeve: "26.3" },
    { size: "S", neck: "19", chest: "43", waist: "41", sleeve: "26.8" },
    { size: "M", neck: "20", chest: "46", waist: "44", sleeve: "27.3" },
    { size: "L", neck: "21", chest: "49", waist: "47", sleeve: "27.8" },
    { size: "XL", neck: "22", chest: "52", waist: "50", sleeve: "28.3" },
    { size: "2XL", neck: "23", chest: "55", waist: "53", sleeve: "28.8" },
  ],
  measurementNote:
    "Official Members Only Men's Classic Iconic Racer Jacket size chart (garment measurements in inches, tolerance +/- 1/2\"). Slim fit — brand recommends sizing up if between sizes.",
  measureInstructions: [
    { label: "Fit note", text: "Slim-fit jacket. Members Only recommends sizing up if you are between sizes or prefer a more relaxed fit." },
    { label: "White size range", text: "White is produced in XS–2XL (extended 3XL–5XL sizes are offered only in select non-white colors)." },
  ],
};
