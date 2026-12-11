import type { GalleryItem } from "@/components/showroom/product-gallery";
import { explorerMens } from "./hologic-explorer-mens";
import { explorerWomens } from "./hologic-explorer-womens";
import { additionalResearch } from "./hologic-additional-options";
import { controlMockups } from "./hologic-control-mockups";
import { bomberMockups } from "./hologic-bomber-mockups";
import { ladiesVest } from "./hologic-ladies-vest";
import { mensVest } from "./hologic-mens-vest";
import { mensQuarterZip } from "./hologic-mens-quarter-zip";
import { womensFullZip } from "./hologic-womens-full-zip";
import { stealthWomensGallery } from "./hologic-stealth-womens";
import { stealthMensGallery } from "./hologic-stealth-mens";
import { cascadeSherpaMensGallery } from "./hologic-cascade-sherpa-mens";
import { cascadeSherpaWomensGallery } from "./hologic-cascade-sherpa-womens";
import { alecMensGallery } from "./hologic-alec-mens";
import { alyssaWomensGallery } from "./hologic-alyssa-womens";
import { iconicRacerMensGallery } from "./hologic-iconic-racer-mens";
import { iconicRacerWomensGallery } from "./hologic-iconic-racer-womens";

const hologicBase = `${import.meta.env.BASE_URL}images/showrooms/hologic/`;
const root = `${hologicBase}clean/`;
type Photo = { id: number; label: string; thumbnail: string; image: string; width: number; height: number };
const clean = (product: string, n: number, kind: GalleryItem["kind"], group: string, label: string): GalleryItem => ({
  label, kind, group, thumbnail: `${root}${product}-${n}-600.webp`,
  image: `${root}${product}-${n}-1200.webp`, width: 1200, height: 1200,
});

const references = (photos: Photo[], details: number[] = [], models?: number[]): GalleryItem[] =>
  photos.map((p) => ({
    label: p.label.replace(/supplier reference/gi, "undecorated").replace(/proof/gi, "apparel"),
    thumbnail: p.thumbnail, image: p.image, width: p.width, height: p.height,
    group: "Undecorated reference",
    kind: details.includes(p.id) ? "Detail" : (models ? models.includes(p.id) : /on model/i.test(p.label)) ? "Model" : "Garment",
  }));

// The first image is also used by the collection cards. Keep the same ordering
// as the gallery: model, garment, detail; decorated before reference per kind.
const ordered = (items: GalleryItem[]) => {
  const rank = { Model: 0, Garment: 1, Detail: 2 };
  return items.map((item, index) => ({ item, index }))
    .sort((a, b) => rank[a.item.kind] - rank[b.item.kind]
      || Number(a.item.group.includes("reference")) - Number(b.item.group.includes("reference"))
      || a.index - b.index)
    .map(({ item }) => item);
};

