import { AlertTriangle, ArrowRight, CheckCircle2, ClipboardList, Folder, Sparkles } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import ShowroomNav from "@/components/showroom/showroom-nav";
import {
  earlierSnapOption,
  finalSelectionOptions,
  navyFullZipArchiveOptions,
  whiteApparelArchiveOptions,
} from "@/data/hologic-options";
import { explorerPresentation } from "@/data/hologic-explorer-mens";
import { galleryFor, hologicProducts } from "@/data/hologic-products";
import {
  ORDER_SIZES,
  RAINIER_PRICING,
  formatUsd,
  formatWholeUsd,
  history2026Mens,
  history2026Womens,
  option2027AMens,
  option2027AWomens,
  option2027BMens,
  option2027BWomens,
  orderPlanTotals,
  stockCheckOptionB,
  womensXlStockCheck,
} from "@/data/hologic-order-plan";

const cover = (id: string, fallback: string) => galleryFor(id)[0]?.thumbnail ?? fallback;
const quarterZipArchiveCount = hologicProducts.filter((p) => p.collection === "quarter-zip").length;

const NAVY = "#1d2a4a";

const FINAL_DECORATION_LOCATIONS = [
  {
    location: "Chest (Men's Right · Women's Left)",
    artwork: "HOLOGIC wordmark — White",
    note: "Right chest on Men's to clear the left vertical zippered chest pocket; standard left chest on Women's.",
  },
  {
    location: "Right Sleeve",
    artwork: "HEALTH emblem — White",
    note: "Applied on the upper right sleeve opposite the tonal Cutter & Buck shield on the left sleeve.",
  },
  {
    location: "Upper Back Yoke",
    artwork: "Champions Club — Gold (2-line)",
    note: "Centered just below the back collar seam in metallic gold embroidery.",
  },
];

