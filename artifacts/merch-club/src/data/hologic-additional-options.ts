import type { ProductResearchData, Quantity } from "@/components/showroom/product-research";
import { ladiesVest } from "./hologic-ladies-vest";
import { mensMeasureInstructions, mensSizeChart } from "./hologic-mens-sizing";

const root = "/showroom/hologic";
const imageRoot = `${import.meta.env.BASE_URL}images/showrooms/hologic/`;
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const stock = (sizeNames: string[], counts: Quantity[]) =>
  sizeNames.map((size, i) => ({ size, quantity: counts[i] }));
const photos = (folder: string, names: string[], prefix = "view") =>
  names.map((label, i) => ({
    id: i + 1, label, thumbnail: `${imageRoot}${folder}/${prefix}-${i + 1}-600.webp`,
    image: `${imageRoot}${folder}/${prefix}-${i + 1}-2000.webp`, width: 2000, height: 2000,
  }));
const base: Pick<ProductResearchData, "inventory" | "inventoryNote" | "sizeChart" | "measurementNote" | "measureInstructions" | "backPath" | "backLabel"> = {
  inventory: [], inventoryNote: "Supplied stock snapshot, not live or reserved stock. Confirm availability before ordering.",
  sizeChart: [], measurementNote: "A style-specific size guide has not yet been verified.",
  measureInstructions: [], backPath: root, backLabel: "Back to all options",
};
const womensSizing = {
  sizeChart: ladiesVest.sizeChart, sizeChartImage: ladiesVest.sizeChartImage,
  measurementNote: ladiesVest.measurementNote, measureInstructions: ladiesVest.measureInstructions,
};
const mensSizing = {
  sizeChart: mensSizeChart,
  sizeChartImage: `${imageRoot}loft-mens/mens-size-chart.png`,
  measurementNote: "Levelwear men's body measurements in inches, not garment measurements.",
  measureInstructions: mensMeasureInstructions,
};
const reference = {
  mockupsPending: true,
  photoCaption: "Undecorated supplier reference — custom HOLOGIC mockups pending",
  intro: "Explore the supplier garment while custom HOLOGIC mockups are being prepared. These reference images do not show proposed decoration.",
};

export const luxeBomber: ProductResearchData = {
  ...base, ...reference, name: "Luxe Signature Bomber", path: `${root}/us07l-details`,
  mockupsPending: false, backPath: `${root}/us07l`, backLabel: "Back to Luxe Bomber presentation",
  photoCaption: "Undecorated supplier reference — see the presentation for proposed decoration",
  intro: "Original undecorated supplier references for the unisex snap-front bomber. The presentation includes proposed HEALTH chest, HOLOGIC sleeve and Champions Club nape decoration.",
  sizingPending: true,
  sourceUrl: "https://us.levelwear.com/products/luxe-signature-bomber",
  sourceLabel: "Product details from Levelwear",
  specifications: [
    { label: "Style", value: "US07L — Luxe Signature Bomber" },
    { label: "Fit", value: "Unisex, oversized drop shoulder" },
    { label: "Fabric", value: "50% Recycled Polyester, 43% Viscose, 7% Spandex" },
    { label: "Colors presented", value: "Candied Ginger and Navy" },
    { label: "Closure", value: "Snap front — not a full zip" },
  ],
  features: ["Oversized drop shoulder silhouette", "Snap closure", "Welted side pockets", "Ribbed neck trim, body band and sleeve cuffs"],
  photos: photos("us07l", ["Candied Ginger — supplier reference", "Navy — supplier reference"]),
  inventoryGroups: [
    { label: "Candied Ginger", inventory: stock(sizes, [23, 103, 168, "200+", 148, 59]) },
    { label: "Navy", inventory: stock(sizes, [68, "200+", "200+", "200+", "200+", 147]) },
  ],
  inventoryNote: "ASAP counts transcribed separately for each supplied color. Colors are not pooled. “200+” is the supplier's lower-bound notation, not an exact count. This is not a live stock feed or reserved inventory.",
};

export const controlWomens: ProductResearchData = {
  ...base, ...reference, ...womensSizing,
  name: "Control Women's Full Zip Jacket", path: `${root}/wp20l-details`,
  mockupsPending: false, backPath: `${root}/wp20l`, backLabel: "Back to women's Control presentation",
  photoCaption: "Undecorated supplier reference — see the presentation for proposed HOLOGIC decoration",
  intro: "Original supplier photographs of the undecorated garment, for fit and construction. Proposed HOLOGIC, HEALTH and Champions Club decoration is shown in the presentation.",
  sourceUrl: "https://us.levelwear.com/products/control-womens-full-zip-jacke",
  sourceLabel: "Product details from Levelwear",
  specifications: [
    { label: "Style", value: "WP20L — Control" }, { label: "Shell", value: "100% Polyester" },
    { label: "Insulation", value: "Polyester fill" },
    { label: "Reference photo color", value: "Navy — inventory screenshot did not identify a color" },
  ],
  features: ["Lightweight", "Quilted woven with insulation on chest", "Two-way Vislon zipper", "Secured zip pockets", "Articulated sleeves", "Inner storm cuff", "Modern, relaxed fit"],
  photos: photos("wp20l", ["Navy — front reference", "Navy — supplier reference 2", "Navy — supplier reference 3"]),
  inventory: stock(sizes, [95, "200+", "200+", "200+", "200+", 145]),
  inventoryNote: "ASAP stock transcribed from the supplied screenshot. The screenshot did not identify the color; confirm it before ordering. 3XL was crossed out in the selector and no quantity was supplied. “200+” is not exact. Photos show Navy for reference, not a confirmation that these stock counts apply to Navy.",
};

