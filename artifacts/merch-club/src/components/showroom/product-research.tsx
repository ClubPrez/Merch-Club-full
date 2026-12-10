import { useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ChevronDown, Expand, ExternalLink } from "lucide-react";
import SEO from "@/components/seo";
import ShowroomNav from "@/components/showroom/showroom-nav";
import ImageLightbox, { type LightboxItem } from "@/components/showroom/image-lightbox";
import type { ladiesVest } from "@/data/hologic-ladies-vest";

export type Quantity = number | string;
export type SizeChartRow = {
  size: string;
  numeric?: string;
  neck?: string;
  chest: string;
  waist: string;
  hip?: string;
  sleeve?: string;
};
export type ProductResearchData = Omit<typeof ladiesVest, "inventory" | "inventoryImage" | "backPath" | "backLabel" | "sizeChartImage" | "sizeChart"> & {
  sizeChart: SizeChartRow[];
  inventory: { size: string; quantity: Quantity }[];
  /** Optional expandable warehouse-level breakdown aligned with inventory sizes. */
  warehouseBreakdown?: { location: string; quantities: number[]; total: number }[];
  /** Optional client-facing pricing block (only shown when explicitly provided). */
  pricing?: { unitPrice: string; summary: string; includes: string[] };
  /** Optional legacy source screenshot; new inventories can be transcribed only. */
  inventoryImage?: string;
  backPath?: string;
  backLabel?: string;
  availabilityNotice?: { title: string; body: string };
  sourceUrl?: string;
  sourceLabel?: string;
  decoration?: { title: string; description: string; image: string };
  /** dated supplier projections, quantities aligned with inventory sizes */
  incomingInventory?: { label: string; quantities: Quantity[] }[];
  /** separate per-color stock tables, rendered instead of the single table */
  sizeChartImage?: string;
  /** size guide not yet verified; renders an honest note instead of the table */
  sizingPending?: boolean;
  inventoryGroups?: { label: string; note?: string; inventory: { size: string; quantity: Quantity }[] }[];
  /** no stock supplied yet; renders "Availability not supplied" */
  inventoryPending?: boolean;
  photoCaption?: string;
  intro?: string;
  description?: string;
  mockupsPending?: boolean;
};

const NAVY = "#1d2a4a";

interface Props { data: ProductResearchData; chartTitle: string; /** render only the inline specs, inventory and sizing sections (no page chrome, no photos, no source screenshots) */ embedded?: boolean; theme?: "hologic" | "baker" }

export default function ProductResearch({ data: v, chartTitle, embedded, theme = "hologic" }: Props) {
const photoItems: LightboxItem[] = v.photos.map((p) => ({
  id: p.id, title: p.label, caption: v.photoCaption ?? "Reference garment, undecorated", image: p.image, thumbnail: p.thumbnail, width: p.width, height: p.height,
}));
const sourceItems: LightboxItem[] = [
  ...(v.inventoryImage && !embedded ? [{ id: "inventory", title: "Supplied inventory snapshot", caption: "Original screenshot, not live stock", image: v.inventoryImage }] : []),
  ...(v.sizeChartImage && !v.sizingPending ? [{ id: "size-chart", title: chartTitle, caption: `Original chart. ${v.measurementNote}`, image: v.sizeChartImage }] : []),
];
const hasInv = v.inventory.length > 0;
const exact = hasInv && v.inventory.every((r) => typeof r.quantity === "number");
const nums = v.inventory.map((r) => (typeof r.quantity === "number" ? r.quantity : 0));
const totalSupplied = exact ? nums.reduce((n, q) => n + q, 0) : null;
const listed = new Set(v.inventory.map((r) => r.size));
const missing = !hasInv ? [] : v.sizeChart.map((r) => r.size).filter((sz) => !listed.has(sz));
const hasNumeric = v.sizeChart.some((r) => r.numeric);


return <ProductResearchView v={v} chartTitle={chartTitle} photoItems={photoItems} sourceItems={sourceItems} totalSupplied={totalSupplied} missing={missing} hasNumeric={hasNumeric} exact={exact} embedded={!!embedded} theme={theme} />;
}

