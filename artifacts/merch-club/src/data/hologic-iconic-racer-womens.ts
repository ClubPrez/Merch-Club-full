import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/iconic-racer-womens/`;

export const iconicRacerWomensGallery: GalleryItem[] = [
  { file: "front", label: "White · on model, front", width: 960, height: 1200, kind: "Model" as const },
  { file: "full-front", label: "White · on model, full-length front", width: 1200, height: 1200, kind: "Model" as const },
  { file: "angled-full", label: "White · on model, angled styling", width: 1200, height: 1200, kind: "Model" as const },
  { file: "side-profile", label: "White · on model, side profile", width: 1200, height: 1200, kind: "Model" as const },
  { file: "back", label: "White · on model, back", width: 1200, height: 1200, kind: "Model" as const },
  { file: "garment-front", label: "White · flat-lay garment front", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "garment-back", label: "White · flat-lay garment back", width: 1200, height: 1200, kind: "Garment" as const },
  { file: "detail-collar", label: "White · double-snap throat latch, shoulder epaulettes & logo pocket", width: 1200, height: 1200, kind: "Detail" as const },
].map(({ file, ...photo }) => ({
  ...photo,
  group: "Undecorated reference",
  thumbnail: `${base}${file}-600.webp`,
  image: `${base}${file}-1200.webp`,
}));

export const iconicRacerWomens: ProductResearchData = {
  name: "Members Only Women's Classic Iconic Racer Jacket (Slim Fit)",
  path: "/showroom/hologic/iconic-racer-womens",
  backPath: "/showroom/hologic",
  backLabel: "Back to White Apparel Options",
  sourceUrl: "https://membersonly.com/products/womens-classic-iconic-racer-jacket?variant=33149409787963",
  sourceLabel: "Members Only product page (ML120111 · White)",
  description:
    "Everything from the Classic Iconic Racer Jacket tailored and sized specifically for women in crisp White — featuring clean lines, a stand collar, double-snap throat latch, shoulder epaulettes, trademark chest logo pocket and a smooth, lightweight fully lined build.",
  specifications: [
    { label: "Display name", value: "Members Only Women's Classic Iconic Racer" },
    { label: "Brand / Style", value: "Members Only · ML120111" },
    { label: "Color", value: "White" },
    { label: "Shell fabric", value: "65% polyester, 35% cotton" },
    { label: "Lining", value: "100% polyester (fully lined)" },
    { label: "Fit", value: "Slim fit (brand recommends sizing up if between sizes or for a more relaxed fit)" },
    { label: "Care", value: "Machine wash" },
  ],
  features: [
    "Tailored women's slim-fit silhouette",
    "Double-snap iconic throat latch with stand collar",
    "Signature shoulder epaulettes",
    "Trademark front chest logo pocket",
    "Full zip closure and two waist pockets",
    "Discreet inside pocket",
    "Lightweight year-round polyester/cotton shell, fully lined",
  ],
  photos: iconicRacerWomensGallery.map((photo, i) => ({ ...photo, id: i + 1 })),
  photoCaption: "Official Members Only White product photographs, shown undecorated. Ready for HOLOGIC mockups.",
  mockupsPending: true,
  inventory: [],
  inventoryPending: true,
  inventoryNote:
    "Supplier inventory snapshot for Members Only Women's Classic Iconic Racer in White has not yet been provided. Confirm current stock before ordering.",
  availabilityNotice: {
    title: "White · Inventory pending",
    body: "Supplier stock counts have not yet been supplied for the Members Only Women's Classic Iconic Racer. Official product photographs and Members Only sizing are included below.",
  },
  sizeChart: [
    { size: "XS", chest: "36", waist: "34", sleeve: "22.5" },
    { size: "S", chest: "39", waist: "37", sleeve: "23" },
    { size: "M", chest: "42", waist: "40", sleeve: "23.5" },
    { size: "L", chest: "45", waist: "43", sleeve: "24" },
    { size: "XL", chest: "48", waist: "46", sleeve: "24.5" },
    { size: "2XL", chest: "51", waist: "49", sleeve: "25" },
  ],
  measurementNote:
    "Official Members Only Women's Iconic Racer size chart (garment measurements in inches, tolerance +/- 1/2\"). Slim fit — brand recommends sizing up if between sizes.",
  measureInstructions: [
    { label: "Fit note", text: "Slim-fit jacket. Members Only recommends sizing up if you are between sizes or prefer a more relaxed fit." },
  ],
};
