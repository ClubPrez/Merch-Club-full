import { Router, type IRouter } from "express";
import healthRouter from "./health";
import subscribeRouter from "./subscribe";
import searchRouter from "./search";
import productRouter from "./product";
import quoteDataRouter from "./quote-data";
import imageRouter from "./image";
import quoteRequestRouter from "./quote-request";
import contactRouter from "./contact";
import catalogEstimateRouter from "./catalog-estimate";
import catalogReviewRouter from "./catalog-review";
import catalogPagesRouter from "./catalog-pages";
import printRouter from "./print";
import printDiscoveryRouter from "./print-discovery";

const router: IRouter = Router();

router.use(healthRouter);
router.use(subscribeRouter);
router.use(searchRouter);
router.use(productRouter);
router.use(quoteDataRouter);
router.use(imageRouter);
router.use(quoteRequestRouter);
router.use(contactRouter);
router.use(catalogEstimateRouter);
router.use(catalogReviewRouter);
router.use(catalogPagesRouter);
router.use(printRouter);
router.use(printDiscoveryRouter);

export default router;
