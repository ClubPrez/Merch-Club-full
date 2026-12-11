import type { ProductResearchData } from "@/components/showroom/product-research";
import type { GalleryItem } from "@/components/showroom/product-gallery";
import { galleryImages } from "./hologic-gallery-images";
import { additionalResearch } from "./hologic-additional-options";
import { explorerMens } from "./hologic-explorer-mens";
import { explorerWomens } from "./hologic-explorer-womens";
import { ladiesVest } from "./hologic-ladies-vest";
import { mensVest } from "./hologic-mens-vest";
import { mensQuarterZip } from "./hologic-mens-quarter-zip";
import { womensFullZip } from "./hologic-womens-full-zip";
import { stealthWomens } from "./hologic-stealth-womens";
import { stealthMens } from "./hologic-stealth-mens";
import { cascadeSherpaMens } from "./hologic-cascade-sherpa-mens";
import { cascadeSherpaWomens } from "./hologic-cascade-sherpa-womens";
import { alecMens } from "./hologic-alec-mens";
import { alyssaWomens } from "./hologic-alyssa-womens";
import { iconicRacerMens } from "./hologic-iconic-racer-mens";
import { iconicRacerWomens } from "./hologic-iconic-racer-womens";

const root = "/showroom/hologic";

export type HologicCollection = "final-selection" | "white-archive" | "navy-full-zip" | "earlier-snap" | "quarter-zip";

export interface HologicProduct {
  id: string;
  /** canonical single-page URL */
  path: string;
  /** older URLs that now redirect here */
  aliases: string[];
  data: ProductResearchData;
  chartTitle: string;
  collection: HologicCollection;
  /** true for Quarter-Zip Archive garments (preserved for backwards compatibility) */
  archive: boolean;
  style?: string;
}

const entry = (
  id: string,
  collection: HologicCollection,
  data: ProductResearchData,
  chartTitle: string,
  aliases: string[] = [],
  style?: string,
): HologicProduct => ({
  id,
  path: `${root}/${id}`,
  aliases,
  data,
  chartTitle,
  collection,
  archive: collection === "quarter-zip",
  style,
});

export const hologicProducts: HologicProduct[] = [
  entry("rainier-mens", "final-selection", additionalResearch["rainier-mens"], "Men's size guide", ["rainier-mens-details"], "MCO00018"),
  entry("rainier-womens", "final-selection", additionalResearch["rainier-womens"], "Women's size guide", ["rainier-womens-details"], "LCO00007"),
  entry("cascade-sherpa-mens", "white-archive", cascadeSherpaMens, "Cutter & Buck men's tops size guide", [], "MCO00070SHNV"),
  entry("cascade-sherpa-womens", "white-archive", cascadeSherpaWomens, "Cutter & Buck women's tops size guide", [], "LCO00055SHNV"),
  entry("alec-mens", "white-archive", alecMens, "Levelwear men's size guide", [], "JL57L"),
  entry("alyssa-womens", "white-archive", alyssaWomens, "Levelwear women's size guide", [], "JL01L"),
  entry("iconic-racer-mens", "white-archive", iconicRacerMens, "Members Only men's size chart", [], "MM070111"),
  entry("iconic-racer-womens", "white-archive", iconicRacerWomens, "Members Only women's size chart", [], "ML120111"),
  entry("stealth-womens", "navy-full-zip", stealthWomens, "Women's size guide", [], "LCK00042"),
  entry("stealth-mens", "navy-full-zip", stealthMens, "Men's size guide", [], "MCK09406"),
  entry("explorer-mens", "navy-full-zip", explorerMens as ProductResearchData, "Men's size chart", ["explorer-mens-jacket"]),
  entry("explorer-womens", "navy-full-zip", explorerWomens, "Women's size chart", ["explorer-womens-jacket"]),
  entry("us07l", "earlier-snap", additionalResearch.us07l, "Unisex size guide", ["us07l-details"], "US07L"),
  entry("wp20l", "navy-full-zip", additionalResearch.wp20l, "Women's size guide", ["wp20l-details"], "WP20L"),
  entry("wp52l", "navy-full-zip", additionalResearch.wp52l, "Men's size guide", ["wp52l-details"], "WP52L"),
  entry("tenson-mens", "navy-full-zip", additionalResearch["tenson-mens"], "Men's size guide", ["tenson-mens-details"]),
  entry("tenson-womens", "navy-full-zip", additionalResearch["tenson-womens"], "Women's size guide", ["tenson-womens-details"]),
  entry("herring-mens-quarter-zip", "quarter-zip", mensQuarterZip as ProductResearchData, "Men's size chart"),
  entry("herring-womens-full-zip", "quarter-zip", womensFullZip as ProductResearchData, "Women's size chart"),
  entry("loft-ladies-vest", "quarter-zip", ladiesVest as ProductResearchData, "Women's size chart"),
  entry("loft-mens-vest", "quarter-zip", mensVest as ProductResearchData, "Men's size chart"),
];

const registry = galleryImages as unknown as Record<string, GalleryItem[] | undefined>;
export const galleryFor = (id: string): GalleryItem[] => registry[id] ?? [];

/** Resolve a URL slug to its product, flagging legacy aliases for redirect. */
export function resolveHologicSlug(slug: string): { product: HologicProduct; alias: boolean } | null {
  for (const p of hologicProducts) {
    if (p.id === slug) return { product: p, alias: false };
    if (p.aliases.includes(slug)) return { product: p, alias: true };
  }
  return null;
}
