import {
  Router,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { Resend } from "resend";
import { rateLimit } from "../lib/rate-limit";
import { logger } from "../lib/logger";
import {
  readReviewStates,
  reviewSupabase,
  saveReviewDecisions,
} from "../lib/catalog-review";
import products from "../../../merch-club/src/catalog/products.json";
import printCatalog from "../../../merch-club/src/print/catalog.json";

const router = Router();
const prefix = "/admin/catalog-review";
const allowedIds = new Set(
  products
    .filter((item) => !item.departments.includes("Apparel & Accessories"))
    .map((item) => item.id),
);
for (const product of printCatalog.products) allowedIds.add(product.id);
const loginLimit = rateLimit({
  windowMs: 60_000,
  max: 3,
  message: "Please wait a minute before requesting another code.",
});
const verifyLimit = rateLimit({
  windowMs: 60_000,
  max: 8,
  message: "Please wait a minute before trying another code.",
});
const cookiePath = "/api" + prefix;
const accessCookie = "mc_review_access";
const refreshCookie = "mc_review_refresh";

function allowedEmail(email: unknown): email is string {
  const allowed = (process.env.CATALOG_REVIEW_EMAILS || "chris@merchclub.com")
    .toLowerCase()
    .split(",")
    .map((value) => value.trim());
  return (
    typeof email === "string" && allowed.includes(email.trim().toLowerCase())
  );
}

function sameOrigin(req: Request, res: Response, next: NextFunction) {
  try {
    if (new URL(req.get("origin") || "").host === req.get("host"))
      return next();
  } catch {
    /* Missing or malformed origin. */
  }
  res.status(403).json({ error: "Open the review dashboard to make changes." });
}

function cookies(req: Request): Record<string, string> {
  return Object.fromEntries(
    (req.headers.cookie || "").split(";").map((part) => {
      const index = part.indexOf("=");
      return [part.slice(0, index).trim(), part.slice(index + 1)];
    }),
  );
}

function setSession(
  res: Response,
  session: { access_token: string; refresh_token: string },
) {
  const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production" || !!process.env.VERCEL,
    sameSite: "strict" as const,
    path: cookiePath,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
  res.cookie(accessCookie, session.access_token, options);
  res.cookie(refreshCookie, session.refresh_token, options);
}

async function requireReviewer(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const client = reviewSupabase();
    const saved = cookies(req);
    if (!saved[accessCookie]) {
      res.status(401).json({ error: "Sign in to review products." });
      return;
    }
    let {
      data: { user },
    } = await client.auth.getUser(saved[accessCookie]);
    if (!user && saved[refreshCookie]) {
      const { data, error } = await client.auth.refreshSession({
        refresh_token: saved[refreshCookie],
      });
      if (!error && data.session) {
        user = data.user;
        setSession(res, data.session);
      }
    }
    if (!user || !allowedEmail(user.email)) {
      res.status(401).json({ error: "Sign in to review products." });
      return;
    }
    res.locals.reviewer = user.email;
    next();
  } catch {
    res
      .status(503)
      .json({
        error: "Staff sign-in is temporarily unavailable. Please try again.",
      });
  }
}

router.use(prefix, (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

router.post(prefix + "/login", sameOrigin, loginLimit, async (req, res) => {
  if (!allowedEmail(req.body?.email)) {
    res.status(403).json({ error: "Use an approved staff email address." });
    return;
  }
  const email = req.body.email.trim().toLowerCase();
  try {
    if (!process.env.RESEND_API_KEY) throw new Error("Email is unavailable.");
    const { data, error } = await reviewSupabase().auth.admin.generateLink({
      type: "magiclink",
      email,
    });
    if (error || !data.properties?.email_otp)
      throw new Error("Could not create sign-in code.");
    const { error: mailError } = await new Resend(
      process.env.RESEND_API_KEY,
    ).emails.send({
      from: process.env.EMAIL_FROM || "Merch Club <quotes@merchclub.com>",
      to: email,
      subject: "Your Merch Club catalog review code",
      text: `Your catalog review sign-in code is ${data.properties.email_otp}.\n\nEnter it on the Merch Club review dashboard. If you did not request this code, you can ignore this email.`,
    });
    if (mailError) throw new Error("Could not send sign-in code.");
    res.json({ ok: true });
  } catch {
    logger.warn("Catalog review sign-in email unavailable");
    res
      .status(503)
      .json({
        error: "We could not send your code. Please try again shortly.",
      });
  }
});

router.post(prefix + "/verify", sameOrigin, verifyLimit, async (req, res) => {
  if (
    !allowedEmail(req.body?.email) ||
    typeof req.body?.token !== "string" ||
    !/^\d{6,10}$/.test(req.body.token)
  ) {
    res.status(400).json({ error: "Enter the sign-in code from your email." });
    return;
  }
  try {
    const { data, error } = await reviewSupabase().auth.verifyOtp({
      email: req.body.email.trim().toLowerCase(),
      token: req.body.token,
      type: "email",
    });
    if (error || !data.session || !allowedEmail(data.user?.email)) {
      res
        .status(401)
        .json({
          error: "That code is invalid or expired. Request a new code.",
        });
      return;
    }
    setSession(res, data.session);
    res.json({ email: data.user!.email });
  } catch {
    res.status(503).json({ error: "Sign-in is temporarily unavailable." });
  }
});

router.get(prefix + "/session", requireReviewer, (_req, res) => {
  res.json({ email: res.locals.reviewer });
});
router.post(prefix + "/logout", sameOrigin, (_req, res) => {
  res.clearCookie(accessCookie, { path: cookiePath });
  res.clearCookie(refreshCookie, { path: cookiePath });
  res.json({ ok: true });
});

router.get(prefix, requireReviewer, async (_req, res) => {
  try {
    res.json({ states: await readReviewStates(true) });
  } catch {
    res
      .status(503)
      .json({ error: "Your review decisions could not be loaded. Try again." });
  }
});

router.patch(prefix, sameOrigin, requireReviewer, async (req, res) => {
  const { ids, status } = req.body || {};
  if (
    !Array.isArray(ids) ||
    ids.length < 1 ||
    ids.length > 100 ||
    !ids.every((id) => typeof id === "string" && allowedIds.has(id)) ||
    !["keep", "hidden"].includes(status)
  ) {
    res
      .status(400)
      .json({
        error: "Choose up to 100 catalog products and a review action.",
      });
    return;
  }
  try {
    const results = await saveReviewDecisions(
      [...new Set<string>(ids)],
      status,
      res.locals.reviewer,
    );
    res.json({ results });
  } catch {
    res
      .status(503)
      .json({ error: "Your changes could not be saved. Try again." });
  }
});

export default router;
