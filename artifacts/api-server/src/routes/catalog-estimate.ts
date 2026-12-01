import { Router, type IRouter } from "express";
import products from "../../../merch-club/src/catalog/products.json";
import commerceData from "../../../merch-club/src/catalog/supplier-commerce.json";
import { estimateItem, type Commerce } from "../../../merch-club/src/catalog/catalog-estimate.mjs";
import { quoteDataRateLimit } from "../lib/rate-limit";

const router: IRouter = Router();
const byId = new Map(products.filter(product => !product.departments.includes("Apparel & Accessories"))
  .map(product => [product.id, product]));
const commerce: Record<string, Commerce | undefined> = commerceData;

router.get("/catalog/configuration/:productId", quoteDataRateLimit, (req, res) => {
  const id = req.params.productId;
  if (typeof id !== "string" || !byId.has(id)) {
    res.status(404).json({error: "Product not found."});
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=3600");
  res.json(commerce[id] ?? {configurations: []});
});

router.post("/catalog/estimate", quoteDataRateLimit, (req, res) => {
  const body = req.body ?? {};
  const product = typeof body.productId === "string" ? byId.get(body.productId) : undefined;
  if (!product) {
    res.status(400).json({error: "Choose a product in the catalog."});
    return;
  }
  if (body.configurationId !== undefined && typeof body.configurationId !== "string") {
    res.status(400).json({error: "Choose an available decoration option."});
    return;
  }
  try {
    const result = estimateItem(product, commerce[product.id], {
      quantity: body.quantity, configurationId: body.configurationId,
    });
    res.setHeader("Cache-Control", "no-store");
    res.json({productId: product.id, ...result, currency: "USD", finalPriceRequiresConfirmation: true});
  } catch (error) {
    res.status(400).json({error: error instanceof Error ? error.message : "Could not estimate this item."});
  }
});

export default router;