export const controlMens: ProductResearchData = {
  ...base, ...reference, ...mensSizing,
  name: "Control Men's Full Zip Jacket", path: `${root}/wp52l-details`,
  mockupsPending: false, backPath: `${root}/wp52l`, backLabel: "Back to men's Control presentation",
  photoCaption: "Undecorated supplier reference — see the presentation for proposed HOLOGIC decoration",
  intro: "Original supplier photographs of the undecorated garment, for fit and construction. Proposed HOLOGIC, HEALTH and Champions Club decoration is shown in the presentation.",
  sourceUrl: "https://us.levelwear.com/products/control-mens-jacket",
  sourceLabel: "Product details from Levelwear",
  specifications: [
    { label: "Style", value: "WP52L — Control" }, { label: "Shell", value: "100% Polyester" },
    { label: "Insulation", value: "Polyester fill" }, { label: "Reference photo color", value: "Navy" },
  ],
  features: ["Lightweight", "Quilted woven with insulation on chest", "Two-way Vislon zipper", "Secured zip pockets", "Articulated sleeves", "Adjustable cuff", "Modern, relaxed fit"],
  photos: photos("wp52l", ["Navy — front reference", "Navy — supplier reference 2", "Navy — supplier reference 3"]),
  inventoryPending: true,
  inventoryNote: "No inventory snapshot has been supplied for WP52L. Availability is unknown, not zero; retail website availability is not used as corporate inventory.",
};

const rainierFeatures = [
  "PrimaLoft® Silver Insulation made from 70% recycled polyester",
  "Contains GRS-certified post-consumer recycled polyester",
  "Wind and water resistant", "Concealed stowaway hood packs inside collar",
  "Packs into its own pocket", "Full zip with front side pockets",
  "CB logo at left sleeve", "Machine washable",
];
const cbSizes = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL"];
const rainierSpecs = [
  { label: "Shell", value: "100% Nylon" },
  { label: "Insulation", value: "PrimaLoft® Silver — 70% recycled polyester, down alternative" },
];
export const rainierWomens: ProductResearchData = {
  ...base, sizingPending: true,
  name: "Rainier Women's Full Zip Puffer Jacket", path: `${root}/rainier-womens-details`,
  intro: "Browse the individual branded views from the supplied HOLOGIC proof, plus an undecorated Dark Navy/Silver reference showing the alternate zipper trim for women's XL.",
  backPath: `${root}/rainier-womens`, backLabel: "Back to women's Rainier presentation",
  sourceUrl: "https://cutterbuck.com/cutter-buck-rainier-recycled-insulated-puffer-womens-full-zip-jacket",
  sourceLabel: "Product details from Cutter & Buck",
  specifications: [
    { label: "Style", value: "LCO00007 — Rainier" }, ...rainierSpecs,
    { label: "Presented trim", value: "Original proof: blue zipper. XL alternative: navy with grey/silver zipper." },
  ],
  features: rainierFeatures,
  photos: [
    ...photos("rainier-womens", ["HOLOGIC proof — front", "HOLOGIC proof — side", "Champions Club proof — back"], "proof"),
    { id: 4, label: "XL alternative — Dark Navy/Silver, undecorated reference", thumbnail: `${imageRoot}rainier-womens/alternate-xl-600.webp`, image: `${imageRoot}rainier-womens/alternate-xl-2000.webp`, width: 2000, height: 2000 },
  ],
  photoCaption: "Branded proof views; the XL zipper alternative is an undecorated color/trim reference",
  availabilityNotice: {
    title: "Women's XL uses a different zipper trim",
    body: "The original option has only 1 XL unit in the supplied snapshot. For XL, use the navy with grey/silver zipper alternative: 366 units across the three supplied on-hand rows. The zipper trim differs from the blue-zipper proof and should be confirmed on the final decoration proof.",
  },
  inventoryGroups: [
    { label: "Original proof option — blue zipper", note: "Combined Seattle and Cincinnati on-hand stock. XL is low.", inventory: stock(cbSizes, [0, 145, 387, 353, 154, 1, 142, 32, 0, 0]) },
    { label: "XL alternative — navy with grey/silver zipper", note: "XL only: 249 + 37 + 80 = 366. Separate color/trim substitution; not added to original-option XL stock.", inventory: [{ size: "XL", quantity: 366 }] },
  ],
  inventoryNote: "Transcribed on-hand inventory only; order-quantity zeros are not stock. Original-option counts combine Seattle and Cincinnati. The alternate XL crop supplied three on-hand counts but no warehouse labels, so no warehouse names are assigned to that alternative. Confirm stock and trim before ordering.",
};

