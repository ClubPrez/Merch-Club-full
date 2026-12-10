import { Link, useLocation } from "wouter";
import { ArrowLeft, ExternalLink } from "lucide-react";
import SEO from "@/components/seo";
import BakerGroupNav from "@/components/showroom/baker-group-nav";
import ProductGallery, { isReferenceGroup } from "@/components/showroom/product-gallery";
import ProductResearch from "@/components/showroom/product-research";
import { bakerGroupPresentation, bakerGroupProducts, resolveBakerGroupSlug } from "@/data/baker-group-products";
import NotFound from "./not-found";

export default function ShowroomBakerGroupProduct() {
  const [location] = useLocation();
  const slug = location.replace(/\/+$/, "").split("/").pop() ?? "";
  const p = resolveBakerGroupSlug(slug);
  if (!p) return <NotFound />;

  const v = p.data;
  const items = p.gallery;
  const branded = items.filter((m) => !isReferenceGroup(m.group)).length;
  const pos = bakerGroupProducts.findIndex((x) => x.id === p.id);
  const next = bakerGroupProducts[(pos + 1) % bakerGroupProducts.length];
  const desc = `${v.name}: ${items.length} Baker Group × Belimo mockup views, unit pricing, specifications, and official sizing.`;

  return (
    <div className="min-h-[100dvh] bg-[#F2F3F4] text-[#1C1D1E]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO title={`Baker Group — ${v.name}`} description={desc} path={p.path} robots="noindex, nofollow, noimageindex" />
      <BakerGroupNav />
      <header className="mx-auto max-w-[1400px] px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-12">
        <Link
          href="/showroom/baker-group"
          data-testid="link-back"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none" aria-hidden /> {bakerGroupPresentation.title}
        </Link>
        <div className="mt-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5C6062]">
          <span className="h-[2px] w-8 bg-[#8A8D8F]" /> Prepared for {bakerGroupPresentation.client} &middot; {bakerGroupPresentation.program} &middot; {p.style}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-[#111111] sm:text-7xl" data-testid="text-showroom-title">{v.name}</h1>
        <div className="mt-6 grid gap-6 border-t border-[#8A8D8F]/45 pt-5 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          <div>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#4B4E50]" data-testid="list-gallery-counts">
              <div className="flex items-baseline gap-2"><dt className="font-semibold text-[#111111]">Branded mockups</dt><dd className="tabular-nums">{branded} views</dd></div>
              <div className="flex items-baseline gap-2"><dt className="font-semibold text-[#111111]">Style</dt><dd>{p.style}</dd></div>
            </dl>
            <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#5C6062]">
              {[["#gallery", "Gallery"], ["#decoration", "Decoration"], ["#garment", "Specifications"], ["#inventory", "Inventory"], ["#sizing", "Sizing"]].map(([h, l]) => (
                <a key={h} href={h} className="min-h-9 inline-flex items-center hover:text-[#111111] focus:outline-none focus-visible:text-[#111111] focus-visible:underline" data-testid={`link-jump-${h.slice(1)}`}>{l}</a>
              ))}
            </nav>
          </div>
          <div className="flex flex-col justify-center gap-3">
            {v.pricing && (
              <aside aria-label="Pricing" data-testid="notice-pricing" className="border-l-2 border-[#111111] bg-white px-5 py-4 ring-1 ring-[#8A8D8F]/35">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#5C6062]">{v.pricing.summary}</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#111111]" data-testid="text-unit-price">{v.pricing.unitPrice} per unit</p>
                <p className="mt-1 text-sm leading-relaxed text-[#4B4E50]">{v.pricing.includes.join(" · ")}</p>
              </aside>
            )}
            {v.sourceUrl && (
              <a
                href={v.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-product-source"
                className="inline-flex min-h-9 items-center gap-1.5 self-start text-sm text-[#4B4E50] underline decoration-[#8A8D8F] underline-offset-4 hover:text-[#111111]"
              >
                {v.sourceLabel ?? "Official product page"} <ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">(opens in new tab)</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main>
        <ProductGallery key={p.id} items={items} productName={v.name} theme="baker" />
        <ProductResearch data={v} chartTitle={p.chartTitle} embedded theme="baker" />
      </main>

      <footer className="mx-auto max-w-[1400px] border-t border-[#8A8D8F]/35 px-5 py-8 sm:px-10">
        {next && next.id !== p.id && (
          <Link href={next.path} data-testid="link-next-product" className="group mb-8 flex items-end justify-between gap-6 border-l-4 border-[#8A8D8F] bg-[#111111] px-5 py-6 text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 sm:px-8">
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8A8D8F]">Next garment</span>
              <span className="mt-2 block text-2xl font-semibold leading-tight sm:text-3xl">{next.data.name}</span>
            </span>
            {next.gallery[0] && <img src={next.gallery[0].thumbnail} alt="" loading="lazy" className="h-20 w-20 shrink-0 bg-white object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none sm:h-24 sm:w-24" />}
          </Link>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.24em] text-[#5C6062]">
          <span>Merch Club &middot; {bakerGroupPresentation.program}</span>
          <Link href="/showroom/baker-group" className="font-semibold text-[#111111] hover:underline" data-testid="link-footer-overview">{bakerGroupPresentation.title}</Link>
        </div>
      </footer>
    </div>
  );
}