function EmbeddedHead({ num, title, children }: { num: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 grid gap-3 border-t-2 border-[#1d2a4a] pt-5 sm:grid-cols-[auto_1fr_auto] sm:items-baseline sm:gap-6">
      <span className="inline-flex h-7 w-7 items-center justify-center bg-[#1d2a4a] text-xs font-semibold text-[#f3f4f7]" aria-hidden>{num}</span>
      <h2 className="text-2xl font-semibold tracking-tight text-[#1d2a4a] sm:text-4xl">{title}</h2>
      {children && <p className="text-sm text-[#6b7386] sm:max-w-sm sm:text-right">{children}</p>}
    </div>
  );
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

interface ViewProps { v: ProductResearchData; chartTitle: string; photoItems: LightboxItem[]; sourceItems: LightboxItem[]; totalSupplied: number | null; missing: string[]; hasNumeric: boolean; exact: boolean; embedded: boolean; theme?: "hologic" | "baker" }

function ProductResearchView({ v, chartTitle, photoItems, sourceItems, totalSupplied, missing, hasNumeric, exact, embedded, theme = "hologic" }: ViewProps) {
  const [photo, setPhoto] = useState<number | null>(null);
  const [source, setSource] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const photoRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sourceRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const pending = v.inventoryPending || ((!v.inventoryGroups || v.inventoryGroups.length === 0) && v.inventory.length === 0);
  const groups = v.inventoryGroups && v.inventoryGroups.length > 0 ? v.inventoryGroups : null;
  const [deco, setDeco] = useState<number | null>(null);
  const decoRef = useRef<HTMLButtonElement | null>(null);
  const decoItems: LightboxItem[] = v.decoration ? [{ id: "decoration", title: v.decoration.title, caption: "Proposed custom branding, not shown on base photos", image: v.decoration.image }] : [];
  const invIdx = sourceItems.findIndex((s) => s.id === "inventory");
  const chartIdx = sourceItems.findIndex((s) => s.id === "size-chart");
  const backPath = v.backPath ?? "/showroom/hologic";
  const backLabel = v.backLabel ?? "Back to presentation";
  const notice = v.availabilityNotice;
  const sizingUnverified = !!v.sizingPending || v.sizeChart.length === 0;

  const SH = embedded ? EmbeddedHead : SectionHead;
  const sections = (
    <>
        <section id="garment" aria-labelledby="h-garment" className="scroll-mt-6">
          <SH num={embedded ? "A" : "02"} title="The garment" />
          {v.description && <p className="mb-8 max-w-3xl text-base leading-relaxed text-[#4a5368]" data-testid="text-product-description">{v.description}</p>}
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
          <SH num={embedded ? "B" : "03"} title="Inventory snapshot">Supplied for this presentation. Not live, not reserved.</SH>
          {notice && <p className="mb-6 max-w-2xl border-l-2 border-[#1d2a4a]/40 pl-4 text-sm leading-relaxed text-[#4a5368]" data-testid="text-inventory-availability"><span className="font-semibold text-[#1d2a4a]">{notice.title}.</span> {notice.body}</p>}
          <h2 id="h-inventory" className="sr-only">Inventory snapshot</h2>
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div>
              {pending ? (
                <div className="border border-dashed border-[#1d2a4a]/30 bg-white/60 px-5 py-6" data-testid="text-inventory-pending">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Status</p>
                  <p className="mt-1 text-lg font-semibold text-[#1d2a4a]">Availability not supplied</p>
                  <p className="mt-1 text-sm text-[#4a5368]">No supplier stock has been provided for this option yet. Nothing here should be read as zero stock.</p>
                </div>
              ) : groups ? (
                <div className="space-y-10">
                  {groups.map((g, gi) => (
                    <InvGrid key={g.label} caption={`${g.label} supplier snapshot by size, not live stock`} heading={g.label} sub={g.note ?? "As supplied, not live stock"}
                      sizes={g.inventory.map((r) => r.size)} rows={[{ label: "Units", quantities: g.inventory.map((r) => r.quantity) }]} testid={`table-inventory-group-${gi}`} />
                  ))}
                </div>
              ) : v.incomingInventory && v.incomingInventory.length > 0 ? (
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
                        <td className="pt-3 pr-4 text-right tabular-nums">{totalSupplied.toLocaleString()}</td>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
              )}
              {v.warehouseBreakdown && v.warehouseBreakdown.length > 0 && (
                <details className="group mt-6 border border-[#1d2a4a]/20 bg-[#fbfbfc]" data-testid="details-warehouse-breakdown">
                  <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] [&::-webkit-details-marker]:hidden">
                    <span>Warehouse breakdown ({v.warehouseBreakdown.length} locations)</span>
                    <ChevronDown className="h-4 w-4 shrink-0 text-[#4a5368] transition-transform duration-200 group-open:rotate-180" aria-hidden />
                  </summary>
                  <div className="border-t border-[#1d2a4a]/12 px-4 py-4">
                    <div className="overflow-x-auto" role="region" aria-label="Warehouse-level inventory breakdown by size" tabIndex={0}>
                      <table className="w-full min-w-[28rem] border-collapse text-left tabular-nums" data-testid="table-warehouse-breakdown">
                        <caption className="sr-only">Warehouse-level on-hand inventory by size</caption>
                        <thead>
                          <tr className="border-b border-[#1d2a4a]/20 text-xs uppercase tracking-[0.16em] text-[#6b7386]">
                            <th scope="col" className="py-2.5 pr-4 font-semibold">Warehouse</th>
                            {v.inventory.map((r) => (
                              <th key={r.size} scope="col" className="py-2.5 pr-3 text-right font-semibold">{r.size}</th>
                            ))}
                            <th scope="col" className="py-2.5 text-right font-semibold">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {v.warehouseBreakdown.map((w) => (
                            <tr key={w.location} className="border-b border-[#1d2a4a]/10 text-sm">
                              <th scope="row" className="whitespace-nowrap py-2.5 pr-4 font-semibold text-[#1d2a4a]">{w.location}</th>
                              {w.quantities.map((qty, i) => (
                                <td key={v.inventory[i]?.size ?? i} className="py-2.5 pr-3 text-right text-[#4a5368]">{qty.toLocaleString()}</td>
                              ))}
                              <td className="py-2.5 text-right font-semibold text-[#1d2a4a]">{w.total.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                        {totalSupplied !== null && (
                          <tfoot>
                            <tr className="text-sm font-semibold text-[#1d2a4a]">
                              <th scope="row" className="pt-3 pr-4">Combined</th>
                              {v.inventory.map((r) => (
                                <td key={r.size} className="pt-3 pr-3 text-right">{typeof r.quantity === "number" ? r.quantity.toLocaleString() : r.quantity}</td>
                              ))}
                              <td className="pt-3 text-right">{totalSupplied.toLocaleString()}</td>
                            </tr>
                          </tfoot>
                        )}
                      </table>
                    </div>
                  </div>
                </details>
              )}
            </div>
            <div className="space-y-5 text-sm leading-relaxed text-[#4a5368]">
              <p data-testid="text-inventory-note">{v.inventoryNote}</p>
              {!pending && !groups && !exact && <p>Values shown as "200+" are capped by the supplier and are not exact counts.</p>}
              {missing.length > 0 && <p className="border-l-2 border-[#1d2a4a]/30 pl-4">{missing.length > 0 ? `Sizes not listed (${missing.join(", ")}) are simply absent from the snapshot.` : ""} That does not mean zero or out of stock.</p>}
              {invIdx >= 0 && <SourceButton item={sourceItems[invIdx]} i={invIdx} label="View original snapshot" refs={sourceRefs} open={setSource} />}
            </div>
          </div>
        </section>

        <section id="sizing" aria-labelledby="h-sizing" className="scroll-mt-6">
          <SH num={embedded ? "C" : "04"} title={chartTitle}>{sizingUnverified ? "Not yet verified" : v.measurementNote}</SH>
          <h2 id="h-sizing" className="sr-only">{chartTitle}</h2>
          {sizingUnverified ? (
            <div className="max-w-2xl border border-dashed border-[#1d2a4a]/30 bg-white/60 px-5 py-6" data-testid="text-sizing-pending">
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Status</p>
              <p className="mt-1 text-lg font-semibold text-[#1d2a4a]">Size guide not yet verified</p>
              <p className="mt-1 text-sm text-[#4a5368]">Measurements for this garment are still being confirmed with the maker. No size chart from another brand is substituted here.</p>
            </div>
          ) : (
          <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
            <div className="overflow-x-auto" role="region" aria-label="Body measurements by size, inches" tabIndex={0}>
              <table className="w-full min-w-[28rem] border-collapse text-left" data-testid="table-size-chart">
                <caption className="sr-only">{chartTitle}, {v.sizeChart[0]?.size} to {v.sizeChart[v.sizeChart.length - 1]?.size}. {v.measurementNote}</caption>
                <thead>
                  <tr className="border-b border-[#1d2a4a]/20 text-xs uppercase tracking-[0.2em] text-[#6b7386]">
                    <th scope="col" className="py-3 pr-4 font-semibold">Size</th>
                    {hasNumeric && <th scope="col" className="py-3 pr-4 font-semibold">Numeric</th>}
                    {v.sizeChart.some((r) => r.neck) && <th scope="col" className="py-3 pr-4 font-semibold">Neck (in)</th>}
                    <th scope="col" className="py-3 pr-4 font-semibold">Chest (in)</th>
                    <th scope="col" className="py-3 pr-4 font-semibold">Waist (in)</th>
                    {v.sizeChart.some((r) => r.hip) && <th scope="col" className="py-3 pr-4 font-semibold">Hip (in)</th>}
                    {v.sizeChart.some((r) => r.sleeve) && <th scope="col" className="py-3 font-semibold">Sleeve (in)</th>}
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {v.sizeChart.map((r) => (
                    <tr key={r.size} className="border-b border-[#1d2a4a]/10" data-testid={`row-size-${r.size}`}>
                      <th scope="row" className="py-3 pr-4 font-semibold text-[#1d2a4a]">{r.size}</th>
                      {hasNumeric && <td className="py-3 pr-4">{r.numeric}</td>}
                      {v.sizeChart.some((x) => x.neck) && <td className="py-3 pr-4">{r.neck}</td>}
                      <td className="py-3 pr-4">{r.chest}</td>
                      <td className="py-3 pr-4">{r.waist}</td>
                      {v.sizeChart.some((x) => x.hip) && <td className="py-3 pr-4">{r.hip}</td>}
                      {v.sizeChart.some((x) => x.sleeve) && <td className="py-3">{r.sleeve}</td>}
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
              {chartIdx >= 0 && <SourceButton item={sourceItems[chartIdx]} i={chartIdx} label="View original chart" refs={sourceRefs} open={setSource} />}
            </div>
          </div>
          )}
        </section>
    </>
  );
  if (embedded) return (
    <div data-showroom-theme={theme} className="mx-auto max-w-[1400px] space-y-20 px-5 py-16 sm:space-y-24 sm:px-10 sm:py-20">
      {theme === "baker" && (
        <style>{`
          [data-showroom-theme="baker"] .text-\\[\\#1d2a4a\\] { color: #111111 !important; }
          [data-showroom-theme="baker"] .bg-\\[\\#1d2a4a\\] { background-color: #111111 !important; color: #ffffff !important; }
          [data-showroom-theme="baker"] .border-\\[\\#1d2a4a\\] { border-color: #111111 !important; }
          [data-showroom-theme="baker"] [class*="border-[#1d2a4a]/"] { border-color: rgba(138, 141, 143, 0.45) !important; }
          [data-showroom-theme="baker"] [class*="divide-[#1d2a4a]/"] > :not(:first-child) { border-color: rgba(138, 141, 143, 0.3) !important; }
          [data-showroom-theme="baker"] .text-\\[\\#6b7386\\] { color: #5C6062 !important; }
          [data-showroom-theme="baker"] .text-\\[\\#4a5368\\] { color: #4B4E50 !important; }
        `}</style>
      )}
      {v.decoration && (
        <section id="decoration" aria-labelledby="h-decoration" className="scroll-mt-6">
          <SH num="01" title="Proposed decoration">Described here; artwork files are not part of the photo gallery.</SH>
          <h2 id="h-decoration" className="sr-only">Proposed decoration</h2>
          <div className="max-w-3xl space-y-3">
            <h3 className="text-2xl font-semibold text-[#1d2a4a]" data-testid="text-decoration-title">{v.decoration.title}</h3>
            <p className="text-base leading-relaxed text-[#4a5368]" data-testid="text-decoration-description">{v.decoration.description}</p>
          </div>
        </section>
      )}
      {sections}
      <ImageLightbox items={sourceItems} index={source} onIndexChange={setSource} getReturnFocus={(i) => sourceRefs.current[i]} label="Source" showThumbnails={false} />
    </div>
  );
  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`HOLOGIC — ${v.name} reference`}
        description={`Garment reference for the ${v.name}: specifications, reference photography, supplied inventory snapshot and size chart.`}
        path={v.path}
        robots="noindex, nofollow, noimageindex"
      />
      <ShowroomNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-14">
        <Link href={backPath} data-testid="link-back-presentation"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a]">
          <ArrowLeft className="h-4 w-4" aria-hidden /> {backLabel}
        </Link>
        <div className="mt-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Apparel reference &middot; HOLOGIC
        </div>
        <h1 className="mt-5 text-[2.4rem] font-semibold leading-[0.95] tracking-tight sm:text-6xl" style={{ color: NAVY }} data-testid="text-product-name">
          {v.name}
        </h1>
        <p className="mt-6 max-w-2xl border-t border-[#1d2a4a]/15 pt-5 text-base text-[#4a5368]">
          {v.intro ?? "The presentation boards show proposed HOLOGIC branding. The photographs here show the base garment, undecorated, so you can study fit, construction and styling as it actually arrives."}
        </p>
        {v.mockupsPending && (
          <p role="note" data-testid="notice-mockups-pending" className="mt-4 max-w-2xl border-l-2 border-[#1d2a4a]/40 pl-4 text-sm leading-relaxed text-[#4a5368]">
            <span className="font-semibold text-[#1d2a4a]">Branded HOLOGIC mockups pending.</span> Images shown are base supplier reference, not the proposed decoration.
          </p>
        )}
        {notice && (
          <aside role="note" aria-labelledby="h-notice" data-testid="notice-availability"
            className="vest-in mt-6 max-w-2xl border-l-2 bg-white/70 px-5 py-4 ring-1 ring-[#1d2a4a]/8" style={{ borderColor: NAVY }}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Availability</p>
            <h2 id="h-notice" className="mt-1 text-lg font-semibold text-[#1d2a4a]">{notice.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-[#4a5368]">{notice.body}</p>
          </aside>
        )}
        {v.sourceUrl && (
          <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer" data-testid="link-product-source"
            className="mt-4 inline-flex min-h-9 items-center gap-1.5 text-sm text-[#4a5368] underline decoration-[#1d2a4a]/30 underline-offset-4 hover:text-[#1d2a4a]">
            {v.sourceLabel ?? "Official product page"} <ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">(opens in new tab)</span>
          </a>
        )}
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">
          {[["#photos", "Photographs"], ...(v.decoration ? [["#decoration", "Decoration"]] : []), ["#garment", "Garment"], ["#inventory", "Inventory snapshot"], ["#sizing", "Size chart"]].map(([h, l]) => (
            <a key={h} href={h} className="hover:text-[#1d2a4a] focus:outline-none focus-visible:text-[#1d2a4a] focus-visible:underline" data-testid={`link-jump-${h.slice(1)}`}>{l}</a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-20 px-5 pb-20 sm:space-y-28 sm:px-10">
        <section id="photos" aria-labelledby="h-photos" className="scroll-mt-6">
          <SectionHead num="01" title="Reference photographs">{v.photos.length > 0 ? <>{v.photos.length} views &middot; select any to enlarge</> : "Not yet supplied"}</SectionHead>
          <h2 id="h-photos" className="sr-only">Reference photographs</h2>
          {v.photos.length === 0 && (
            <p className="max-w-2xl border-l-2 border-[#1d2a4a]/30 pl-4 text-sm leading-relaxed text-[#4a5368]" data-testid="text-photos-pending">Reference photographs have not been supplied for this option yet.</p>
          )}
          {v.photos.length > 0 && <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {v.photos.map((p, i) => (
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
          </ol>}
        </section>

        {v.decoration && (
          <section id="decoration" aria-labelledby="h-decoration" className="scroll-mt-6">
            <SectionHead num="01b" title="Proposed decoration">Shown separately from the undecorated base photographs.</SectionHead>
            <h2 id="h-decoration" className="sr-only">Proposed decoration</h2>
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
              <button ref={decoRef} type="button" onClick={() => setDeco(0)} data-testid="button-view-decoration"
                aria-label={`Enlarge ${v.decoration.title}`}
                className="group flex h-[26rem] items-center justify-center bg-white p-6 ring-1 ring-[#1d2a4a]/8 shadow-[0_1px_2px_rgba(29,42,74,0.05),0_10px_28px_-18px_rgba(29,42,74,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-4 focus-visible:ring-offset-[#f3f4f7] sm:h-[32rem]">
                <img src={v.decoration.image} alt={v.decoration.title} decoding="async"
                  className="h-full w-auto max-w-full object-contain transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
              </button>
              <div className="space-y-5">
                <h3 className="text-2xl font-semibold text-[#1d2a4a]" data-testid="text-decoration-title">{v.decoration.title}</h3>
                <p className="text-base leading-relaxed text-[#4a5368]">{v.decoration.description}</p>
                <button type="button" onClick={() => setDeco(0)} data-testid="button-enlarge-decoration"
                  className="inline-flex min-h-11 items-center gap-2 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2">
                  <Expand className="h-4 w-4" aria-hidden /> View decoration full size
                </button>
              </div>
            </div>
          </section>
        )}

        {sections}
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; HOLOGIC &middot; Apparel reference</span>
        <Link href={backPath} className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-presentation">{v.backPath ? backLabel.replace(/^Back to/, "Return to") : "Return to presentation"}</Link>
      </footer>

      <ImageLightbox items={photoItems} index={photo} onIndexChange={setPhoto} getReturnFocus={(i) => photoRefs.current[i]} label="Photo" />
      <ImageLightbox items={sourceItems} index={source} onIndexChange={setSource} getReturnFocus={(i) => sourceRefs.current[i]} label="Source" showThumbnails={false} />
      {v.decoration && <ImageLightbox items={decoItems} index={deco} onIndexChange={setDeco} getReturnFocus={() => decoRef.current} label="Decoration" showThumbnails={false} />}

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