export default function ShowroomHologic() {
  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`${explorerPresentation.client} — Final Selection (Rainier Puffer Jackets)`}
        description="Final apparel selection prepared for HOLOGIC Champions Club 2027: Cutter & Buck Rainier Recycled Insulated Puffer Men's and Women's Full Zip Jackets, final decoration details, total inventory, and order planning."
        path="/showroom/hologic"
        robots="noindex, nofollow, noimageindex"
      />
      <ShowroomNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-10 sm:px-10 sm:pt-16 sm:pb-14">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Prepared for {explorerPresentation.client} &middot; {explorerPresentation.title} &middot; Final Selection
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: NAVY }} data-testid="text-showroom-title">
          Final Selection
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1d2a4a]/15 pt-5">
          <p className="max-w-2xl text-base text-[#4a5368]">
            HOLOGIC&rsquo;s selected outerwear for Champions Club 2027: the Cutter &amp; Buck Rainier Recycled Insulated Puffer in Men&rsquo;s and Women&rsquo;s silhouettes. Open either jacket below for updated decoration mockups, specifications, and total available inventory.
          </p>
          <p className="inline-flex items-center gap-2 text-sm font-semibold tabular-nums text-[#1d2a4a]">
            <CheckCircle2 className="h-4 w-4" aria-hidden /> 2 final garments &middot; Men&rsquo;s &amp; Women&rsquo;s
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <section aria-label="Final selected jackets">
          <ol className="grid grid-cols-1 gap-x-10 gap-y-14 md:grid-cols-2">
            {finalSelectionOptions.map((o, i) => (
              <li key={o.id} className="showroom-in flex flex-col" style={{ animationDelay: `${i * 80}ms` }} data-testid={`card-option-${o.id}`}>
                <Link href={o.presentationPath} data-testid={`link-option-${o.id}`} className="group block focus:outline-none">
                  <div className="relative aspect-[4/5] overflow-hidden bg-white ring-1 ring-[#1d2a4a]/10 shadow-[0_1px_2px_rgba(29,42,74,0.06),0_16px_40px_-20px_rgba(29,42,74,0.28)] transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(29,42,74,0.08),0_28px_56px_-22px_rgba(29,42,74,0.38)] group-focus-visible:ring-2 group-focus-visible:ring-[#1d2a4a] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#f3f4f7] motion-reduce:transition-none">
                    {cover(o.id, o.image) ? (
                      <img
                        src={cover(o.id, o.image)}
                        alt={o.name}
                        loading="eager"
                        decoding="async"
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center px-6 text-center text-sm text-[#6b7386]">Imagery not yet supplied</span>
                    )}
                  </div>
                  <div className="mt-5 flex items-baseline gap-3">
                    <span className="text-xs font-semibold tabular-nums tracking-widest" style={{ color: NAVY }}>{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className="block text-xl font-semibold leading-tight text-[#1d2a4a]">{o.name}</span>
                      <span className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]/75 group-hover:text-[#1d2a4a]">
                        Mockups, decoration, specs &amp; total inventory <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                      </span>
                    </span>
                  </div>
                </Link>
                <div className="ml-7 mt-3 border-l-2 border-[#1d2a4a] pl-3.5" data-testid={`text-availability-${o.id}`}>
                  {o.priceLabel && (
                    <p className="mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm tabular-nums" data-testid={`text-price-${o.id}`}>
                      <span className="font-semibold text-[#1d2a4a]">{formatUsd(RAINIER_PRICING.unitPrice)} / jacket</span>
                      <span className="text-xs text-[#6b7386] line-through">MSRP {formatWholeUsd(RAINIER_PRICING.msrp)}</span>
                      <span className="bg-[#1d2a4a]/10 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#1d2a4a]">
                        Save {formatUsd(RAINIER_PRICING.savingsPerUnit)} ({RAINIER_PRICING.savingsPercent}%)
                      </span>
                    </p>
                  )}
                  <p className="text-sm font-semibold text-[#1d2a4a]">{o.availabilityLabel}</p>
                  <p className="text-sm leading-relaxed text-[#4a5368]">{o.availabilityDetail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="h-final-decoration" className="mt-20 border-t-2 border-[#1d2a4a] pt-10" data-testid="section-final-decoration">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6b7386]">
                <Sparkles className="h-3.5 w-3.5 text-[#1d2a4a]" aria-hidden /> Final Decoration Specification
              </p>
              <h2 id="h-final-decoration" className="mt-2 text-2xl font-semibold tracking-tight text-[#1d2a4a] sm:text-4xl">
                Three-location HOLOGIC branding
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#4a5368]">
              Confirmed logo placements shown on the updated Rainier mockups. Final embroidery sizing and thread colors are locked at proof approval.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {FINAL_DECORATION_LOCATIONS.map((item) => (
              <div key={item.location} className="border border-[#1d2a4a]/15 bg-white p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">{item.location}</p>
                <p className="mt-2 text-lg font-semibold text-[#1d2a4a]">{item.artwork}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4a5368]">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="h-order-details" className="mt-20 border-t-2 border-[#1d2a4a] pt-10" data-testid="section-order-details">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#6b7386]">
                <ClipboardList className="h-3.5 w-3.5 text-[#1d2a4a]" aria-hidden /> Program Planning
              </p>
              <h2 id="h-order-details" className="mt-2 text-2xl font-semibold tracking-tight text-[#1d2a4a] sm:text-4xl">
                Order Details &mdash; 2026 Reference &amp; 2027 Recommendation
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#4a5368]">
              Side-by-side view of last year&rsquo;s Champions Club quantities alongside the recommended size breakdown for this year&rsquo;s Rainier order.
            </p>
          </div>

          <div className="mt-8 border border-[#1d2a4a]/20 bg-white p-6" data-testid="card-rainier-pricing">
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Final Program Pricing</p>
                <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1 tabular-nums">
                  <span className="text-3xl font-semibold text-[#1d2a4a]" data-testid="text-unit-price">
                    {formatUsd(RAINIER_PRICING.unitPrice)}
                  </span>
                  <span className="text-sm font-medium text-[#4a5368]">per jacket (Men&rsquo;s &amp; Women&rsquo;s)</span>
                  <span className="text-sm text-[#6b7386] line-through" data-testid="text-msrp-price">
                    MSRP {formatWholeUsd(RAINIER_PRICING.msrp)}
                  </span>
                  <span className="bg-[#1d2a4a] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-[0.14em] text-white">
                    Save {formatUsd(RAINIER_PRICING.savingsPerUnit)} / jacket ({RAINIER_PRICING.savingsPercent}% off MSRP)
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-6 border-t border-[#1d2a4a]/10 pt-4 text-sm tabular-nums lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b7386]">Option A ({orderPlanTotals.optionA.grand} jackets)</p>
                  <p className="mt-1 text-lg font-semibold text-[#1d2a4a]">
                    {formatUsd(orderPlanTotals.optionA.grand * RAINIER_PRICING.unitPrice)}
                  </p>
                  <p className="text-xs text-[#4a5368]">
                    Saves {formatUsd(orderPlanTotals.optionA.grand * RAINIER_PRICING.savingsPerUnit)} vs. {formatWholeUsd(orderPlanTotals.optionA.grand * RAINIER_PRICING.msrp)} MSRP
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6b7386]">Option B ({orderPlanTotals.optionB.grand} jackets)</p>
                  <p className="mt-1 text-lg font-semibold text-[#1d2a4a]">
                    {formatUsd(orderPlanTotals.optionB.grand * RAINIER_PRICING.unitPrice)}
                  </p>
                  <p className="text-xs text-[#4a5368]">
                    Saves {formatUsd(orderPlanTotals.optionB.grand * RAINIER_PRICING.savingsPerUnit)} vs. {formatWholeUsd(orderPlanTotals.optionB.grand * RAINIER_PRICING.msrp)} MSRP
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 border border-[#1d2a4a]/20 bg-white p-6 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">2026 Order History</p>
              <h3 className="mt-2 text-xl font-semibold text-[#1d2a4a]">Last year&rsquo;s Champions Club vests</h3>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm tabular-nums" data-testid="table-2026-history">
                  <caption className="sr-only">2026 Champions Club vest quantities ordered by size</caption>
                  <thead>
                    <tr className="border-b-2 border-[#1d2a4a] text-[11px] uppercase tracking-[0.18em] text-[#6b7386]">
                      <th scope="col" className="py-2 pr-4 font-semibold">Size</th>
                      <th scope="col" className="px-3 py-2 text-right font-semibold">Men&rsquo;s</th>
                      <th scope="col" className="py-2 pl-3 text-right font-semibold">Women&rsquo;s</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1d2a4a]/10">
                    {ORDER_SIZES.map((size) => (
                      <tr key={size}>
                        <th scope="row" className="py-2 pr-4 font-semibold text-[#1d2a4a]">{size}</th>
                        <td className="px-3 py-2 text-right text-[#4a5368]">{history2026Mens[size] || "—"}</td>
                        <td className="py-2 pl-3 text-right text-[#4a5368]">{history2026Womens[size] || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#1d2a4a] font-semibold text-[#1d2a4a]">
                      <th scope="row" className="py-2.5 pr-4">Total ({orderPlanTotals.history2026.grand})</th>
                      <td className="px-3 py-2.5 text-right">{orderPlanTotals.history2026.mens}</td>
                      <td className="py-2.5 pl-3 text-right">{orderPlanTotals.history2026.womens}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <div className="mt-4 space-y-1.5 border-t border-[#1d2a4a]/10 pt-3.5 text-xs leading-relaxed text-[#4a5368]">
                <p>
                  Women&rsquo;s total combines two orders ({orderPlanTotals.history2026.womensFirst} + {orderPlanTotals.history2026.womensAdditional}).
                </p>
                <p>
                  Requested after the program: {orderPlanTotals.history2026.postProgramRequests} more vests (2 Men&rsquo;s L, 1 Men&rsquo;s 2XL, 2 Women&rsquo;s S).
                </p>
              </div>
            </div>

            <div className="min-w-0 border border-[#1d2a4a]/20 bg-white p-6 lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">2027 Recommended Order</p>
              <h3 className="mt-2 text-xl font-semibold text-[#1d2a4a]">Recommended Rainier size run</h3>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[440px] border-collapse text-left text-sm tabular-nums" data-testid="table-2027-recommended">
                  <caption className="sr-only">2027 Rainier recommended order quantities comparing Option A and Option B</caption>
                  <thead>
                    <tr className="border-b border-[#1d2a4a]/15 text-[11px] uppercase tracking-[0.16em] text-[#1d2a4a]">
                      <th scope="col" rowSpan={2} className="border-b-2 border-[#1d2a4a] py-2 pr-3 align-bottom font-semibold text-[#6b7386]">
                        Size
                      </th>
                      <th scope="colgroup" colSpan={2} className="px-3 py-1.5 text-center font-semibold">
                        Option A &middot; Match last year
                      </th>
                      <th scope="colgroup" colSpan={2} className="bg-[#1d2a4a]/[0.04] px-3 py-1.5 text-center font-semibold">
                        Option B &middot; Match + {orderPlanTotals.optionB.extras} on hand
                      </th>
                    </tr>
                    <tr className="border-b-2 border-[#1d2a4a] text-[11px] uppercase tracking-[0.16em] text-[#6b7386]">
                      <th scope="col" className="px-3 py-2 text-right font-semibold">Men&rsquo;s</th>
                      <th scope="col" className="px-3 py-2 text-right font-semibold">Women&rsquo;s</th>
                      <th scope="col" className="bg-[#1d2a4a]/[0.04] px-3 py-2 text-right font-semibold">Men&rsquo;s</th>
                      <th scope="col" className="bg-[#1d2a4a]/[0.04] px-3 py-2 text-right font-semibold">Women&rsquo;s</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1d2a4a]/10">
                    {ORDER_SIZES.map((size) => {
                      const menDelta = option2027BMens[size] - option2027AMens[size];
                      const womenDelta = option2027BWomens[size] - option2027AWomens[size];
                      return (
                        <tr key={size}>
                          <th scope="row" className="py-2 pr-3 font-semibold text-[#1d2a4a]">{size}</th>
                          <td className="px-3 py-2 text-right text-[#4a5368]">{option2027AMens[size] || "—"}</td>
                          <td className="px-3 py-2 text-right text-[#4a5368]">{option2027AWomens[size] || "—"}</td>
                          <td
                            className={`px-3 py-2 text-right ${
                              menDelta > 0
                                ? "bg-[#1d2a4a]/[0.1] font-semibold text-[#1d2a4a]"
                                : "bg-[#1d2a4a]/[0.04] text-[#4a5368]"
                            }`}
                          >
                            {option2027BMens[size] || "—"}
                            {menDelta > 0 && (
                              <span className="ml-1.5 inline-block bg-[#1d2a4a] px-1 py-0.5 text-[10px] font-semibold leading-none text-white">
                                +{menDelta}
                              </span>
                            )}
                          </td>
                          <td
                            className={`px-3 py-2 text-right ${
                              womenDelta > 0
                                ? "bg-[#1d2a4a]/[0.1] font-semibold text-[#1d2a4a]"
                                : "bg-[#1d2a4a]/[0.04] text-[#4a5368]"
                            }`}
                          >
                            {option2027BWomens[size] || "—"}
                            {womenDelta > 0 && (
                              <span className="ml-1.5 inline-block bg-[#1d2a4a] px-1 py-0.5 text-[10px] font-semibold leading-none text-white">
                                +{womenDelta}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[#1d2a4a] font-semibold text-[#1d2a4a]">
                      <th scope="row" className="py-2.5 pr-3">Total</th>
                      <td className="px-3 py-2.5 text-right">{orderPlanTotals.optionA.mens}</td>
                      <td className="px-3 py-2.5 text-right">{orderPlanTotals.optionA.womens}</td>
                      <td className="bg-[#1d2a4a]/[0.04] px-3 py-2.5 text-right">{orderPlanTotals.optionB.mens}</td>
                      <td className="bg-[#1d2a4a]/[0.04] px-3 py-2.5 text-right">{orderPlanTotals.optionB.womens}</td>
                    </tr>
                    <tr className="border-t border-[#1d2a4a]/15 text-xs font-semibold text-[#1d2a4a]">
                      <th scope="row" className="py-2 pr-3 uppercase tracking-[0.14em] text-[#6b7386]">Combined</th>
                      <td colSpan={2} className="px-3 py-2 text-right" data-testid="text-total-option-a">
                        {orderPlanTotals.optionA.grand} jackets
                      </td>
                      <td colSpan={2} className="bg-[#1d2a4a]/[0.04] px-3 py-2 text-right" data-testid="text-total-option-b">
                        {orderPlanTotals.optionB.grand} jackets
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="mt-4 border-t border-[#1d2a4a]/10 pt-3.5 text-xs leading-relaxed text-[#4a5368]">
                Option B adds {orderPlanTotals.optionB.extras} jackets in your highest-demand sizes so you have extras on hand.
              </p>
            </div>
          </div>

          <div className="mt-6 border border-[#1d2a4a]/20 bg-white p-6" data-testid="card-stock-check">
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Inventory Coverage Check</p>
                <h3 className="mt-1.5 text-lg font-semibold text-[#1d2a4a]">
                  Option B ({orderPlanTotals.optionB.grand} jackets) vs. current total Rainier stock
                </h3>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1d2a4a]">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden />
                {stockCheckOptionB.mens.every((r) => r.covered) && stockCheckOptionB.womens.every((r) => r.covered)
                  ? "All Option B sizes covered"
                  : "Review size coverage below"}
              </p>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {[
                { title: "Men's Rainier (MCO00018)", rows: stockCheckOptionB.mens },
                { title: "Women's Rainier (LCO00007)", rows: stockCheckOptionB.womens },
              ].map((group) => (
                <div key={group.title} className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm tabular-nums">
                    <caption className="mb-2 text-left text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]">
                      {group.title}
                    </caption>
                    <thead>
                      <tr className="border-b border-[#1d2a4a]/25 text-[11px] uppercase tracking-[0.16em] text-[#6b7386]">
                        <th scope="col" className="py-1.5 pr-3 font-semibold">Size</th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold">Needed</th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold">Available</th>
                        <th scope="col" className="py-1.5 pl-2 text-right font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1d2a4a]/10">
                      {group.rows.map((row) => (
                        <tr key={row.size}>
                          <th scope="row" className="py-1.5 pr-3 font-semibold text-[#1d2a4a]">{row.size}</th>
                          <td className="px-2 py-1.5 text-right text-[#4a5368]">{row.needed}</td>
                          <td className="px-2 py-1.5 text-right text-[#4a5368]">{row.available.toLocaleString()}</td>
                          <td className="py-1.5 pl-2 text-right">
                            {row.covered ? (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Covered
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800">
                                <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> Short {row.shortfall}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>

            {womensXlStockCheck && !womensXlStockCheck.covered && (
              <div
                className="mt-5 flex items-start gap-3 border-l-4 border-amber-600 bg-amber-50 px-4 py-3 text-sm text-amber-950"
                data-testid="notice-womens-xl"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden />
                <p>
                  Women&rsquo;s XL: only {womensXlStockCheck.available} in the blue-zipper trim against {womensXlStockCheck.needed} needed.{" "}
                  {stockCheckOptionB.womensXlAltAvailable} are available with the silver zipper. Let us know which you prefer.
                </p>
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="min-w-0 border border-[#1d2a4a]/20 bg-white p-6 lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Next Steps</p>
              <h3 className="mt-2 text-lg font-semibold text-[#1d2a4a]">What we need from you</h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[#4a5368]">
                <li>Your FY27 Champions Club count by size, or a thumbs-up to match last year.</li>
                <li>Any vests left over from 2026, by size, so we can trim the run.</li>
              </ol>
            </div>

            <div className="border border-[#1d2a4a]/20 bg-[#fbfbfc] p-6 lg:col-span-5" data-testid="card-sales-leadership-2026">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Separate Program &middot; Reference Only</p>
              <h3 className="mt-2 text-lg font-semibold text-[#1d2a4a]">2026 Sales Leadership quarter-zips</h3>
              <p className="mt-2 text-sm font-semibold tabular-nums text-[#1d2a4a]">
                Men&rsquo;s {orderPlanTotals.salesLeadership2026.mens} &middot; Women&rsquo;s {orderPlanTotals.salesLeadership2026.womens} &middot; Total {orderPlanTotals.salesLeadership2026.grand}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#4a5368]">
                Running Sales Leadership again this year? We can build that order alongside this one.
              </p>
            </div>
          </div>

          <p className="mt-6 text-sm text-[#4a5368]">
            Final jacket price is <strong className="font-semibold text-[#1d2a4a]">{formatUsd(RAINIER_PRICING.unitPrice)}</strong> each (MSRP {formatWholeUsd(RAINIER_PRICING.msrp)}, saving {formatUsd(RAINIER_PRICING.savingsPerUnit)} per jacket). Delivery timeline will follow with your estimate.
          </p>
        </section>

        <section aria-labelledby="h-earlier-snap" className="mt-20 border-t border-[#1d2a4a]/15 pt-10">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="h-earlier-snap" className="text-xs font-semibold uppercase tracking-[0.24em] text-[#6b7386]">
              Earlier snap-closure option
            </h2>
            <p className="text-xs text-[#6b7386]">Retained separately because it has a snap closure rather than a full zip</p>
          </div>
          <Link
            href={earlierSnapOption.presentationPath}
            data-testid={`link-option-${earlierSnapOption.id}`}
            className="group flex flex-col gap-5 border border-[#1d2a4a]/20 bg-[#fbfbfc] p-5 transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:gap-7"
          >
            <img
              src={cover(earlierSnapOption.id, earlierSnapOption.image)}
              alt={earlierSnapOption.name}
              loading="lazy"
              decoding="async"
              className="h-28 w-24 shrink-0 bg-white object-contain ring-1 ring-[#1d2a4a]/10"
            />
            <div className="flex-1">
              <p className="text-lg font-semibold text-[#1d2a4a]">{earlierSnapOption.name}</p>
              <p className="mt-1 text-sm font-semibold text-[#1d2a4a]/80">{earlierSnapOption.availabilityLabel}</p>
              <p className="mt-1 text-sm leading-relaxed text-[#4a5368]">{earlierSnapOption.availabilityDetail}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]">
              View option <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
            </span>
          </Link>
        </section>

        <section aria-labelledby="h-archives" className="mt-14 border-t border-[#1d2a4a]/15 pt-10">
          <h2 id="h-archives" className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-[#6b7386]">
            Previous collections &amp; archives
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <Link
              href="/showroom/hologic/white-apparel-archive"
              data-testid="link-folder-white-apparel-archive"
              className="group flex min-h-16 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 py-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center gap-2.5"><Folder className="h-4 w-4 shrink-0" aria-hidden /> White Apparel Archive</span>
              <span className="text-xs font-normal text-[#6b7386]">{whiteApparelArchiveOptions.length} options</span>
            </Link>
            <Link
              href="/showroom/hologic/navy-full-zip-archive"
              data-testid="link-folder-navy-full-zip-archive"
              className="group flex min-h-16 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 py-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center gap-2.5"><Folder className="h-4 w-4 shrink-0" aria-hidden /> Navy Full-Zip Archive</span>
              <span className="text-xs font-normal text-[#6b7386]">{navyFullZipArchiveOptions.length} jackets</span>
            </Link>
            <Link
              href="/showroom/hologic/quarter-zip"
              data-testid="link-folder-quarter-zip"
              className="group flex min-h-16 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 py-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center gap-2.5"><Folder className="h-4 w-4 shrink-0" aria-hidden /> Quarter Zip archive</span>
              <span className="text-xs font-normal text-[#6b7386]">{quarterZipArchiveCount} garments</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; {explorerPresentation.client} &middot; {explorerPresentation.title}</span>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/showroom/hologic/white-apparel-archive" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-white-archive">White Apparel Archive</Link>
          <Link href="/showroom/hologic/navy-full-zip-archive" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-navy-archive">Navy Full-Zip Archive</Link>
          <Link href="/showroom/hologic/quarter-zip" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-quarter-zip">Quarter Zip archive</Link>
        </div>
      </footer>
      <style>{`
        @keyframes showroom-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .showroom-in { animation: showroom-in .6s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .showroom-in { animation: none; } }
      `}</style>
    </div>
  );
}
