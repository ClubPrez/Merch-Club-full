#!/usr/bin/env node
/**
 * Build-time prerender: generates a static HTML file per route with the page's
 * real React content (H1, body copy, navigation) baked into the raw HTML.
 *
 * Strategy:
 *  1. Build an SSR bundle via `vite build --config vite.ssr.config.ts`
 *  2. Import the SSR bundle and call render(url) for each route
 *  3. Inject the rendered HTML into the Vite-built index.html template
 *  4. Update per-route <head> tags (title, description, canonical, OG, Twitter)
 *  5. Write each route to dist/public/<route>/index.html
 *
 * Runs automatically as `postbuild` — no manual invocation needed.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist', 'public');
const SERVER_DIST = path.join(ROOT, 'dist', 'server');
const BASE_URL = 'https://merchclub.com';

// ---------------------------------------------------------------------------
// Per-route metadata — title, description, canonical injected into <head>.
// Titles mirror the SEO component's logic:
//   path="/"  → "Merch Club — Full-Service Branded Merchandise"
//   others    → "{title} | Merch Club"
// ---------------------------------------------------------------------------
const ROUTE_META = {
  ...Object.fromEntries([
    ["cascade-sherpa-mens", "Cutter & Buck Cascade Sherpa Full-Zip"],
    ["cascade-sherpa-womens", "Cutter & Buck Cascade Sherpa Women's Full-Zip"],
    ["alec-mens", "Levelwear Alec Men's Full-Zip"],
    ["alyssa-womens", "Levelwear Alyssa Women's Full-Zip"],
    ["iconic-racer-mens", "Members Only Men's Classic Iconic Racer"],
    ["iconic-racer-womens", "Members Only Women's Classic Iconic Racer"],
    ["stealth-womens", "Cutter & Buck Stealth Women's Hybrid Quilted Windbreaker"],
    ["stealth-mens", "Cutter & Buck Stealth Men's Hybrid Quilted Windbreaker"],
    ["explorer-mens", "Explorer Men's Full Zip Jacket"],
    ["explorer-womens", "Explorer Women's Full Zip Jacket"],
    ["explorer-womens-jacket", "Explorer Women's Full Zip — Product Details"],
    ["us07l", "Luxe Signature Bomber"],
    ["us07l-details", "Luxe Signature Bomber — Product Details"],
    ["wp20l", "Control Women's Full Zip Jacket"],
    ["wp20l-details", "Control Women's Full Zip — Product Details"],
    ["wp52l", "Control Men's Full Zip Jacket"],
    ["wp52l-details", "Control Men's Full Zip — Product Details"],
    ["rainier-womens", "Rainier Women's Full Zip Puffer Jacket"],
    ["rainier-womens-details", "Rainier Women's Full Zip — Product Details"],
    ["rainier-mens", "Rainier Men's Full Zip Puffer Jacket"],
    ["rainier-mens-details", "Rainier Men's Full Zip — Product Details"],
    ["tenson-mens", "Tenson TXlite Solvik Men's Hybrid Full Zip"],
    ["tenson-mens-details", "Tenson Men's Hybrid Full Zip — Product Details"],
    ["tenson-womens", "Tenson TXlite Solvik Women's Hybrid Full Zip"],
  ].map(([slug, title]) => [`/showroom/hologic/${slug}`, {
    title: `${title} — HOLOGIC | Merch Club`,
    description: "HOLOGIC apparel option, product reference information and supplied inventory. Availability must be confirmed before ordering.",
    robots: "noindex, nofollow, noimageindex",
  }])),
  '/showroom/hologic/white-apparel-archive': {
    title: 'White Apparel Archive — HOLOGIC Previous Collection | Merch Club',
    description: 'Earlier white and shell jacket options prepared for HOLOGIC by Merch Club, preserved for reference.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/navy-full-zip-archive': {
    title: 'Navy Full-Zip Archive — HOLOGIC Previous Collection | Merch Club',
    description: 'Earlier full-zip jacket options prepared for HOLOGIC by Merch Club, preserved for reference.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/quarter-zip': {
    title: 'Quarter Zip — HOLOGIC Previous Collection | Merch Club',
    description: 'The original HOLOGIC apparel presentation and its four garment reference galleries, preserved for comparison.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/explorer-mens-jacket': {
    title: "Explorer Men's Full Zip Jacket — HOLOGIC Product Details | Merch Club",
    description: "Explorer XT80L garment photos, custom HOLOGIC placket, specifications, sizing and supplied inventory. March 1, 2027 projected availability.",
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/herring-womens-full-zip': {
    title: "Herring Women's Full Zip — HOLOGIC Product Details | Merch Club",
    description: "Garment reference photos, materials, sizing, and supplied inventory for the Herring Women's Full Zip.",
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/loft-mens-vest': {
    title: 'Loft Mens Quilted Vest — HOLOGIC Product Details | Merch Club',
    description: 'Garment reference photos, materials, sizing, and supplied inventory for the Loft Mens Quilted Vest.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/herring-mens-quarter-zip': {
    title: "Herring Men's Quarter-Zip — HOLOGIC Product Details | Merch Club",
    description: "Garment reference photos, materials, sizing, and supplied inventory for the Herring Men's Quarter-Zip.",
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic/loft-ladies-vest': {
    title: 'Loft Ladies Quilted Vest — HOLOGIC Product Details | Merch Club',
    description: 'Garment reference photos, materials, sizing, and supplied inventory for the Loft Ladies Quilted Vest.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/hologic': {
    title: 'HOLOGIC — Final Selection (Rainier Puffer Jackets) | Merch Club',
    description: 'Final outerwear selection prepared for HOLOGIC Champions Club 2027: Cutter & Buck Rainier Recycled Insulated Puffer Men\'s and Women\'s Full Zip Jackets.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/baker-group': {
    title: 'Baker Group — Midlayer Apparel Options | Merch Club',
    description: 'Co-branded Baker Group × Belimo Levelwear midlayer options prepared by Merch Club, with mockups, pricing, specifications, and official sizing.',
    robots: 'noindex, nofollow, noimageindex',
  },
  ...Object.fromEntries([
    ['theory-mens', "Levelwear Theory Midlayer (Men's)"],
    ['essence-womens', "Levelwear Essence Midlayer (Women's)"],
    ['kinetic-womens', "Levelwear Kinetic Midlayer (Women's)"],
  ].map(([slug, title]) => [`/showroom/baker-group/${slug}`, {
    title: `Baker Group — ${title} | Merch Club`,
    description: `${title}: Baker Group × Belimo co-branded mockups, pricing, specifications, and official sizing.`,
    robots: 'noindex, nofollow, noimageindex',
  }])),
  '/showroom/federal-crop': {
    title: 'Farm Strategies Logo Evolution — Federal Crop Agency | Merch Club',
    description: 'Farm Strategies Logo Evolution prepared for Federal Crop Agency. Phase 1 logo directions compared alongside the Federal Crop Agency master logo.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/showroom/baker-group-rockwell': {
    title: 'Baker Group × Rockwell Automation — Sport-Tek ST407 1/4-Zip Pullover | Merch Club',
    description: 'Co-branded Baker Group × Rockwell Automation Sport-Tek PosiCharge Tri-Blend Wicking 1/4-Zip Pullover (ST407) in Black Triad Solid, with mockups, specs, and 150-unit size and pricing breakdown.',
    robots: 'noindex, nofollow, noimageindex',
  },
  '/': {
    title: 'Merch Club — Full-Service Branded Merchandise',
    description:
      'Full-service branded merchandise programs for teams that take their brand seriously. Strategy, design, proofing, production, kitting, and nationwide distribution — handled by one team.',
  },
  '/about': {
    title: 'About Us | Merch Club',
    description:
      "Meet the team behind Merch Club. We're a full-service branded merchandise partner built on quality, speed, and relationships that last across every program we run.",
  },
  '/services': {
    title: 'Services | Merch Club',
    description:
      'End-to-end branded merchandise services: strategy, design, sourcing, production, kitting, and nationwide distribution — one accountable team handling it all.',
  },
  '/contact': {
    title: 'Contact | Merch Club',
    description:
      'Talk to the Merch Club team. Project inquiries, partnerships, press, and careers — we respond within one business day. Headquartered in Omaha, serving teams nationwide.',
  },
  '/blog': {
    title: 'Blog — Insights & Ideas | Merch Club',
    description:
      'Strategy, branding, and operations thinking for teams that take their merch seriously. Read the latest from the Merch Club blog on merch programs, kitting, design, and brand experience.',
  },
  '/industries': {
    title: 'Industries We Serve | Merch Club',
    description:
      'Branded merchandise programs built for healthcare, construction, corporate, and trade show & event teams that need brand consistency, compliance, and operational structure at scale.',
  },
  '/industries/healthcare': {
    title: 'Healthcare Branded Merchandise Programs | Merch Club',
    description:
      'Structured branded merchandise programs for hospitals, healthcare networks, specialty clinics, and medical organizations. Strategy, design, sourcing, kitting, and multi-site distribution — handled by one team.',
  },
  '/industries/construction': {
    title: 'Construction & Trades Branded Apparel Programs | Merch Club',
    description:
      'Structured branded apparel and merchandise programs for construction firms, skilled trades, contractors, and field teams. Sourcing, decoration, production, and distribution — handled by one team.',
  },
  '/industries/corporate': {
    title: 'Corporate Multi-Location Branded Merchandise Programs | Merch Club',
    description:
      'Structured branded merchandise programs for corporate organizations operating across multiple offices, regions, and departments. Onboarding kits, internal apparel systems, gifting initiatives, and national rollouts — handled by one team.',
  },
  '/industries/events': {
    title: 'Trade Show & Event Branded Merchandise Programs | Merch Club',
    description:
      'Structured branded merchandise programs for trade shows, conferences, recruiting events, and activations. Apparel, premium giveaways, booth kits, and venue logistics — handled end to end.',
  },
  '/case-studies': {
    title: 'Case Studies — Branded Merchandise Programs | Merch Club',
    description:
      'Real branded merchandise programs Merch Club has executed — staff apparel rollouts, donor stewardship kits, and onboarding programs with measurable results.',
  },
  '/case-studies/nurse-gifting': {
    title: 'Nurse Gifting — Travel Nurse Programs for OneStaff Medical | Merch Club',
    description:
      'How Merch Club ran nurse gifting for OneStaff Medical for Nurses Week and the holidays — designed around their wanderlust brand and built for life on the road.',
  },
  '/case-studies/events': {
    title: 'OneStaff Medical Trade Show Activation Case Study | Merch Club',
    description:
      "How an 80's hip hop themed activation made OneStaff Medical the most talked-about booth at the biggest healthcare recruiting trade show — beating bigger budgets by 10x.",
  },
  '/case-studies/construction': {
    title: 'Baker Group — A Long-Term Construction Merch Partnership | Merch Club',
    description:
      "What it looks like when your merch team isn't a vendor. Three-plus years embedded with Baker Group — field apparel, executive gear, gifting, trade shows, and a 60th-anniversary beer brewed in Des Moines.",
  },
  '/case-studies/access-bank': {
    title: 'ACCESSbank Corporate Gifting Case Study | Merch Club',
    description:
      "How Merch Club built ACCESSbank's shareholder, executive, and employee gifting programs — including a book on the art of toasting we wrote and illustrated ourselves.",
  },
  '/case-studies/jay-moore-landscaping': {
    title: 'Jay Moore Landscaping Case Study — How a Landscaper Became a Landmark | Merch Club',
    description:
      "Jay Moore trusted us with a hard call: stop blending in. Here's what happened when a tradesman bet on standing out — and we made sure it paid off.",
  },
  '/tools/size-breakdown': {
    title: 'Bulk T-Shirt Size Breakdown Calculator | Merch Club',
    description:
      'Free tool to plan your bulk apparel size run. Enter total quantity and audience type to get the optimal breakdown of each size, so you order right the first time.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Merch Club',
    description: 'Read the Merch Club privacy policy — how we collect, use, and protect your information.',
  },
  '/terms': {
    title: 'Terms of Service | Merch Club',
    description: 'Read the Merch Club terms of service governing use of our website and services.',
  },
  '/accessibility': {
    title: 'Accessibility Statement | Merch Club',
    description:
      'Merch Club is committed to digital accessibility. Read our accessibility statement and how to reach us with concerns.',
  },
};


// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const rep = (html, regex, str) => html.replace(regex, () => str);

// Escape values destined for HTML attributes / element text so titles or
// descriptions containing &, <, >, or " can't break the markup.
const escapeHtml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function injectMeta(html, route) {
  const meta = ROUTE_META[route] ?? {};
  const title = meta.title ? escapeHtml(meta.title) : undefined;
  const description = meta.description ? escapeHtml(meta.description) : undefined;
  const canonical = `${BASE_URL}${route}`;

  if (title) {
    html = rep(html, /<title>[^<]+<\/title>/, `<title>${title}</title>`);
    html = html.replace(/(<meta property="og:title" content=")[^"]*"/, (_, p) => `${p}${title}"`);
    html = html.replace(/(<meta name="twitter:title" content=")[^"]*"/, (_, p) => `${p}${title}"`);
  }
  if (description) {
    html = html.replace(/(<meta name="description" content=")[^"]*"/, (_, p) => `${p}${description}"`);
    html = html.replace(/(<meta property="og:description" content=")[^"]*"/, (_, p) => `${p}${description}"`);
    html = html.replace(/(<meta name="twitter:description" content=")[^"]*"/, (_, p) => `${p}${description}"`);
  }
  html = html.replace(/(<link rel="canonical" href=")[^"]*"/, (_, p) => `${p}${canonical}"`);
  html = html.replace(/(<meta property="og:url" content=")[^"]*"/, (_, p) => `${p}${canonical}"`);

  if (meta.robots) {
    html = html.replace(
      /(<meta name="robots" content=")[^"]*"/,
      (_, p) => `${p}${escapeHtml(meta.robots)}"`,
    );
  }

  return html;
}

// Bake all of a route's structured data into a single <head> <script> tag,
// mirroring the id the client SEO component uses (page-jsonld). The lone
// `<` escape keeps a stray "</script>" inside any string from closing the tag
// early; everything else is valid JSON.
function injectPageJsonLd(html, schemas) {
  if (!Array.isArray(schemas) || schemas.length === 0) return html;
  const json = JSON.stringify(schemas).replace(/</g, '\\u003c');
  const tag = `  <script type="application/ld+json" id="page-jsonld">${json}</script>`;
  // Function replacement so `$`-sequences in the JSON (e.g. a "$$-$$$" priceRange)
  // aren't treated as String.replace special patterns ($$, $&, $', $`).
  return html.replace('</head>', () => `${tag}\n</head>`);
}

function writeRoute(urlPath, html) {
  if (urlPath === '/') {
    fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');
    console.log(`  ✓  ${BASE_URL}/`);
    return;
  }
  const segments = urlPath.split('/').filter(Boolean);
  const outDir = path.join(DIST, ...segments);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  console.log(`  ✓  ${BASE_URL}${urlPath}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function buildSSR() {
  console.log('Building SSR bundle…');
  execFileSync('pnpm', ['exec', 'vite', 'build', '--config', 'vite.ssr.config.ts'], {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, NODE_ENV: 'production' },
  });
  console.log('SSR bundle built.\n');
}

async function main() {
  if (!fs.existsSync(DIST)) {
    console.error('✗  dist/public not found — run `vite build` first');
    process.exit(1);
  }

  await buildSSR();

  const serverEntry = path.join(SERVER_DIST, 'entry-server.js');
  if (!fs.existsSync(serverEntry)) {
    console.error('✗  SSR bundle not found at', serverEntry);
    process.exit(1);
  }

  const { render, blogRouteMeta } = await import(serverEntry);
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');

  // Register one route per blog post using the dataset exported from the SSR
  // bundle, so /blog/<slug> gets a prerendered file with the right <head>.
  for (const post of blogRouteMeta ?? []) {
    ROUTE_META[`/blog/${post.slug}`] = {
      title: `${post.title} | Merch Club`,
      description: post.excerpt,
    };
  }
  const ROUTES = Object.keys(ROUTE_META);

  // Guard: the template must still contain the empty mount node. If it doesn't,
  // index.html was already prerendered (this script is not idempotent — it reads
  // dist/public/index.html as the template and overwrites it with the homepage
  // render). Re-running without a fresh `vite build` would ship the homepage body
  // on every route, so fail loudly instead.
  if (!template.includes('<div id="root"></div>')) {
    console.error(
      '✗  index.html has no empty <div id="root"></div> placeholder — it was likely\n' +
        '   already prerendered. Run a fresh `vite build` before prerendering.',
    );
    process.exit(1);
  }

  console.log('Prerendering routes…');

  let rendered = 0;
  const failed = [];

  for (const route of ROUTES) {
    let appHtml = '';
    let routeJsonLd = [];
    try {
      const result = render(route);
      // React 19 emits preload links for every eager <img>, including images
      // far below the fold. On mobile these cause tens of MB of PNG downloads
      // before the user scrolls. Keep the rendered images, not their eager
      // speculative preloads; browser loading/lazy loading still works.
      appHtml = result.html.replace(/<link rel="preload" as="image"[^>]*\/>/g, '');
      routeJsonLd = result.jsonLd ?? [];
    } catch (err) {
      console.warn(`  ⚠  ${route} — SSR render threw: ${err.message}`);
    }

    let html = template;
    html = injectMeta(html, route);
    html = injectPageJsonLd(html, routeJsonLd);

    if (appHtml) {
      html = html.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`);
      rendered++;
    } else {
      failed.push(route);
    }

    writeRoute(route, html);
  }

  console.log(`\nDone — ${rendered}/${ROUTES.length} routes prerendered.`);

  // Fail the build if ANY route produced empty content. Shipping a template-only
  // file would re-introduce the empty <div id="root"></div> in production with a
  // green build — exactly the failure this prerender exists to prevent.
  if (failed.length > 0) {
    console.error(
      `\n✗  ${failed.length} route(s) produced EMPTY content (would ship an empty ` +
        '<div id="root"></div> to production):',
    );
    for (const route of failed) console.error(`     - ${route}`);
    console.error('\n   Failing the build to prevent shipping empty HTML.');
    process.exit(1);
  }

  // Write noindex-only pages: live interactive routes that need a static shell
  // with <meta name="robots" content="noindex, nofollow"> baked in, but are
  // unsafe or unnecessary to SSR-render at build time (dynamic API-driven tool).
  // Using function replacement to guard against "$"-sequence corruption.
  const NOINDEX_ONLY_ROUTES = ['/instant-quote'];
  for (const urlPath of NOINDEX_ONLY_ROUTES) {
    let noindexHtml = template;
    // Replace the template's default "index, follow" directive outright so the
    // page never ships two conflicting <meta name="robots"> tags.
    const robotsRe = /<meta name="robots" content="[^"]*"\s*\/?>/;
    if (robotsRe.test(noindexHtml)) {
      noindexHtml = noindexHtml.replace(
        robotsRe,
        () => '<meta name="robots" content="noindex, nofollow" />',
      );
    } else {
      noindexHtml = noindexHtml.replace(
        '</head>',
        () => '  <meta name="robots" content="noindex, nofollow" />\n</head>',
      );
    }
    // googlebot/bingbot directives aren't in the base template — add them.
    noindexHtml = noindexHtml.replace(
      '</head>',
      () =>
        '  <meta name="googlebot" content="noindex, nofollow" />\n' +
        '  <meta name="bingbot" content="noindex, nofollow" />\n' +
        '</head>',
    );
    writeRoute(urlPath, noindexHtml);
    console.log(`  ✓  ${BASE_URL}${urlPath} (noindex, shell only)`);
  }

  // Prerender 404.html -------------------------------------------------------
  // vercel.json "routes" serves this file with HTTP 404 status for any request
  // that doesn't resolve to a prerendered static file.  We pass a guaranteed-
  // nonexistent path so Wouter falls through to the catch-all
  // <Route component={NotFound} /> in App.tsx and renders that component.
  try {
    const { html: nfHtml } = render('/__not_found__');
    let notFoundHtml = template;
    notFoundHtml = rep(
      notFoundHtml,
      /<title>[^<]+<\/title>/,
      '<title>404 — Page Not Found | Merch Club</title>',
    );
    notFoundHtml = notFoundHtml.replace(
      /(<meta name="description" content=")[^"]*"/,
      (_, p) => `${p}The page you're looking for doesn't exist. Head back to the Merch Club homepage."`,
    );
    // Unknown URLs must not be indexed or canonicalized to the homepage.
    notFoundHtml = notFoundHtml.replace(
      /<meta name="robots" content="[^"]*"\s*\/?>/,
      () => '<meta name="robots" content="noindex, nofollow" />',
    );
    notFoundHtml = notFoundHtml.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, '');
    notFoundHtml = notFoundHtml.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, '');
    if (nfHtml) {
      notFoundHtml = notFoundHtml.replace(
        '<div id="root"></div>',
        () => `<div id="root">${nfHtml}</div>`,
      );
    }
    fs.writeFileSync(path.join(DIST, '404.html'), notFoundHtml, 'utf8');
    console.log('  ✓  404.html');
  } catch (err) {
    console.warn('  ⚠  404.html — render threw:', err.message);
  }
}

main().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
