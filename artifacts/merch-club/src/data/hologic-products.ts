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

const root = "/showroom/hologic";

export interface HologicProduct {
  id: string;
  /** canonical single-page URL */
  path: string;
  /** older URLs that now redirect here */
  aliases: string[];
  data: ProductResearchData;
  chartTitle: string;
  archive: boolean;
  style?: string;
}

const active = (id: string, data: ProductResearchData, chartTitle: string, aliases: string[], style?: string): HologicProduct =>
  ({ id, path: `${root}/${id}`, aliases, data, chartTitle, archive: false, style });
const archived = (id: string, data: ProductResearchData, chartTitle: string): HologicProduct =>
  ({ id, path: `${root}/${id}`, aliases: [], data, chartTitle, archive: true });

export const hologicProducts: HologicProduct[] = [
  active("stealth-womens", stealthWomens, "Women's size guide", [], "LCK00042"),
  active("stealth-mens", stealthMens, "Men's size guide", [], "MCK09406"),
  active("explorer-mens", explorerMens as ProductResearchData, "Men's size chart", ["explorer-mens-jacket"]),
  active("explorer-womens", explorerWomens, "Women's size chart", ["explorer-womens-jacket"]),
  active("us07l", additionalResearch.us07l, "Unisex size guide", ["us07l-details"], "US07L"),
  active("wp20l", additionalResearch.wp20l, "Women's size guide", ["wp20l-details"], "WP20L"),
  active("wp52l", additionalResearch.wp52l, "Men's size guide", ["wp52l-details"], "WP52L"),
  active("rainier-womens", additionalResearch["rainier-womens"], "Women's size guide", ["rainier-womens-details"]),
  active("rainier-mens", additionalResearch["rainier-mens"], "Men's size guide", ["rainier-mens-details"]),
  active("tenson-mens", additionalResearch["tenson-mens"], "Men's size guide", ["tenson-mens-details"]),
  active("tenson-womens", additionalResearch["tenson-womens"], "Women's size guide", ["tenson-womens-details"]),
  archived("herring-mens-quarter-zip", mensQuarterZip as ProductResearchData, "Men's size chart"),
  archived("herring-womens-full-zip", womensFullZip as ProductResearchData, "Women's size chart"),
  archived("loft-ladies-vest", ladiesVest as ProductResearchData, "Women's size chart"),
  archived("loft-mens-vest", mensVest as ProductResearchData, "Men's size chart"),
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
