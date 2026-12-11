const root = "/showroom/hologic";
const images = `${import.meta.env.BASE_URL}images/showrooms/hologic/`;

export interface ShowroomOptionCard {
  id: string;
  label: string;
  name: string;
  presentationPath: string;
  researchPath: string;
  image: string;
  availabilityLabel: string;
  availabilityDetail: string;
  priceLabel?: string;
}

/** Final selected garments featured at /showroom/hologic. */
export const finalSelectionOptions: ShowroomOptionCard[] = [
  {
    id: "rainier-mens",
    label: "Rainier · Men",
    name: "Cutter & Buck Rainier Recycled Insulated Puffer Men's Full Zip Jacket",
    presentationPath: `${root}/rainier-mens`,
    researchPath: `${root}/rainier-mens-details`,
    image: `${images}rainier-mens/final-front-600.webp`,
    priceLabel: "$164.42 / jacket · MSRP $200 (Save $35.58)",
    availabilityLabel: "Total inventory: 2,362 units (S–XXXL)",
    availabilityDetail:
      "Updated final mockups with right-chest HOLOGIC, right-sleeve HEALTH, and gold Champions Club back yoke. Combined total inventory as of Dec 11, 2026.",
  },
  {
    id: "rainier-womens",
    label: "Rainier · Women",
    name: "Cutter & Buck Rainier Recycled Insulated Puffer Women's Full Zip Jacket",
    presentationPath: `${root}/rainier-womens`,
    researchPath: `${root}/rainier-womens-details`,
    image: `${images}rainier-womens/final-front-600.webp`,
    priceLabel: "$164.42 / jacket · MSRP $200 (Save $35.58)",
    availabilityLabel: "Total inventory: 1,564 units (XS–XXXL)",
    availabilityDetail:
      "Updated final mockups with left-chest HOLOGIC, right-sleeve HEALTH, and gold Champions Club back yoke. Combined total inventory as of Dec 11, 2026.",
  },
];

/** Archived white/shell apparel options accessible at /showroom/hologic/white-apparel-archive. */
export const whiteApparelArchiveOptions: ShowroomOptionCard[] = [
  {
    id: "cascade-sherpa-mens",
    label: "Cascade Sherpa · Men",
    name: "Cutter & Buck Cascade Sherpa Full-Zip",
    presentationPath: `${root}/cascade-sherpa-mens`,
    researchPath: `${root}/cascade-sherpa-mens`,
    image: `${images}cascade-sherpa-mens/front-600.webp`,
    priceLabel: "$93.17 / unit · all-inclusive",
    availabilityLabel: "Shell/Navy Blue · 2,591 units total (S–3XL)",
    availabilityDetail:
      "Official Cutter & Buck sizing and supplier photos, preserved in archive for reference.",
  },
  {
    id: "cascade-sherpa-womens",
    label: "Cascade Sherpa · Women",
    name: "Cutter & Buck Cascade Sherpa Women's Full-Zip",
    presentationPath: `${root}/cascade-sherpa-womens`,
    researchPath: `${root}/cascade-sherpa-womens`,
    image: `${images}cascade-sherpa-womens/front-600.webp`,
    availabilityLabel: "Shell/Navy Blue · 2,212 units total (XS–3XL)",
    availabilityDetail:
      "Official Cutter & Buck sizing and supplier photos, preserved in archive for reference.",
  },
  {
    id: "alec-mens",
    label: "Alec · Men",
    name: "Levelwear Alec Men's Full-Zip",
    presentationPath: `${root}/alec-mens`,
    researchPath: `${root}/alec-mens`,
    image: `${images}alec-mens/front-600.webp`,
    availabilityLabel: "White (001) · Strong ASAP stock (S–XXXL)",
    availabilityDetail:
      "Peached stretch full-zip in White (JL57L) with underarm mesh ventilation and immediate ASAP stock across S–XXXL.",
  },
  {
    id: "alyssa-womens",
    label: "Alyssa · Women",
    name: "Levelwear Alyssa Women's Full-Zip",
    presentationPath: `${root}/alyssa-womens`,
    researchPath: `${root}/alyssa-womens`,
    image: `${images}alyssa-womens/front-600.webp`,
    availabilityLabel: "White (001) · Deep ASAP stock (XS–XXL)",
    availabilityDetail:
      "Stretch knit full-zip midlayer in White (JL01L) with 200+ ASAP units across S–XL, 162 XS and 122 XXL.",
  },
  {
    id: "iconic-racer-mens",
    label: "Iconic Racer · Men",
    name: "Members Only Men's Classic Iconic Racer",
    presentationPath: `${root}/iconic-racer-mens`,
    researchPath: `${root}/iconic-racer-mens`,
    image: `${images}iconic-racer-mens/front-600.webp`,
    availabilityLabel: "White · Inventory pending",
    availabilityDetail:
      "Classic slim-fit racer jacket in White (MM070111) with official Members Only photography and sizing.",
  },
  {
    id: "iconic-racer-womens",
    label: "Iconic Racer · Women",
    name: "Members Only Women's Classic Iconic Racer",
    presentationPath: `${root}/iconic-racer-womens`,
    researchPath: `${root}/iconic-racer-womens`,
    image: `${images}iconic-racer-womens/front-600.webp`,
    availabilityLabel: "White · Inventory pending",
    availabilityDetail:
      "Women's slim-fit racer jacket in White (ML120111) with official Members Only photography and sizing.",
  },
];