export const rainierMens: ProductResearchData = {
  ...base, sizingPending: true,
  name: "Rainier Men's Full Zip Puffer Jacket", path: `${root}/rainier-mens-details`,
  intro: "These individual model views are taken from the supplied HOLOGIC and Champions Club proof. Product specifications and supplied stock are shown below.",
  backPath: `${root}/rainier-mens`, backLabel: "Back to men's Rainier presentation",
  sourceUrl: "https://cutterbuck.com/cutter-buck-rainier-recycled-insulated-puffer-mens-full-zip-jacket",
  sourceLabel: "Product details from Cutter & Buck",
  specifications: [{ label: "Style", value: "MCO00018 — Rainier" }, ...rainierSpecs],
  features: [...rainierFeatures, "Fully lined"],
  photos: photos("rainier-mens", ["HOLOGIC proof — front", "HOLOGIC proof — side", "Champions Club proof — back"], "proof"),
  photoCaption: "Branded HOLOGIC presentation proof — individual view from PDF page 1",
  inventory: stock(["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL"], [0, 271, 535, 667, 556, 309, 35, 0, 0, 0]),
  inventoryNote: "Combined on-hand counts from Seattle, Cincinnati and Dallas in the supplied screenshot: 396 + 428 + 1,549 = 2,373 units. Order-quantity zeros are not inventory. This is a snapshot, not live or reserved stock.",
};

const tensonSpecs = [
  { label: "Shell", value: "93% Polyamide, 7% Elastane" },
  { label: "Contrast fleece", value: "90% Recycled Polyester, 10% Elastane" },
  { label: "Presented color", value: "Tenson Dark Navy" },
];
const tensonFeatures = [
  "Quilted front and back with thin insulation", "Lightweight and stretchy",
  "Windproof", "Quick drying and thermal regulating",
  "Articulated sleeves", "Thumb loops", "Zippered front pockets", "Full-zip midlayer",
];
export const tensonMens: ProductResearchData = {
  ...base, sizingPending: true,
  name: "Tenson TXlite Solvik Men's Hybrid Full Zip", path: `${root}/tenson-mens-details`,
  intro: "Explore the branded Dark Navy front and back from the supplied proof, with separate close-ups of the garment's cuff and thumb-loop construction.",
  backPath: `${root}/tenson-mens`, backLabel: "Back to men's Tenson presentation",
  sourceUrl: "https://ada.threadfellows.com/products/tenson-mens-txlite-solvik-recycled-hybrid-midlayer-jacket",
  sourceLabel: "Product details — verified MTO00003 distributor listing",
  specifications: [{ label: "Style", value: "MTO00003 — TXlite Solvik Recycled Hybrid Midlayer" }, ...tensonSpecs],
  features: tensonFeatures,
  photos: photos("tenson-mens", ["HOLOGIC proof — front", "Champions Club proof — back", "Thumb-loop detail — alternate dark color in supplied proof", "Navy cuff detail"], "proof"),
  photoCaption: "Individual views from supplied PDF page 3; detail photos show construction",
  inventory: stock(["XS", "S", "M", "L", "XL", "XXL", "XXXL", "4XL", "5XL", "6XL"], [0, 172, 549, 1012, 953, 519, 140, 70, 0, 0]),
  inventoryNote: "Tenson Dark Navy on-hand counts combine Seattle and Dallas: 1,686 + 1,729 = 3,415 units in the supplied snapshot. The ordering link's selected color is not used to override your specified Dark Navy presentation. Not live or reserved stock.",
};
export const tensonWomens: ProductResearchData = {
  ...base, ...reference, sizingPending: true,
  name: "Tenson TXlite Solvik Women's Hybrid Full Zip", path: `${root}/tenson-womens`,
  sourceUrl: "https://ada.threadfellows.com/products/tenson-womens-txlite-solvik-recycled-hybrid-midlayer-jacket",
  sourceLabel: "Product details — verified LTO00003 distributor listing",
  specifications: [{ label: "Style", value: "LTO00003 — TXlite Solvik Recycled Hybrid Midlayer" }, ...tensonSpecs],
  features: tensonFeatures,
  photos: photos("tenson-womens", ["Dark Navy — undecorated women's supplier reference"]),
  inventory: stock(cbSizes, [0, 66, 298, 413, 378, 262, 166, 51, 0, 0]),
  inventoryNote: "Tenson Dark Navy on-hand counts combine Seattle and Dallas: 796 + 838 = 1,634 units in the supplied snapshot. Order-quantity zeros are not inventory. Not live or reserved stock.",
};

export const additionalResearch = {
  us07l: luxeBomber, wp20l: controlWomens, wp52l: controlMens,
  "rainier-womens": rainierWomens, "rainier-mens": rainierMens,
  "tenson-mens": tensonMens, "tenson-womens": tensonWomens,
};
