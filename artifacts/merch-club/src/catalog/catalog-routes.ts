import products from "./products.json";

export const catalogPath = "/products";
export const perPage = 24;
export const departmentList = [...new Set(products.flatMap(product => product.departments))];
export const departmentSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const categoryUrl = (name: string) => catalogPath + "/category/" + departmentSlug(name);
export const pageUrl = (name: string, page: number) =>
  (name ? categoryUrl(name) : catalogPath) + (page > 1 ? "/page/" + page : "");

interface CatalogRoute {
  path: string;
  title: string;
  description: string;
  department?: string;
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
        : "Browse custom apparel, bags, gifts, event gear, and other promotional products. Compare quantity pricing and request a Merch Club quote.",
      department,
    });
  }
}
for (const product of products) {
  catalogRouteMeta.push({
    path: catalogPath + "/" + product.id,
    title: product.title,
    description: "Explore quantity pricing for " + product.title + " (SKU " + product.sku + "). Request a custom merchandise quote from Merch Club.",
    department: product.departments[0],
  });
}
export const catalogRouteByPath = new Map(catalogRouteMeta.map(route => [route.path, route]));