/** Backwards-compatible alias for any callers referencing the white options list. */
export const updatedApparelOptions = whiteApparelArchiveOptions;

/** Earlier snap-closure option retained separately from the Navy Full-Zip Archive. */
export const earlierSnapOption: ShowroomOptionCard = {
  id: "us07l",
  label: "Luxe Bomber",
  name: "Luxe Signature Bomber",
  presentationPath: `${root}/us07l`,
  researchPath: `${root}/us07l-details`,
  image: `${images}us07l/custom/health_logo_left_chest_ghost_mockup_8-600.webp`,
  availabilityLabel: "Earlier snap-closure option · Two color inventories",
  availabilityDetail:
    "16 branded views, on-model images first. Candied Ginger and Navy. Retained separately because it uses a snap closure rather than a full zip.",
};

/** Archived navy/full-zip jacket collection accessible at /showroom/hologic/navy-full-zip-archive. */
export const navyFullZipArchiveOptions: ShowroomOptionCard[] = [
  {
    id: "stealth-womens",
    label: "Stealth · Women",
    name: "Cutter & Buck Stealth Recycled Hybrid Quilted Women's Windbreaker Jacket",
    presentationPath: `${root}/stealth-womens`,
    researchPath: `${root}/stealth-womens`,
    image: `${images}stealth-womens/hologic-front-600.webp`,
    availabilityLabel: "Liberty Navy · 2,042 units total",
    availabilityDetail:
      "Combined on-hand stock by size. HOLOGIC, HEALTH and Champions Club mockups.",
  },
  {
    id: "stealth-mens",
    label: "Stealth · Men",
    name: "Cutter & Buck Stealth Recycled Hybrid Quilted Men's Windbreaker Jacket",
    presentationPath: `${root}/stealth-mens`,
    researchPath: `${root}/stealth-mens`,
    image: `${images}stealth-mens/hologic-front-600.webp`,
    availabilityLabel: "Liberty Navy · 1,408 units total",
    availabilityDetail:
      "Combined on-hand stock by size. Medium limited to 14 units.",
  },
  {
    id: "explorer-mens",
    label: "Explorer · Men",
    name: "Explorer Men's Full Zip Jacket",
    presentationPath: `${root}/explorer-mens`,
    researchPath: `${root}/explorer-mens-jacket`,
    image: `${images}explorer-mens/view-8-600.webp`,
    availabilityLabel: "March 1, 2027 restock",
    availabilityDetail:
      "Delayed men's option. Supplied ASAP counts do not cover a full size run.",
  },
  {
    id: "explorer-womens",
    label: "Explorer · Women",
    name: "Explorer Women's Full Zip Jacket",
    presentationPath: `${root}/explorer-womens`,
    researchPath: `${root}/explorer-womens-jacket`,
    image: `${images}explorer-womens/proof-1-600.webp`,
    availabilityLabel: "Immediate stock supplied",
    availabilityDetail: "Branded views, garment photos and XS–XXL inventory.",
  },
  {
    id: "wp20l",
    label: "Control · Women",
    name: "Control Women's Full Zip Jacket",
    presentationPath: `${root}/wp20l`,
    researchPath: `${root}/wp20l-details`,
    image: `${images}wp20l/custom/hologic-logo-left-chest-model-mockup-1-600.webp`,
    availabilityLabel: "17 proposed decoration views",
    availabilityDetail:
      "HOLOGIC, HEALTH and Champions Club mockups. Inventory supplied; stock color needs confirmation.",
  },
  {
    id: "wp52l",
    label: "Control · Men",
    name: "Control Men's Full Zip Jacket",
    presentationPath: `${root}/wp52l`,
    researchPath: `${root}/wp52l-details`,
    image: `${images}wp52l/custom/hologic-logo-left-chest-model-mockup-6-600.webp`,
    availabilityLabel: "15 proposed decoration views",
    availabilityDetail:
      "HOLOGIC, HEALTH and Champions Club mockups. Inventory not yet supplied.",
  },
  {
    id: "tenson-mens",
    label: "Tenson · Men",
    name: "Tenson TXlite Solvik Men's Hybrid Full Zip",
    presentationPath: `${root}/tenson-mens`,
    researchPath: `${root}/tenson-mens-details`,
    image: `${images}tenson-mens/proof-1-600.webp`,
    availabilityLabel: "Dark Navy inventory supplied",
    availabilityDetail: "Branded views with total stock by size.",
  },
  {
    id: "tenson-womens",
    label: "Tenson · Women",
    name: "Tenson TXlite Solvik Women's Hybrid Full Zip",
    presentationPath: `${root}/tenson-womens`,
    researchPath: `${root}/tenson-womens`,
    image: `${images}tenson-womens/view-1-600.webp`,
    availabilityLabel: "Dark Navy inventory supplied",
    availabilityDetail: "Women's companion garment, with Dark Navy stock by size.",
  },
];

/** Combined registry of all non-quarter-zip options for lookup/compatibility. */
export const showroomOptions: ShowroomOptionCard[] = [
  ...finalSelectionOptions,
  ...whiteApparelArchiveOptions,
  earlierSnapOption,
  ...navyFullZipArchiveOptions,
];
