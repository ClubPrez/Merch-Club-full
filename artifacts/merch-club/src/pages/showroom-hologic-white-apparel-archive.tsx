import { ArrowLeft, ArrowRight, Folder } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import ShowroomNav from "@/components/showroom/showroom-nav";
import { whiteApparelArchiveOptions } from "@/data/hologic-options";
import { explorerPresentation } from "@/data/hologic-explorer-mens";
import { galleryFor } from "@/data/hologic-products";

const cover = (id: string, fallback: string) => galleryFor(id)[0]?.thumbnail ?? fallback;
const NAVY = "#1d2a4a";

export default function ShowroomHologicWhiteApparelArchive() {
  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`${explorerPresentation.client} — White Apparel Archive`}
        description="Archived white and shell apparel options prepared for HOLOGIC by Merch Club, preserved for reference."
        path="/showroom/hologic/white-apparel-archive"
        robots="noindex, nofollow, noimageindex"
      />
      <ShowroomNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-14">
        <Link href="/showroom/hologic" data-testid="link-back-showroom"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a]">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Final Selection
        </Link>
        <div className="mt-8 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          {explorerPresentation.client} &middot; {explorerPresentation.title} &middot; Archive
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: NAVY }} data-testid="text-showroom-title">
          White Apparel Archive
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1d2a4a]/15 pt-5">
          <p className="max-w-xl text-base text-[#4a5368]">Earlier white and shell jacket options preserved for reference after HOLOGIC selected the Cutter &amp; Buck Rainier puffers. Every original product page, gallery, specification, inventory snapshot and sizing chart remains intact.</p>
          <p className="text-sm tabular-nums text-[#6b7386]">{whiteApparelArchiveOptions.length} garments</p>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <ol className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {whiteApparelArchiveOptions.map((o, i) => (
            <li key={o.id} className="showroom-in flex flex-col" style={{ animationDelay: `${i * 70}ms` }} data-testid={`card-option-${o.id}`}>
              <Link href={o.presentationPath} data-testid={`link-option-${o.id}`} className="group block focus:outline-none">
                <div className="relative aspect-[4/5] overflow-hidden bg-white ring-1 ring-[#1d2a4a]/8 shadow-[0_1px_2px_rgba(29,42,74,0.06),0_12px_32px_-16px_rgba(29,42,74,0.25)] transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(29,42,74,0.08),0_24px_48px_-20px_rgba(29,42,74,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-[#1d2a4a] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#f3f4f7] motion-reduce:transition-none">
                  {cover(o.id, o.image) ? <img src={cover(o.id, o.image)} alt={o.name} loading={i < 3 ? "eager" : "lazy"} decoding="async"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                    : <span className="flex h-full items-center justify-center px-6 text-center text-sm text-[#6b7386]">Imagery not yet supplied</span>}
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tabular-nums tracking-widest" style={{ color: NAVY }}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">
                    <span className="block text-lg font-semibold leading-tight text-[#1d2a4a]">{o.name}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]/75 group-hover:text-[#1d2a4a]">
                      Gallery, specs &amp; sizing <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                    </span>
                  </span>
                </div>
              </Link>
              <div className="ml-7 mt-3 border-l-2 border-[#1d2a4a]/40 pl-3" data-testid={`text-availability-${o.id}`}>
                {o.priceLabel && <p className="text-sm font-semibold tabular-nums text-[#1d2a4a]">{o.priceLabel}</p>}
                <p className="text-sm font-semibold text-[#1d2a4a]">{o.availabilityLabel}</p>
                <p className="text-sm leading-relaxed text-[#4a5368]">{o.availabilityDetail}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-4 sm:grid-cols-2">
          <Link href="/showroom/hologic" data-testid="link-folder-final"
            className="group flex min-h-14 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2">
            <span className="inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4" aria-hidden /> Final Selection</span>
            <span className="text-xs font-normal text-[#6b7386]">Rainier Men&rsquo;s &amp; Women&rsquo;s</span>
          </Link>
          <Link href="/showroom/hologic/navy-full-zip-archive" data-testid="link-folder-navy-archive"
            className="group flex min-h-14 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2">
            <span className="inline-flex items-center gap-2"><Folder className="h-4 w-4" aria-hidden /> Navy Full-Zip Archive</span>
            <span className="text-xs font-normal text-[#6b7386]">Earlier navy full-zips</span>
          </Link>
        </div>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; {explorerPresentation.client} &middot; White Apparel Archive</span>
        <Link href="/showroom/hologic" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-showroom">Return to Final Selection</Link>
      </footer>
      <style>{`
        @keyframes showroom-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .showroom-in { animation: showroom-in .6s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .showroom-in { animation: none; } }
      `}</style>
    </div>
  );
}
