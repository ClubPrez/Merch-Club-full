import type { ControlMockup } from "./hologic-control-mockups";

const base = `${import.meta.env.BASE_URL}images/showrooms/hologic/us07l/custom/`;
// Names say "Ghost" even for on-model images. Classification follows the actual
// artwork, not the filename. Keep the four model views first.
const views: [string, "Model" | "Garment", "Hologic" | "Health" | "Champions Club", string][] = [
  ["Health_Logo_Left_Chest_Ghost_Mockup_8", "Model", "Health", "Candied Ginger — on model, hand in pocket"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_9", "Model", "Health", "Candied Ginger — on model, front"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_10", "Model", "Health", "Candied Ginger — on model, angled front and sleeve"],
  ["Champions_Logo_Back_of_nape_Ghost_Mockup_7", "Model", "Champions Club", "Candied Ginger — on model, back of nape and sleeve"],
  ["Health_Logo_Left_Chest__Ghost_Mockup_1", "Garment", "Health", "Navy — open front"],
  ["Health_Logo_Left_Chest__Ghost_Mockup_3", "Garment", "Health", "Navy — straight front"],
  ["Health_Logo_Left_Chest__Ghost_Mockup_4", "Garment", "Health", "Navy — angled front and HOLOGIC sleeve"],
  ["Health_Logo_Left_Chest__Ghost_Mockup_5", "Garment", "Health", "Navy — alternate front"],
  ["Health_Logo_Left_Chest__Ghost_Mockup_6", "Garment", "Health", "Navy — alternate angle"],
  ["Champions_Club_Logo_Back_of_nape_Ghost_Mockup_2", "Garment", "Champions Club", "Navy — back of nape and HOLOGIC sleeve"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_1", "Garment", "Health", "Candied Ginger — straight front"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_2", "Garment", "Health", "Candied Ginger — angled front and HOLOGIC sleeve"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_3", "Garment", "Health", "Candied Ginger — alternate angle"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_5", "Garment", "Health", "Candied Ginger — open front"],
  ["Health_Logo_Left_Chest_Ghost_Mockup_6", "Garment", "Health", "Candied Ginger — alternate front"],
  ["Champions_Logo_Back_of_nape_Ghost_Mockup_4", "Garment", "Champions Club", "Candied Ginger — back of nape and HOLOGIC sleeve"],
];

export const bomberMockups: ControlMockup[] = views.map(([source, kind, group, detail]) => ({
  product: "us07l", kind, group,
  label: `${group === "Health" ? "HEALTH" : group} — ${detail.replaceAll(" — ", " · ")}`,
  thumbnail: `${base}${source.toLowerCase()}-600.webp`,
  image: `${base}${source.toLowerCase()}-1200.webp`,
  width: 1024, height: 1024, source,
}));
