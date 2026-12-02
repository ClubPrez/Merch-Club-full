import supplierProducts from "./products.json";
import editorialDescriptions from "./product-descriptions.json";
import displayPricing from "./display-pricing.json";
import publicDetails from "./supplier-details.json";
import apiPhotos from "./supplier-media.json";
import supplierCategories from "./supplier-categories.json";
import { printRouteMeta, printProducts, slug as printSlug, printPageSize } from "../print/catalog";

export const catalogPath = "/products";
export const bulkPath = catalogPath + "/bulk-buying-discounts";
export const bulkTitle = "Bulk Buying Discounts";
export const perPage = 24;
export const categoryGroups = supplierCategories.groups;
export const freeShippingIds = new Set(supplierCategories.freeShipping);
type Product = (typeof supplierProducts)[number];
type SupplierDetails = {
  description: string;
  material: string;
  dimensions: string[];
  colors: string[];
  imprintLocations: string[];
  imprintSizes: string[];
  decoration: {name: string; options: string[]}[];
  templates: {name: string; url: string}[];
  photos: {src: string; label: string; color: string}[];
  ocean: boolean;
};
export const supplierDetails: Record<string, SupplierDetails | undefined> = publicDetails;
const supplierMedia: Record<string, SupplierDetails["photos"] | undefined> = apiPhotos;
const descriptions: Record<string, string | undefined> = editorialDescriptions;
export const productDescription = (product: Product) => descriptions[product.id] ||
  supplierDetails[product.id]?.description || `Explore branding options for ${product.title}.`;
export const sourcePhotos = ({ id }: Product) => supplierMedia[id] ?? supplierDetails[id]?.photos ?? [];
const displayOverrides: Record<string, { configurationId?: string; tiers?: Product["tiers"] } | undefined> = displayPricing;
export const initialConfigurationId = (id: string) => displayOverrides[id]?.configurationId;
export const products = supplierProducts.filter(product => !product.departments.includes("Apparel & Accessories"))
  .map(product => ({ ...product, tiers: displayOverrides[product.id]?.tiers ?? product.tiers }));
// Representative items from each collection keep category thumbnails tied to real supplier photos.
const categoryPhotoProducts: Record<string, string> = {
  Bags: "331859", "Headwear & Wearables": "121027", "Events & Occasions": "202310",
  "Electronics & Accessories": "300130", "Office & Daily Use": "120082",
  "Home & Living": "202143", "Sports & Outdoor": "343449", "Golf Essentials": "322520",
  "Luggage & Suitcases": "330007", Coolers: "203213", "Shoulder & Crossbody Bags": "331859",
  "Bandanas & Headbands": "300266", "Banner Stands": "202431", "Beach Chairs": "326767",
};
export function categoryPhoto(name: string, productIds: string[], available = products) {
  const preferred = categoryPhotoProducts[name];
  const candidates = [preferred, ...productIds].filter(Boolean);
  for (const id of candidates) {
    const product = available.find(item => item.id === id && productIds.includes(id));
    const photo = product && sourcePhotos(product)[0];
    if (photo && product) return { photo, product };
  }
  return undefined;
}
export const isOcean = (product: Product) =>
  supplierDetails[product.id]?.ocean ?? /(?:\(\s*ocean\s*\)|\bocean\s*$)/i.test(product.title);
export const departmentList = [...new Set(products.flatMap(product => product.departments))];
export const departmentSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const categoryUrl = (name: string, child = "") => catalogPath + "/category/" + departmentSlug(name) +
  (child ? "/" + departmentSlug(child) : "");
export const pageUrl = (name: string, page: number, bulk = false, child = "") =>
  (bulk ? bulkPath : name ? categoryUrl(name, child) : catalogPath) + (page > 1 ? "/page/" + page : "");

export function lowestPriceTier(product: Product) {
  return product.tiers.reduce<(typeof product.tiers)[number] | undefined>((lowest, tier) => {
    if (tier.price <= 0) return lowest;
    return !lowest || tier.price < lowest.price ? tier : lowest;
  }, undefined);
}