export const galleryImages: Record<string, GalleryItem[]> = {
  "cascade-sherpa-mens": cascadeSherpaMensGallery,
  "cascade-sherpa-womens": cascadeSherpaWomensGallery,
  "alec-mens": alecMensGallery,
  "alyssa-womens": alyssaWomensGallery,
  "iconic-racer-mens": iconicRacerMensGallery,
  "iconic-racer-womens": iconicRacerWomensGallery,
  "stealth-womens": stealthWomensGallery,
  "stealth-mens": stealthMensGallery,
  "explorer-mens": ordered([
    clean("explorer-mens", 1, "Model", "Health", "HEALTH chest · on model, angled front"),
    clean("explorer-mens", 2, "Model", "Health", "HEALTH chest · on model, full-length"),
    clean("explorer-mens", 3, "Model", "Health", "HEALTH chest · on model, alternate front"),
    clean("explorer-mens", 4, "Model", "Champions Club", "Champions Club · on model, back of nape"),
    clean("explorer-mens", 5, "Garment", "Health", "HEALTH chest · open front with HOLOGIC inner placket"),
    clean("explorer-mens", 6, "Detail", "Health", "HEALTH chest and custom HOLOGIC inner placket"),
    ...references(explorerMens.photos, [12]),
  ]),
  "explorer-womens": ordered([
    clean("explorer-womens", 1, "Model", "Health", "HEALTH chest · on model, front"),
    clean("explorer-womens", 2, "Model", "Health", "HEALTH chest · on model, angled front"),
    clean("explorer-womens", 3, "Model", "Health", "HEALTH chest · on model, alternate front"),
    clean("explorer-womens", 4, "Model", "Champions Club", "Champions Club · on model, back of nape"),
    clean("explorer-womens", 5, "Detail", "Health", "HEALTH chest · quilting and collar detail"),
    clean("explorer-womens", 6, "Garment", "Champions Club", "Champions Club · angled back"),
    clean("explorer-womens", 7, "Garment", "Champions Club", "Champions Club · alternate back"),
    clean("explorer-womens", 8, "Garment", "Champions Club", "Champions Club · straight back"),
    clean("explorer-womens", 9, "Garment", "Health", "HEALTH chest · straight front"),
    ...references(explorerWomens.photos, [12]),
  ]),
  us07l: ordered([...bomberMockups, ...references(additionalResearch.us07l.photos)]),
  wp20l: ordered([...controlMockups.wp20l, ...references(additionalResearch.wp20l.photos, [2], [3])]),
  wp52l: ordered([...controlMockups.wp52l, ...references(additionalResearch.wp52l.photos, [2], [3])]),
  "rainier-mens": [
    {
      group: "Final Mockup",
      kind: "Garment" as const,
      label: "Final mockup · front (right-chest HOLOGIC & right-sleeve HEALTH)",
      thumbnail: `${hologicBase}rainier-mens/final-front-600.webp`,
      image: `${hologicBase}rainier-mens/final-front-1200.webp`,
      width: 960,
      height: 1200,
    },
    {
      group: "Final Mockup",
      kind: "Garment" as const,
      label: "Final mockup · back (gold Champions Club yoke & right-sleeve HEALTH)",
      thumbnail: `${hologicBase}rainier-mens/final-back-600.webp`,
      image: `${hologicBase}rainier-mens/final-back-1200.webp`,
      width: 960,
      height: 1200,
    },
    clean("rainier-mens", 1, "Model", "Hologic", "Earlier on-model proof · front"),
    clean("rainier-mens", 2, "Model", "Health", "Earlier on-model proof · side"),
    clean("rainier-mens", 3, "Model", "Champions Club", "Earlier on-model proof · back of nape"),
  ],
  "rainier-womens": [
    {
      group: "Final Mockup",
      kind: "Garment" as const,
      label: "Final mockup · front (left-chest HOLOGIC & right-sleeve HEALTH)",
      thumbnail: `${hologicBase}rainier-womens/final-front-600.webp`,
      image: `${hologicBase}rainier-womens/final-front-1200.webp`,
      width: 960,
      height: 1200,
    },
    {
      group: "Final Mockup",
      kind: "Garment" as const,
      label: "Final mockup · back (gold Champions Club yoke & right-sleeve HEALTH)",
      thumbnail: `${hologicBase}rainier-womens/final-back-600.webp`,
      image: `${hologicBase}rainier-womens/final-back-1200.webp`,
      width: 960,
      height: 1200,
    },
    clean("rainier-womens", 1, "Model", "Hologic", "Earlier on-model proof · front"),
    clean("rainier-womens", 2, "Model", "Health", "Earlier on-model proof · side"),
    clean("rainier-womens", 3, "Model", "Champions Club", "Earlier on-model proof · back of nape"),
  ],
  "tenson-mens": ordered([
    clean("tenson-mens", 1, "Model", "Hologic", "HOLOGIC chest · Dark Navy, on model"),
    clean("tenson-mens", 2, "Model", "Champions Club", "Champions Club · Dark Navy, on model back"),
    clean("tenson-mens", 3, "Detail", "Undecorated reference", "Navy cuff and thumb-loop detail"),
    clean("tenson-mens", 4, "Detail", "Undecorated reference", "Thumb-loop construction · alternate dark color"),
  ]),
  "tenson-womens": ordered(references(additionalResearch["tenson-womens"].photos)),
  "herring-mens-quarter-zip": ordered([
    clean("herring-mens-quarter-zip", 1, "Model", "Hologic", "On model · front and inner placket"),
    clean("herring-mens-quarter-zip", 2, "Model", "Hologic", "On model · side and inner placket"),
    clean("herring-mens-quarter-zip", 3, "Model", "Champions Club", "Champions Club · on model, back of nape"),
    clean("herring-mens-quarter-zip", 4, "Garment", "Undecorated reference", "Front · herringbone and collar"),
    clean("herring-mens-quarter-zip", 5, "Garment", "Champions Club", "Champions Club · garment back"),
    ...references(mensQuarterZip.photos, [10]),
  ]),
  "herring-womens-full-zip": ordered([
    clean("herring-womens-full-zip", 1, "Detail", "Hologic", "HOLOGIC inner placket · on model"),
    clean("herring-womens-full-zip", 2, "Garment", "Undecorated reference", "Front · herringbone and collar"),
    clean("herring-womens-full-zip", 3, "Garment", "Champions Club", "Champions Club · garment back"),
    ...references(womensFullZip.photos, [10]),
  ]),
  "loft-ladies-vest": ordered([
    clean("loft-ladies-vest", 1, "Model", "Undecorated reference", "Navy · on model, front"),
    clean("loft-ladies-vest", 2, "Garment", "Undecorated reference", "Navy · straight front"),
    clean("loft-ladies-vest", 3, "Garment", "Champions Club", "Champions Club · garment back"),
    clean("loft-ladies-vest", 4, "Garment", "Undecorated reference", "Navy · open front and lining"),
    clean("loft-ladies-vest", 5, "Garment", "Undecorated reference", "Navy · angled front"),
    ...references(ladiesVest.photos, [11]).map((p, i) => i === 11 ? { ...p, label: "Black · alternate-color styling reference" } : p),
  ]),
  "loft-mens-vest": ordered([
    clean("loft-mens-vest", 1, "Model", "Undecorated reference", "Navy · on model, angled front"),
    clean("loft-mens-vest", 2, "Garment", "Undecorated reference", "Navy · straight front"),
    clean("loft-mens-vest", 3, "Garment", "Champions Club", "Champions Club · garment back"),
    clean("loft-mens-vest", 4, "Garment", "Undecorated reference", "Navy · open front and lining"),
    clean("loft-mens-vest", 5, "Garment", "Undecorated reference", "Navy · angled front"),
    ...references(mensVest.photos, [11]).map((p, i) => i === 11 ? { ...p, label: "Black · alternate-color styling reference" } : p),
  ]),
};
