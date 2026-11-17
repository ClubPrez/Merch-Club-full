import { useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Expand, ExternalLink } from "lucide-react";
import SEO from "@/components/seo";
import ImageLightbox, { type LightboxItem } from "@/components/showroom/image-lightbox";
import type { ladiesVest } from "@/data/hologic-ladies-vest";

export type Quantity = number | string;
export type ProductResearchData = Omit<typeof ladiesVest, "inventory"> & {
  inventory: { size: string; quantity: Quantity }[];
  /** dated supplier projections, quantities aligned with inventory sizes */
  incomingInventory?: { label: string; quantities: Quantity[] }[];
};

const NAVY = "#1d2a4a";

interface Props { data: ProductResearchData; chartTitle: string }

export default function ProductResearch({ data: v, chartTitle }: Props) {
const photoItems: LightboxItem[] = v.photos.map((p) => ({
  id: p.id, title: p.label, caption: "Reference garment, undecorated", image: p.image, thumbnail: p.thumbnail, width: p.width, height: p.height,
}));
const sourceItems: LightboxItem[] = [
  { id: "inventory", title: "Supplied inventory snapshot", caption: "Original screenshot, not live stock", image: v.inventoryImage },
  { id: "size-chart", title: chartTitle, caption: `Original chart. ${v.measurementNote}`, image: v.sizeChartImage },
];
const exact = v.inventory.every((r) => typeof r.quantity === "number");
const nums = v.inventory.map((r) => (typeof r.quantity === "number" ? r.quantity : 0));
const totalSupplied = exact ? nums.reduce((n, q) => n + q, 0) : null;
const listed = new Set(v.inventory.map((r) => r.size));
const missing = v.sizeChart.map((r) => r.size).filter((sz) => !listed.has(sz));
const hasNumeric = v.sizeChart.some((r) => r.numeric);


return <ProductResearchView v={v} chartTitle={chartTitle} photoItems={photoItems} sourceItems={sourceItems} totalSupplied={totalSupplied} missing={missing} hasNumeric={hasNumeric} exact={exact} />;
}

function SectionHead({ num, title, children }: { num: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-2 border-t border-[#1d2a4a]/15 pt-5 sm:flex-row sm:items-baseline sm:gap-6">
      <span className="text-xs font-semibold tabular-nums tracking-widest" style={{ color: NAVY }}>{num}</span>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: NAVY }}>{title}</h2>
      {children && <p className="text-sm text-[#6b7386] sm:ml-auto sm:max-w-sm sm:text-right">{children}</p>}
    </div>
  );
}

function SourceButton({ item, i, label, refs, open }: { item: LightboxItem; i: number; label: string; refs: React.MutableRefObject<(HTMLButtonElement | null)[]>; open: (i: number) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <button
        ref={(el) => { refs.current[i] = el; }}
        type="button"
        onClick={() => open(i)}
        data-testid={`button-view-${item.id}`}
        className="inline-flex min-h-11 items-center gap-2 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-4 font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
      >
        <Expand className="h-4 w-4" aria-hidden /> {label}
      </button>
      <a href={item.image} target="_blank" rel="noopener noreferrer" data-testid={`link-open-${item.id}`}
        className="inline-flex items-center gap-1.5 text-[#4a5368] underline decoration-[#1d2a4a]/30 underline-offset-4 hover:text-[#1d2a4a]">
        Open original in new tab <ExternalLink className="h-3.5 w-3.5" aria-hidden />
      </a>
    </div>
  );
}

interface ViewProps { v: ProductResearchData; chartTitle: string; photoItems: LightboxItem[]; sourceItems: LightboxItem[]; totalSupplied: number | null; missing: string[]; hasNumeric: boolean; exact: boolean }

