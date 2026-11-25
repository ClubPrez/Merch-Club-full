import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import BoardGallery, { type BoardPage } from "@/components/showroom/board-gallery";
import ShowroomNav from "@/components/showroom/showroom-nav";

const NAVY = "#1d2a4a";

interface Props {
  client: string;
  title: string;
  description: string;
  name: string;
  path: string;
  researchPath: string;
  pages: BoardPage[];
  notice?: { title: string; body: string };
  itemNoun?: string;
  itemNounPlural?: string;
}

export default function OptionPresentation({ client, title, description, name, path, researchPath, pages, notice, itemNoun = "board", itemNounPlural = "boards" }: Props) {
  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO title={`${client} — ${name}`} description={description} path={path} robots="noindex, nofollow, noimageindex" />
      <ShowroomNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-10 sm:px-10 sm:pt-16 sm:pb-14">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Prepared for {client} &middot; {title}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: NAVY }} data-testid="text-showroom-title">
          {name}
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1d2a4a]/15 pt-5">
          <p className="max-w-xl text-base text-[#4a5368]">{description}</p>
          <p className="text-sm tabular-nums text-[#6b7386]">{pages.length} {pages.length === 1 ? itemNoun : itemNounPlural} &middot; select any to enlarge</p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          {notice ? (
            <aside role="note" aria-labelledby="option-notice" data-testid="notice-availability"
              className="showroom-in border-l-2 bg-white/70 px-5 py-4 ring-1 ring-[#1d2a4a]/8" style={{ borderColor: NAVY }}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Availability</p>
              <h2 id="option-notice" className="mt-1 text-lg font-semibold text-[#1d2a4a]">{notice.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[#4a5368]">{notice.body}</p>
            </aside>
          ) : <div />}
          <div className="flex flex-col justify-center">
            <Link href={researchPath} data-testid="link-explorer-research"
              className="group inline-flex min-h-12 items-center justify-between gap-3 px-5 text-sm font-semibold text-[#f3f4f7] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2"
              style={{ background: NAVY }}>
              Photos, specs, sizing &amp; availability
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0" aria-hidden />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <BoardGallery
          pages={pages}
          itemNoun={itemNoun}
          renderBelow={() => (
            <div className="ml-7 mt-2">
              <Link href={researchPath} aria-label={`${name}: photos, specs and sizing`}
                className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]/75 hover:text-[#1d2a4a]">
                Photos, specs &amp; sizing <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          )}
        />
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        <span>Merch Club &middot; {client} &middot; {title}</span>
        <Link href="/showroom/hologic" className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-overview">All options</Link>
      </footer>
    </div>
  );
}
