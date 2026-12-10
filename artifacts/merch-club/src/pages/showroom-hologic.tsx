import { ArrowRight, Folder } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import ShowroomNav from "@/components/showroom/showroom-nav";
import { earlierSnapOption, navyFullZipArchiveOptions, updatedApparelOptions } from "@/data/hologic-options";
import { explorerPresentation } from "@/data/hologic-explorer-mens";
import { galleryFor, hologicProducts } from "@/data/hologic-products";

const cover = (id: string, fallback: string) => galleryFor(id)[0]?.thumbnail ?? fallback;
const quarterZipArchiveCount = hologicProducts.filter((p) => p.collection === "quarter-zip").length;

const NAVY = "#1d2a4a";

export default function ShowroomHologic() {
  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`${explorerPresentation.client} — White Apparel Options`}
        description="White apparel options prepared for HOLOGIC Champions Club 2027 by Merch Club, with previous collections archived for reference."
        path="/showroom/hologic"
        robots="noindex, nofollow, noimageindex"
      />
      <ShowroomNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-10 sm:px-10 sm:pt-16 sm:pb-14">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Prepared for {explorerPresentation.client} &middot; {explorerPresentation.title}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: NAVY }} data-testid="text-showroom-title">
          White Apparel Options
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1d2a4a]/15 pt-5">
          <p className="max-w-xl text-base text-[#4a5368]">
            New selections for Champions Club 2027. Each option opens to its complete supplier gallery, specifications, stock and official sizing. Earlier collections remain accessible below.
          </p>
          <p className="text-sm tabular-nums text-[#6b7386]">
            {updatedApparelOptions.length} {updatedApparelOptions.length === 1 ? "option" : "options"} &middot; expanding collection
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <ol className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {updatedApparelOptions.map((o, i) => (
            <li key={o.id} className="showroom-in flex flex-col" style={{ animationDelay: `${i * 70}ms` }} data-testid={`card-option-${o.id}`}>
              <Link href={o.presentationPath} data-testid={`link-option-${o.id}`} className="group block focus:outline-none">
                <div className="relative aspect-[4/5] overflow-hidden bg-white ring-1 ring-[#1d2a4a]/8 shadow-[0_1px_2px_rgba(29,42,74,0.06),0_12px_32px_-16px_rgba(29,42,74,0.25)] transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(29,42,74,0.08),0_24px_48px_-20px_rgba(29,42,74,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-[#1d2a4a] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#f3f4f7] motion-reduce:transition-none">
                  {cover(o.id, o.image) ? (
                    <img
                      src={cover(o.id, o.image)}
                      alt={o.name}
                      loading={i < 3 ? "eager" : "lazy"}
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  ) : (
                    <span className="flex h-full items-center justify-center px-6 text-center text-sm text-[#6b7386]">Imagery not yet supplied</span>
                  )}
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
                {o.priceLabel && (
                  <p className="text-sm font-semibold tabular-nums text-[#1d2a4a]" data-testid={`badge-price-${o.id}`}>{o.priceLabel}</p>
                )}
                <p className="text-sm font-semibold text-[#1d2a4a]">{o.availabilityLabel}</p>
                <p className="text-sm leading-relaxed text-[#4a5368]">{o.availabilityDetail}</p>
              </div>
            </li>
          ))}
        </ol>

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
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              href="/showroom/hologic/navy-full-zip-archive"
              data-testid="link-folder-navy-full-zip-archive"
              className="group flex min-h-16 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 py-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center gap-2.5"><Folder className="h-4 w-4 shrink-0" aria-hidden /> Navy Full-Zip Archive</span>
              <span className="text-xs font-normal text-[#6b7386]">{navyFullZipArchiveOptions.length} full-zip jackets</span>
            </Link>
            <Link
              href="/showroom/hologic/quarter-zip"
              data-testid="link-folder-quarter-zip"
              className="group flex min-h-16 items-center justify-between gap-3 border border-[#1d2a4a]/25 bg-[#fbfbfc] px-5 py-4 text-sm font-semibold text-[#1d2a4a] transition-colors hover:border-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
            >
              <span className="inline-flex items-center gap-2.5"><Folder className="h-4 w-4 shrink-0" aria-hidden /> Quarter Zip archive</span>
              <span className="text-xs font-normal text-[#6b7386]">{quarterZipArchiveCount} earlier garments</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; {explorerPresentation.client} &middot; {explorerPresentation.title}</span>
        <div className="flex flex-wrap items-center gap-6">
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