interface CatalogRoute {
  path: string;
  title: string;
  description: string;
  image?: string;
  department?: string;
  subcategory?: string;
  bulk?: boolean;
  page?: number;
  productId?: string;
}

export const catalogRouteMeta: CatalogRoute[] = [];
for (const department of ["", ...departmentList]) {
  const count = department ? products.filter(product => product.departments.includes(department)).length : products.length;
  const title = department ? "Custom " + department : "Branded Merchandise Catalog";
  for (let page = 1; page <= Math.ceil(count / perPage); page++) {
    catalogRouteMeta.push({
      path: pageUrl(department, page),
      title: title + (page > 1 ? " · Page " + page : ""),
      description: department
        ? "Browse custom " + department.toLowerCase() + " with quantity pricing. Build a quote with Merch Club."
        : "Browse custom bags, gifts, event gear, and other promotional products. Compare quantity pricing and request a Merch Club quote.",
      department,
      page,
    });
  }
}
const bulkPages = Math.ceil(products.filter(isOcean).length / perPage);
for (const group of categoryGroups) {
  for (const child of group.children) {
    for (let page = 1; page <= Math.max(1, Math.ceil(child.productIds.length / perPage)); page++) {
      catalogRouteMeta.push({
        path: pageUrl(group.name, page, false, child.name),
        title: "Custom " + child.name + (page > 1 ? " · Page " + page : ""),
        description: "Shop custom " + child.name.toLowerCase() + " with product photos, decoration options, and quantity pricing from Merch Club.",
        department: group.name,
        subcategory: child.name,
        page,
      });
    }
  }
}
for (let page = 1; page <= bulkPages; page++) {
  catalogRouteMeta.push({
    path: pageUrl("", page, true),
    title: bulkTitle + (page > 1 ? " · Page " + page : ""),
    description: "Compare bulk quantity discounts on custom merchandise sourced by ocean freight through Merch Club.",
    bulk: true,
    page,
  });
}
for (const product of products) {
  const group = categoryGroups.find(group => group.name === product.departments[0]);
  const subcategory = group?.children.find(child => child.productIds.includes(product.id))?.name;
  catalogRouteMeta.push({
    path: catalogPath + "/" + product.id,
    title: product.title,
    description: productDescription(product),
    image: sourcePhotos(product)[0]?.src,
    department: product.departments[0],
    subcategory,
    productId: product.id,
  });
}
catalogRouteMeta.push(...printRouteMeta);
export const catalogRouteByPath = new Map(catalogRouteMeta.map(route => [route.path, route]));

export function catalogVisiblePaths(hiddenIds: string[]) {
  const hidden = new Set(hiddenIds);
  const available = products.filter(product => !hidden.has(product.id));
  return catalogRouteMeta.filter(route => {
    if (route.productId) return !hidden.has(route.productId);
    if (route.path.startsWith('/yard-signs') || route.path.startsWith('/trade-show')) {
      if (route.path === '/yard-signs') return true;
      const category = /\/category\/([^/]+)/.exec(route.path)?.[1];
      const page = Number(/\/page\/(\d+)/.exec(route.path)?.[1] || 1);
      const count = printProducts.filter(p => p.section === 'trade-show' && !hidden.has(p.id) && (!category || printSlug(p.category) === category)).length;
      return page <= Math.max(1, Math.ceil(count / printPageSize));
    }
    const child = categoryGroups.find(group => group.name === route.department)?.children.find(child => child.name === route.subcategory);
    const childIds = child ? new Set(child.productIds) : undefined;
    const count = available.filter(product => (!route.bulk || isOcean(product)) &&
      (!route.department || product.departments.includes(route.department)) && (!childIds || childIds.has(product.id))).length;
    return (route.page || 1) <= Math.max(1, Math.ceil(count / perPage));
  }).map(route => route.path);
}
