import { CheckCircle2, ClipboardList, Sparkles } from "lucide-react";
import SEO from "@/components/seo";
import ProductGallery from "@/components/showroom/product-gallery";
import {
  bakerGroupRockwellDecoration,
  bakerGroupRockwellFeatures,
  bakerGroupRockwellGallery,
  bakerGroupRockwellOrderRows,
  bakerGroupRockwellPresentation,
  bakerGroupRockwellSpecs,
  bakerGroupRockwellTotals,
  formatUsd,
} from "@/data/baker-group-rockwell";

const BLACK = "#111111";
const SILVER_877C = "#8A8D8F";

export default function ShowroomBakerGroupRockwell() {
  const p = bakerGroupRockwellPresentation;

  return (
    <div
      className="min-h-[100dvh] bg-[#F2F3F4] text-[#1C1D1E]"
      style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}
    >
      <SEO
        title={p.seo.title}
        description={p.seo.description}
        path={p.seo.path}
        robots="noindex, nofollow, noimageindex"
      />

      <nav
        aria-label="Baker Group Rockwell Automation navigation"
        className="sticky top-0 z-30 border-t-2 border-t-[#8A8D8F] border-b border-b-[#111111]/12 bg-[#F2F3F4]/95 backdrop-blur-sm"
        data-testid="nav-showroom-baker-group-rockwell"
      >
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-5 py-3 sm:px-10">
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#111111]">
            {p.program}
          </span>
          <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 py-0.5 [scrollbar-width:thin]">
            {[
              { id: "gallery", label: "Mockups", href: "#gallery" },
              { id: "order-breakdown", label: "Size & Pricing", href: "#order-breakdown" },
              { id: "decoration", label: "Decoration", href: "#decoration" },
              { id: "specs", label: "Specs", href: "#specs" },
            ].map((item) => (
              <li key={item.id} className="shrink-0">
                <a
                  href={item.href}
                  data-testid={`link-nav-${item.id}`}
                  className="inline-flex min-h-9 items-center whitespace-nowrap border border-[#8A8D8F]/50 bg-white px-3.5 text-xs font-semibold text-[#111111] transition-colors hover:border-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] sm:min-h-10 sm:px-4 sm:text-sm"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-10 sm:px-10 sm:pt-14 sm:pb-12">
        <div
          className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]"
          style={{ color: "#5C6062" }}
        >
          <span className="h-[2px] w-8" style={{ background: SILVER_877C }} />
          Prepared for {p.client} &middot; {p.program} &middot; {p.style}
        </div>
        <h1
          className="mt-5 max-w-4xl text-[2.2rem] font-semibold leading-[0.98] tracking-tight sm:text-6xl"
          style={{ color: BLACK }}
          data-testid="text-showroom-title"
        >
          {p.title}
        </h1>
        <div className="mt-6 grid gap-6 border-t border-[#8A8D8F]/45 pt-5 lg:grid-cols-12 lg:items-end">
          <div className="space-y-2.5 lg:col-span-7">
            <p className="text-base leading-relaxed text-[#4B4E50]">{p.intro}</p>
            <p
              className="inline-flex items-center gap-2 border-l-2 border-[#111111] pl-3 text-sm font-semibold text-[#111111]"
              data-testid="text-womens-available"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5C6062]" aria-hidden />
              {p.womensNote}
            </p>
          </div>
          <div className="flex flex-wrap gap-6 border border-[#8A8D8F]/40 bg-white px-5 py-4 tabular-nums lg:col-span-5 lg:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5C6062]">Color &amp; Sizes</p>
              <p className="mt-1 text-base font-semibold text-[#111111]">{p.color}</p>
              <p className="text-xs text-[#4B4E50]">{p.sizeRange}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5C6062]">Quoted Run</p>
              <p className="mt-1 text-base font-semibold text-[#111111]" data-testid="text-total-units">
                {bakerGroupRockwellTotals.totalUnits} units
              </p>
              <p className="text-xs text-[#4B4E50]">From $33.13 / unit (XS–XL)</p>
            </div>
          </div>
        </div>
      </header>

      <div id="gallery" className="scroll-mt-20">
        <ProductGallery
          items={bakerGroupRockwellGallery}
          productName={p.title}
          theme="baker"
        />
      </div>

      <main className="mx-auto max-w-[1400px] px-5 py-16 sm:px-10">
        {/* Size / Qty / Price Breakdown */}
        <section
          id="order-breakdown"
          aria-labelledby="h-order-breakdown"
          data-testid="section-order-breakdown"
          className="scroll-mt-24 border-t-2 border-[#111111] pt-10"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#5C6062]">
                <ClipboardList className="h-3.5 w-3.5 text-[#111111]" aria-hidden /> Order &amp; Pricing Breakdown
              </p>
              <h2
                id="h-order-breakdown"
                className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] sm:text-4xl"
              >
                {p.color} &mdash; {bakerGroupRockwellTotals.totalUnits} units
              </h2>
            </div>
            <p className="text-sm text-[#4B4E50]">
              {p.sizeRange} &middot; {p.womensNote}
            </p>
          </div>

          <div className="mt-8 border border-[#8A8D8F]/40 bg-white p-6">
            <div className="overflow-x-auto">
              <table
                className="w-full min-w-[500px] border-collapse text-left text-sm tabular-nums"
                data-testid="table-order-breakdown"
              >
                <caption className="sr-only">
                  Size, quantity, and unit price breakdown for Sport-Tek ST407 in Black Triad Solid
                </caption>
                <thead>
                  <tr className="border-b-2 border-[#111111] text-[11px] uppercase tracking-[0.18em] text-[#5C6062]">
                    <th scope="col" className="py-2.5 pr-4 font-semibold">Color / Size</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">Quantity</th>
                    <th scope="col" className="px-4 py-2.5 text-right font-semibold">Unit Price</th>
                    <th scope="col" className="py-2.5 pl-4 text-right font-semibold">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#8A8D8F]/25">
                  {bakerGroupRockwellOrderRows.map((row) => (
                    <tr key={row.size} className={row.quantity === 0 ? "text-[#8A8D8F]" : "text-[#1C1D1E]"}>
                      <th scope="row" className="py-2.5 pr-4 font-semibold text-[#111111]">
                        {row.label}
                      </th>
                      <td className="px-4 py-2.5 text-right font-medium">{row.quantity}</td>
                      <td className="px-4 py-2.5 text-right">{formatUsd(row.unitPrice)}</td>
                      <td className="py-2.5 pl-4 text-right font-medium">
                        {row.quantity > 0 ? formatUsd(row.quantity * row.unitPrice) : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-[#111111] text-base font-semibold text-[#111111]">
                    <th scope="row" className="py-3 pr-4">Total Units</th>
                    <td className="px-4 py-3 text-right" data-testid="text-table-total-units">
                      {bakerGroupRockwellTotals.totalUnits}
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-normal uppercase tracking-[0.16em] text-[#5C6062]">
                      Est. Subtotal
                    </td>
                    <td className="py-3 pl-4 text-right" data-testid="text-order-subtotal">
                      {formatUsd(bakerGroupRockwellTotals.subtotal)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        {/* Decoration */}
        <section
          id="decoration"
          aria-labelledby="h-decoration"
          className="mt-16 scroll-mt-24 border-t border-[#8A8D8F]/45 pt-10"
        >
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#5C6062]">
            <Sparkles className="h-3.5 w-3.5 text-[#111111]" aria-hidden /> Co-Branded Decoration
          </p>
          <h2 id="h-decoration" className="mt-2 text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
            Three-location Baker Group &times; Rockwell Automation branding
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {bakerGroupRockwellDecoration.map((item) => (
              <div key={item.location} className="border border-[#8A8D8F]/40 bg-white p-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5C6062]">
                  {item.location}
                </p>
                <p className="mt-2 text-lg font-semibold text-[#111111]">{item.artwork}</p>
                <p className="mt-2 text-sm leading-relaxed text-[#4B4E50]">{item.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Specifications & Features */}
        <section
          id="specs"
          aria-labelledby="h-specs"
          className="mt-16 scroll-mt-24 border-t border-[#8A8D8F]/45 pt-10"
        >
          <h2 id="h-specs" className="text-2xl font-semibold tracking-tight text-[#111111] sm:text-3xl">
            Garment specifications &amp; construction
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <dl className="divide-y divide-[#8A8D8F]/30 border border-[#8A8D8F]/40 bg-white p-6 lg:col-span-7">
              {bakerGroupRockwellSpecs.map((spec) => (
                <div key={spec.label} className="grid gap-1 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-3 sm:gap-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5C6062]">
                    {spec.label}
                  </dt>
                  <dd className="text-sm font-medium text-[#111111] sm:col-span-2">{spec.value}</dd>
                </div>
              ))}
            </dl>
            <div className="border border-[#8A8D8F]/40 bg-white p-6 lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5C6062]">
                Construction Details
              </p>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#2E3032]">
                {bakerGroupRockwellFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#8A8D8F]" aria-hidden />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#8A8D8F]/35 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#5C6062] sm:px-10">
        <span>Merch Club &middot; {p.program}</span>
        <span>Unlisted client presentation</span>
      </footer>
    </div>
  );
}
