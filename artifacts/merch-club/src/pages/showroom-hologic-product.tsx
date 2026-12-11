import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ExternalLink } from "lucide-react";
import SEO from "@/components/seo";
import ShowroomNav from "@/components/showroom/showroom-nav";
import ProductGallery, { isReferenceGroup } from "@/components/showroom/product-gallery";
import ProductResearch from "@/components/showroom/product-research";
import { galleryFor, hologicProducts, resolveHologicSlug } from "@/data/hologic-products";
import NotFound from "./not-found";

export default function ShowroomHologicProduct() {
  const [location, navigate] = useLocation();
  const slug = location.replace(/\/+$/, "").split("/").pop() ?? "";
  const match = resolveHologicSlug(slug);
  const canonical = match?.alias ? match.product.path : null;
  // Legacy aliases render the full unified page (so SSR/prerender has real content),
  // then the client swaps the URL to the canonical product path.
  useEffect(() => { if (canonical) navigate(canonical, { replace: true }); }, [canonical, navigate]);
  if (!match) return <NotFound />;
  const p = match.product;

  const v = p.data;
  const items = galleryFor(p.id);
  const branded = items.filter((m) => !isReferenceGroup(m.group)).length;
  const reference = items.length - branded;
  const models = items.filter((m) => m.kind === "Model").length;
  const notice = v.availabilityNotice;
  const siblings = hologicProducts.filter((x) => x.collection === p.collection);
  const pos = siblings.findIndex((x) => x.id === p.id);
  const next = siblings[(pos + 1) % siblings.length];
  const back =
    p.collection === "quarter-zip"
      ? { href: "/showroom/hologic/quarter-zip", label: "Quarter Zip archive" }
      : p.collection === "navy-full-zip"
        ? { href: "/showroom/hologic/navy-full-zip-archive", label: "Navy Full-Zip Archive" }
        : p.collection === "white-archive"
          ? { href: "/showroom/hologic/white-apparel-archive", label: "White Apparel Archive" }
          : { href: "/showroom/hologic", label: "Final Selection" };
  const collectionBadge =
    p.collection === "quarter-zip"
      ? "Archive"
      : p.collection === "navy-full-zip"
        ? "Navy Full-Zip Archive"
        : p.collection === "white-archive"
          ? "White Apparel Archive"
          : p.collection === "earlier-snap"
            ? "Earlier option · Snap closure"
            : "Final Selection";
  const desc = `${v.name}: ${items.length} views, specifications, inventory snapshot and sizing on one page.`;

  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO title={`HOLOGIC — ${v.name}`} description={desc} path={p.path} robots="noindex, nofollow, noimageindex" />
      <ShowroomNav />
      <header className="mx-auto max-w-[1400px] px-5 pt-8 pb-10 sm:px-10 sm:pt-12 sm:pb-12">
        <Link href={back.href} data-testid="link-back"
          className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a]">
          <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 motion-reduce:transition-none" aria-hidden /> {back.label}
        </Link>
        <div className="mt-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1d2a4a]">
          <span className="h-px w-8 bg-[#1d2a4a]" /> Prepared for HOLOGIC &middot; Champions Club 2027{p.style ? <> &middot; {p.style}</> : null}{collectionBadge ? <> &middot; {collectionBadge}</> : null}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight text-[#1d2a4a] sm:text-7xl" data-testid="text-showroom-title">{v.name}</h1>
        <div className="mt-6 grid gap-6 border-t border-[#1d2a4a]/15 pt-5 lg:grid-cols-[1.4fr_1fr] lg:gap-10">
          <div>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#4a5368]" data-testid="list-gallery-counts">
              {branded > 0 && <div className="flex items-baseline gap-2"><dt className="font-semibold text-[#1d2a4a]">Branded</dt><dd className="tabular-nums">{branded} views</dd></div>}
              {models > 0 && <div className="flex items-baseline gap-2"><dt className="font-semibold text-[#1d2a4a]">On model</dt><dd className="tabular-nums">{models}</dd></div>}
              {reference > 0 && <div className="flex items-baseline gap-2"><dt className="font-semibold text-[#1d2a4a]">Undecorated reference</dt><dd className="tabular-nums">{reference}</dd></div>}
            </dl>
            {branded === 0 && items.length > 0 && (
              <p role="note" data-testid="notice-reference-only" className="mt-4 max-w-xl border-l-2 border-[#1d2a4a]/40 pl-4 text-sm leading-relaxed text-[#4a5368]">
                <span className="font-semibold text-[#1d2a4a]">Supplier reference only.</span> These images show the base garment without HOLOGIC decoration.
              </p>
            )}
            <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6b7386]">
              {[["#gallery", "Gallery"], ...(v.decoration ? [["#decoration", "Decoration"]] : []), ["#garment", "Specifications"], ["#inventory", "Inventory"], ["#sizing", "Sizing"]].map(([h, l]) => (
                <a key={h} href={h} className="min-h-9 inline-flex items-center hover:text-[#1d2a4a] focus:outline-none focus-visible:text-[#1d2a4a] focus-visible:underline" data-testid={`link-jump-${h.slice(1)}`}>{l}</a>
              ))}
            </nav>
          </div>
          <div className="flex flex-col justify-center gap-3">
            {v.pricing && (
              <aside aria-label="Pricing" data-testid="notice-pricing" className="border-l-2 border-[#1d2a4a] bg-white/70 px-5 py-4 ring-1 ring-[#1d2a4a]/8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">{v.pricing.summary}</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-[#1d2a4a]" data-testid="text-unit-price">{v.pricing.unitPrice} per unit</p>
                <p className="mt-1 text-sm leading-relaxed text-[#4a5368]">{v.pricing.includes.join(" · ")}</p>
              </aside>
            )}
            {notice && (
              <aside role="note" data-testid="notice-availability" className="border-l-2 border-[#1d2a4a] bg-white/70 px-5 py-4 ring-1 ring-[#1d2a4a]/8">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Availability</p>
                <p className="mt-1 text-base font-semibold text-[#1d2a4a]">{notice.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-[#4a5368]">{notice.body}</p>
              </aside>
            )}
            {v.sourceUrl && (
              <a href={v.sourceUrl} target="_blank" rel="noopener noreferrer" data-testid="link-product-source"
                className="inline-flex min-h-9 items-center gap-1.5 self-start text-sm text-[#4a5368] underline decoration-[#1d2a4a]/30 underline-offset-4 hover:text-[#1d2a4a]">
                {v.sourceLabel ?? "Official product page"} <ExternalLink className="h-3.5 w-3.5" aria-hidden /><span className="sr-only">(opens in new tab)</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main>
        <ProductGallery key={p.id} items={items} productName={v.name} />
        <ProductResearch data={v} chartTitle={p.chartTitle} embedded />
      </main>

      <footer className="mx-auto max-w-[1400px] border-t border-[#1d2a4a]/12 px-5 py-8 sm:px-10">
        {next && next.id !== p.id && (
          <Link href={next.path} data-testid="link-next-product" className="group mb-8 flex items-end justify-between gap-6 bg-[#1d2a4a] px-5 py-6 text-[#f3f4f7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2 sm:px-8">
            <span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9fb4e0]">Next garment</span>
              <span className="mt-2 block text-2xl font-semibold leading-tight sm:text-3xl">{next.data.name}</span>
            </span>
            {galleryFor(next.id)[0] && <img src={galleryFor(next.id)[0].thumbnail} alt="" loading="lazy" className="h-20 w-20 shrink-0 bg-[#f3f4f7] object-contain transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none sm:h-24 sm:w-24" />}
          </Link>
        )}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs uppercase tracking-[0.24em] text-[#6b7386]">
          <span>Merch Club &middot; HOLOGIC &middot; Champions Club 2027</span>
          <Link href={back.href} className="font-semibold text-[#1d2a4a] hover:underline" data-testid="link-footer-overview">{back.label}</Link>
        </div>
      </footer>
    </div>
  );
}