function ProductResearchView({ v, chartTitle, photoItems, sourceItems, totalSupplied, missing, hasNumeric, exact }: ViewProps) {
  const [photo, setPhoto] = useState<number | null>(null);
  const [source, setSource] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const photoRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sourceRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [lead, ...rest] = v.photos;

  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`HOLOGIC — ${v.name} reference`}
        description={`Garment reference for the ${v.name}: specifications, reference photography, supplied inventory snapshot and size chart.`}
        path={v.path}
        robots="noindex, nofollow, noimageindex"
      />

      <header className="mx-auto max-w-[1400px] px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-14">
        <Link href="/showroom/hologic" data-testid="link-back-presentation"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a]">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to presentation
        </Link>
        <div className="mt-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Apparel reference &middot; HOLOGIC
        </div>
        <h1 className="mt-5 text-[2.4rem] font-semibold leading-[0.95] tracking-tight sm:text-6xl" style={{ color: NAVY }} data-testid="text-product-name">
          {v.name}
        </h1>
        <p className="mt-6 max-w-2xl border-t border-[#1d2a4a]/15 pt-5 text-base text-[#4a5368]">
          The presentation boards show proposed HOLOGIC branding. The photographs here show the base garment, undecorated, so you can study fit, construction and styling as it actually arrives.
        </p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">
          {[["#photos", "Photographs"], ["#garment", "Garment"], ["#inventory", "Inventory snapshot"], ["#sizing", "Size chart"]].map(([h, l]) => (
            <a key={h} href={h} className="hover:text-[#1d2a4a] focus:outline-none focus-visible:text-[#1d2a4a] focus-visible:underline" data-testid={`link-jump-${h.slice(1)}`}>{l}</a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-20 px-5 pb-20 sm:space-y-28 sm:px-10">
        <section id="photos" aria-labelledby="h-photos" className="scroll-mt-6">
          <SectionHead num="01" title="Reference photographs">{v.photos.length} views &middot; select any to enlarge</SectionHead>
          <h2 id="h-photos" className="sr-only">Reference photographs</h2>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {[lead, ...rest].map((p, i) => (
              <li key={p.id} className={`vest-in ${i === 0 ? "col-span-2 row-span-2" : ""}`} style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}>
                <button
                  ref={(el) => { photoRefs.current[i] = el; }}
                  type="button"
                  onClick={() => setPhoto(i)}
                  aria-label={`Enlarge photo ${p.id}: ${p.label}`}
                  data-testid={`button-photo-${p.id}`}
                  className="group block w-full text-left focus:outline-none"
                >
                  <div className="relative aspect-square overflow-hidden bg-white ring-1 ring-[#1d2a4a]/8 shadow-[0_1px_2px_rgba(29,42,74,0.05),0_10px_28px_-18px_rgba(29,42,74,0.3)] group-focus-visible:ring-2 group-focus-visible:ring-[#1d2a4a] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#f3f4f7]">
                    {!loaded[p.id] && <div className="absolute inset-0 animate-pulse bg-[#e6e8ee] motion-reduce:animate-none" />}
                    <img
                      src={p.thumbnail}
                      alt={`${v.name}, ${p.label}`}
                      width={600}
                      height={600}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      onLoad={() => setLoaded((s) => ({ ...s, [p.id]: true }))}
                      className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                  <div className="mt-2.5 flex items-baseline gap-2">
                    <span className="text-[11px] font-semibold tabular-nums tracking-widest" style={{ color: NAVY }}>{String(p.id).padStart(2, "0")}</span>
                    <span className="text-sm leading-tight text-[#4a5368]">{p.label}</span>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        </section>

        <section id="garment" aria-labelledby="h-garment" className="scroll-mt-6">
          <SectionHead num="02" title="The garment" />
          <h2 id="h-garment" className="sr-only">The garment</h2>
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <dl className="divide-y divide-[#1d2a4a]/10 border-y border-[#1d2a4a]/10" data-testid="list-specifications">
              {v.specifications.map((s) => (
                <div key={s.label} className="grid grid-cols-[7rem_1fr] gap-4 py-4 sm:grid-cols-[10rem_1fr]">
                  <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">{s.label}</dt>
                  <dd className="text-lg font-semibold text-[#1d2a4a]" data-testid={`text-spec-${s.label.toLowerCase()}`}>{s.value}</dd>
                </div>
              ))}
            </dl>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">Construction details</h3>
              <ul className="mt-4 space-y-3" data-testid="list-features">
                {v.features.map((f) => (
                  <li key={f} className="flex items-center gap-4 text-lg text-[#1b2234]">
                    <span className="h-px w-6 shrink-0" style={{ background: NAVY }} aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="inventory" aria-labelledby="h-inventory" className="scroll-mt-6">
          <SectionHead num="03" title="Inventory snapshot">Supplied for this presentation. Not live, not reserved.</SectionHead>
          <h2 id="h-inventory" className="sr-only">Inventory snapshot</h2>
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              {v.incomingInventory && v.incomingInventory.length > 0 ? (
                <div className="space-y-10">
                  <InvGrid caption="ASAP availability, supplier snapshot" heading="ASAP snapshot" sub="As supplied, not live stock" sizes={v.inventory.map((r) => r.size)}
                    rows={[{ label: "ASAP", quantities: v.inventory.map((r) => r.quantity) }]} testid="table-inventory" />
                  <div>
                    <InvGrid caption="Dated supplier projections, not guaranteed replenishment and not live stock" heading="Supplier projections" sub="Dated estimates. Not guaranteed, not live stock."
                      sizes={v.inventory.map((r) => r.size)} rows={v.incomingInventory} testid="table-incoming" muted />
                  </div>
                </div>
              ) : (
              <div className="overflow-x-auto" role="region" aria-label="Supplied inventory by size" tabIndex={0}>
                <table className="w-full min-w-[20rem] border-collapse text-left" data-testid="table-inventory">
                  <caption className="sr-only">Supplier inventory snapshot by size, units</caption>
                  <thead>
                    <tr className="border-b border-[#1d2a4a]/20 text-xs uppercase tracking-[0.2em] text-[#6b7386]">
                      <th scope="col" className="py-3 pr-4 font-semibold">Size</th>
                      <th scope="col" className="py-3 pr-4 text-right font-semibold">Units in snapshot</th>
                    </tr>
                  </thead>
                  <tbody>
                    {v.inventory.map((r) => (
                      <tr key={r.size} className="border-b border-[#1d2a4a]/10">
                        <th scope="row" className="py-3.5 pr-4 text-lg font-semibold text-[#1d2a4a]">{r.size}</th>
                        <td className="py-3.5 pr-4 text-right text-lg tabular-nums" data-testid={`text-inventory-${r.size}`}>{r.quantity}</td>
                      </tr>
                    ))}
                  </tbody>
                  {totalSupplied !== null && (
                    <tfoot>
                      <tr className="text-sm text-[#6b7386]">
                        <th scope="row" className="pt-3 pr-4 font-semibold">Snapshot total</th>
                        <td className="pt-3 pr-4 text-right tabular-nums">{totalSupplied}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
              )}
            </div>
            <div className="space-y-5 text-sm leading-relaxed text-[#4a5368]">
              <p data-testid="text-inventory-note">{v.inventoryNote}</p>
              {!exact && <p>Values shown as "200+" are capped by the supplier and are not exact counts.</p>}
              {missing.length > 0 && <p className="border-l-2 border-[#1d2a4a]/30 pl-4">{missing.length > 0 ? `Sizes not listed (${missing.join(", ")}) are simply absent from the snapshot.` : ""} That does not mean zero or out of stock.</p>}
              <SourceButton item={sourceItems[0]} i={0} label="View original snapshot" refs={sourceRefs} open={setSource} />
            </div>
          </div>
        </section>

        <section id="sizing" aria-labelledby="h-sizing" className="scroll-mt-6">
          <SectionHead num="04" title={chartTitle}>{v.measurementNote}</SectionHead>
          <h2 id="h-sizing" className="sr-only">{chartTitle}</h2>
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div className="overflow-x-auto" role="region" aria-label="Body measurements by size, inches" tabIndex={0}>
              <table className="w-full min-w-[28rem] border-collapse text-left" data-testid="table-size-chart">
                <caption className="sr-only">{chartTitle}, {v.sizeChart[0]?.size} to {v.sizeChart[v.sizeChart.length - 1]?.size}. {v.measurementNote}</caption>
                <thead>
                  <tr className="border-b border-[#1d2a4a]/20 text-xs uppercase tracking-[0.2em] text-[#6b7386]">
                    <th scope="col" className="py-3 pr-4 font-semibold">Size</th>
                    {hasNumeric && <th scope="col" className="py-3 pr-4 font-semibold">Numeric</th>}
                    <th scope="col" className="py-3 pr-4 font-semibold">Chest (in)</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">Waist (in)</th>
                    <th scope="col" className="py-3 font-semibold">Hip (in)</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {v.sizeChart.map((r) => (
                    <tr key={r.size} className="border-b border-[#1d2a4a]/10" data-testid={`row-size-${r.size}`}>
                      <th scope="row" className="py-3 pr-4 font-semibold text-[#1d2a4a]">{r.size}</th>
                      {hasNumeric && <td className="py-3 pr-4">{r.numeric}</td>}
                      <td className="py-3 pr-4">{r.chest}</td>
                      <td className="py-3 pr-4">{r.waist}</td>
                      <td className="py-3">{r.hip}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">How to measure</h3>
                <dl className="mt-4 space-y-4 text-sm leading-relaxed">
                  {v.measureInstructions.map((m) => (
                    <div key={m.label}>
                      <dt className="font-semibold text-[#1d2a4a]">{m.label}</dt>
                      <dd className="text-[#4a5368]">{m.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <SourceButton item={sourceItems[1]} i={1} label="View original chart" refs={sourceRefs} open={setSource} />
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; HOLOGIC &middot; Apparel reference</span>
        <Link href="/showroom/hologic" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-presentation">Return to presentation</Link>
      </footer>

      <ImageLightbox items={photoItems} index={photo} onIndexChange={setPhoto} getReturnFocus={(i) => photoRefs.current[i]} label="Photo" />
      <ImageLightbox items={sourceItems} index={source} onIndexChange={setSource} getReturnFocus={(i) => sourceRefs.current[i]} label="Source" showThumbnails={false} />

      <style>{`
        @keyframes vest-in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .vest-in { animation: vest-in .55s cubic-bezier(.2,.7,.2,1) both; }
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: reduce) { .vest-in { animation: none; } html { scroll-behavior: auto; } }
      `}</style>
    </div>
  );
}

function InvGrid({ caption, heading, sub, sizes, rows, testid, muted }: { caption: string; heading: string; sub: string; sizes: string[]; rows: { label: string; quantities: Quantity[] }[]; testid: string; muted?: boolean }) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#1d2a4a]">{heading}</h3>
        <span className="text-xs text-[#6b7386]">{sub}</span>
      </div>
      <div className="overflow-x-auto" role="region" aria-label={caption} tabIndex={0}>
        <table className={`w-full min-w-[30rem] border-collapse text-left tabular-nums ${muted ? "text-[#4a5368]" : ""}`} data-testid={testid}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-[#1d2a4a]/20 text-xs uppercase tracking-[0.16em] text-[#6b7386]">
              <th scope="col" className="py-3 pr-4 font-semibold">{muted ? "Date" : "Status"}</th>
              {sizes.map((sz) => <th key={sz} scope="col" className="py-3 pr-3 text-right font-semibold">{sz}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className={`border-b border-[#1d2a4a]/10 ${muted ? "border-dashed" : ""}`}>
                <th scope="row" className="whitespace-nowrap py-3.5 pr-4 text-sm font-semibold text-[#1d2a4a]">{r.label}</th>
                {sizes.map((sz, i) => (
                  <td key={sz} className={`py-3.5 pr-3 text-right ${muted ? "text-base" : "text-lg"}`} data-testid={`text-${testid}-${r.label}-${sz}`}>{r.quantities[i] ?? "\u2014"}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
