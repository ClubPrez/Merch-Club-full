import { ArrowRight } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import BakerGroupNav from "@/components/showroom/baker-group-nav";
import { bakerGroupPresentation, bakerGroupProducts } from "@/data/baker-group-products";

const BLACK = "#111111";
const SILVER_877C = "#8A8D8F";

export default function ShowroomBakerGroup() {
  return (
    <div className="min-h-[100dvh] bg-[#F2F3F4] text-[#1C1D1E]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`${bakerGroupPresentation.client} — ${bakerGroupPresentation.title}`}
        description="Co-branded Baker Group × Belimo Levelwear midlayer options prepared by Merch Club, with mockups, pricing, specifications, and official sizing."
        path="/showroom/baker-group"
        robots="noindex, nofollow, noimageindex"
      />
      <BakerGroupNav />

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-10 sm:px-10 sm:pt-16 sm:pb-14">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: "#5C6062" }}>
          <span className="h-[2px] w-8" style={{ background: SILVER_877C }} />
          Prepared for {bakerGroupPresentation.client} &middot; {bakerGroupPresentation.program}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: BLACK }} data-testid="text-showroom-title">
          {bakerGroupPresentation.title}
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#8A8D8F]/45 pt-5">
          <p className="max-w-xl text-base text-[#4B4E50]">
            Co-branded Levelwear quarter-zip midlayers featuring Baker Group on the left chest, Belimo on the left sleeve, and the tonal Baker Group mark on the upper back yoke. Select any garment for full mockup views, specs, and official sizing.
          </p>
          <p className="text-sm font-medium tabular-nums text-[#5C6062]">
            {bakerGroupProducts.length} options &middot; $71.42 / unit
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <ol className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {bakerGroupProducts.map((p, i) => (
            <li key={p.id} className="showroom-in flex flex-col" style={{ animationDelay: `${i * 70}ms` }} data-testid={`card-option-${p.id}`}>
              <Link href={p.path} data-testid={`link-option-${p.id}`} className="group block focus:outline-none">
                <div className="relative aspect-[4/5] overflow-hidden bg-white ring-1 ring-[#8A8D8F]/35 shadow-[0_1px_2px_rgba(17,17,17,0.06),0_12px_32px_-16px_rgba(17,17,17,0.22)] transition-shadow duration-300 group-hover:ring-[#111111]/40 group-hover:shadow-[0_2px_4px_rgba(17,17,17,0.08),0_24px_48px_-20px_rgba(17,17,17,0.32)] group-focus-visible:ring-2 group-focus-visible:ring-[#111111] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#F2F3F4] motion-reduce:transition-none">
                  <img
                    src={p.gallery[0].thumbnail}
                    alt={p.name}
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.015] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tabular-nums tracking-widest" style={{ color: SILVER_877C }}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="flex-1">
                    <span className="block text-lg font-semibold leading-tight text-[#111111]">{p.name}</span>
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#5C6062] group-hover:text-[#111111]">
                      Mockups, specs &amp; sizing <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                    </span>
                  </span>
                </div>
              </Link>
              <div className="ml-7 mt-3 border-l-2 border-[#8A8D8F] pl-3" data-testid={`text-details-${p.id}`}>
                <p className="text-sm font-semibold tabular-nums text-[#111111]" data-testid={`badge-price-${p.id}`}>{p.priceLabel}</p>
                <p className="text-sm font-semibold text-[#2E3032]">Levelwear {p.style} &middot; {p.fit}</p>
                <p className="text-sm leading-relaxed text-[#4B4E50]">{p.summary}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#8A8D8F]/35 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#5C6062] sm:px-10">
        <span>Merch Club &middot; {bakerGroupPresentation.program}</span>
        <span>Unlisted client presentation</span>
      </footer>
      <style>{`
        @keyframes showroom-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .showroom-in { animation: showroom-in .6s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .showroom-in { animation: none; } }
      `}</style>
    </div>
  );
}
