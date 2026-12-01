import { useState } from "react";
import { useLocation } from "wouter";
import SEO from "@/components/seo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { StartProjectModal } from "@/components/start-project-modal";
import { ProductCatalog } from "@/catalog/product-catalog.jsx";
import { catalogPath, catalogRouteByPath, categoryUrl, products } from "@/catalog/catalog-routes";
import NotFound from "./not-found";

const origin = "https://merchclub.com";

export default function ProductsPage() {
  const [location] = useLocation();
  const [projectOpen, setProjectOpen] = useState(false);
  const path = location.replace(/\/$/, "");
  const meta = catalogRouteByPath.get(path);
  if (!meta) return <NotFound />;

  const crumbs = [
    { name: "Home", item: origin + "/" },
    { name: "Products", item: origin + catalogPath },
  ];
  if (meta.department) crumbs.push({ name: meta.department, item: origin + categoryUrl(meta.department) });
  if (meta.department && meta.subcategory) {
    crumbs.push({ name: meta.subcategory, item: origin + categoryUrl(meta.department, meta.subcategory) });
  }
  if (path !== catalogPath && crumbs.at(-1)?.item !== origin + path) {
    crumbs.push({ name: meta.title, item: origin + path });
  }
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
  };

  const product = meta.productId ? products.find(item => item.id === meta.productId) : undefined;
  const jsonLd = product ? [breadcrumbs, {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": origin + path + "#product",
    name: meta.title,
    sku: product.sku,
    description: meta.description,
    image: meta.image,
    category: meta.subcategory || meta.department,
    url: origin + path,
  }] : breadcrumbs;

  return <>
    <SEO title={meta.title} description={meta.description} path={path}
      image={meta.image || origin + "/images/catalog/hero.webp"} jsonLd={jsonLd} />
    <SiteHeader onStartProject={() => setProjectOpen(true)} />
    <ProductCatalog key={path} pathname={path} />
    <SiteFooter />
    <StartProjectModal open={projectOpen} onClose={() => setProjectOpen(false)} />
  </>;
}
