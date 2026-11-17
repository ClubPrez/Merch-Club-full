import { useCallback, useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Link } from "wouter";
import SEO from "@/components/seo";
import { hologicPresentation } from "@/data/hologic-showroom";

const NAVY = "#1d2a4a";
const pages = hologicPresentation.pages;
const garments = {
  qz: { href: "/showroom/hologic/herring-mens-quarter-zip", label: "Herring Men's Quarter-Zip" },
  fz: { href: "/showroom/hologic/herring-womens-full-zip", label: "Herring Women's Full Zip" },
  lv: { href: "/showroom/hologic/loft-ladies-vest", label: "Loft Ladies Quilted Vest" },
  mv: { href: "/showroom/hologic/loft-mens-vest", label: "Loft Men's Quilted Vest" },
};
const boardGarments: Record<number, (keyof typeof garments)[]> = {
  1: ["qz"], 2: ["qz"], 3: ["qz"], 4: ["fz"], 5: ["fz"], 6: ["lv"], 7: ["mv"], 8: ["lv", "mv"], 9: ["lv", "mv"],
};

export default function ShowroomHologic() {
  const [active, setActive] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<Record<number, boolean>>({});
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const lastIndex = useRef(0);
  const touchX = useRef<number | null>(null);

  const go = useCallback((dir: number) => {
    setActive((i) => (i === null ? i : (i + dir + pages.length) % pages.length));
  }, []);

  useEffect(() => {
    if (active === null) return;
    lastIndex.current = active;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    // preload neighbours
    [-1, 1].forEach((d) => {
      const img = new Image();
      img.src = pages[(active + d + pages.length) % pages.length].image;
    });
    return () => window.removeEventListener("keydown", onKey);
  }, [active, go]);

  const page = active !== null ? pages[active] : null;

  return (
    <div className="min-h-[100dvh] bg-[#f3f4f7] text-[#1b2234]" style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}>
      <SEO
        title={`${hologicPresentation.client} — ${hologicPresentation.title}`}
        description={hologicPresentation.description}
        path="/showroom/hologic"
        robots="noindex, nofollow, noimageindex"
      />

      <header className="mx-auto max-w-[1400px] px-5 pt-12 pb-10 sm:px-10 sm:pt-20 sm:pb-14">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: NAVY }}>
          <span className="h-px w-8" style={{ background: NAVY }} />
          Prepared for {hologicPresentation.client}
        </div>
        <h1 className="mt-5 text-[2.6rem] font-semibold leading-[0.95] tracking-tight sm:text-7xl" style={{ color: NAVY }} data-testid="text-showroom-title">
          {hologicPresentation.title}
        </h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-[#1d2a4a]/15 pt-5">
          <p className="max-w-xl text-base text-[#4a5368]">{hologicPresentation.description}</p>
          <p className="text-sm tabular-nums text-[#6b7386]">{pages.length} boards &middot; select any board to enlarge</p>
        </div>
        <nav aria-label="Garment reference" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#4a5368]">
          <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b7386]">Garment reference</span>
          {Object.values(garments).map((r) => (
            <Link key={r.href} href={r.href} data-testid={`link-research-${r.href.split("/").pop()}`}
              className="inline-flex min-h-9 items-center gap-1 font-semibold text-[#1d2a4a] underline decoration-[#1d2a4a]/25 underline-offset-4 hover:decoration-[#1d2a4a]">
              {r.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-20 sm:px-10">
        <ol className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p, i) => (
            <li key={p.id} className="showroom-in" style={{ animationDelay: `${i * 60}ms` }}>
              <button
                ref={(el) => { triggers.current[i] = el; }}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Enlarge board ${p.id}: ${p.title}, ${p.detail}`}
                data-testid={`button-board-${p.id}`}
                className="group block w-full text-left focus:outline-none"
              >
                <div
                  className="relative overflow-hidden bg-white shadow-[0_1px_2px_rgba(29,42,74,0.06),0_12px_32px_-16px_rgba(29,42,74,0.25)] ring-1 ring-[#1d2a4a]/8 transition-shadow duration-300 group-hover:shadow-[0_2px_4px_rgba(29,42,74,0.08),0_24px_48px_-20px_rgba(29,42,74,0.35)] group-focus-visible:ring-2 group-focus-visible:ring-[#1d2a4a] group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-[#f3f4f7]"
                  style={{ aspectRatio: `${p.width} / ${p.height}` }}
                >
                  {!loaded[p.id] && <div className="absolute inset-0 animate-pulse bg-[#e6e8ee]" />}
                  <img
                    src={p.thumbnail}
                    alt={`${p.title} — ${p.detail}`}
                    width={p.width}
                    height={p.height}
                    loading={i < 3 ? "eager" : "lazy"}
                    decoding="async"
                    onLoad={() => setLoaded((s) => ({ ...s, [p.id]: true }))}
                    className="relative h-full w-full object-contain transition-transform duration-500 motion-reduce:transition-none group-hover:scale-[1.015]"
                  />
                </div>
                <div className="mt-4 flex items-baseline gap-3">
                  <span className="text-xs font-semibold tabular-nums tracking-widest" style={{ color: NAVY }}>
                    {String(p.id).padStart(2, "0")}
                  </span>
                  <span className="flex-1">
                    <span className="block text-lg font-semibold leading-tight">{p.title}</span>
                    <span className="block text-sm text-[#6b7386]">{p.detail}</span>
                  </span>
                </div>
              </button>
              {boardGarments[p.id] && (
                <div className="ml-7 mt-2 flex flex-wrap gap-x-4">
                  {boardGarments[p.id].map((k) => (
                    <Link key={k} href={garments[k].href} data-testid={`link-board-research-${p.id}-${k}`}
                      aria-label={`${garments[k].label}: photos, specs and sizing`}
                      className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#1d2a4a]/75 hover:text-[#1d2a4a]">
                      {boardGarments[p.id].length > 1 ? garments[k].label.replace("Loft ", "").replace(" Quilted Vest", "") : "Photos, specs & sizing"}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ol>
      </main>

      <footer className="mx-auto max-w-[1400px] border-t border-[#1d2a4a]/12 px-5 py-8 text-xs uppercase tracking-[0.24em] text-[#6b7386] sm:px-10">
        Merch Club &middot; {hologicPresentation.client} &middot; {hologicPresentation.title}
      </footer>

      <DialogPrimitive.Root open={active !== null} onOpenChange={(o) => { if (!o) setActive(null); }}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0f1628]/92 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
          <DialogPrimitive.Content
            onCloseAutoFocus={(e) => { e.preventDefault(); triggers.current[lastIndex.current]?.focus(); }}
            className="fixed inset-0 z-50 flex flex-col text-white focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
            onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            {page && (
              <>
                <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8 sm:py-5">
                  <div className="min-w-0">
                    <DialogPrimitive.Title className="truncate text-base font-semibold sm:text-lg">{page.title}</DialogPrimitive.Title>
                    <DialogPrimitive.Description className="text-xs text-white/60 sm:text-sm">
                      {page.detail} &middot; <span className="tabular-nums">{page.id} / {pages.length}</span>
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label="Close"
                    data-testid="button-close-viewer"
                  >
                    <X className="h-5 w-5" />
                  </DialogPrimitive.Close>
                </div>
                <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 sm:px-20 sm:pb-8">
                  <img
                    key={page.id}
                    src={page.image}
                    alt={`${page.title} — ${page.detail}`}
                    width={page.width}
                    height={page.height}
                    className="max-h-full max-w-full bg-white object-contain shadow-2xl animate-in fade-in-0 duration-300 motion-reduce:animate-none"
                    style={{ backgroundImage: `url(${page.thumbnail})`, backgroundSize: "cover" }}
                    data-testid={`img-enlarged-${page.id}`}
                  />
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Previous board"
                    data-testid="button-prev-board"
                    className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5"
                  >
                    <ChevronLeft className="h-6 w-6" />
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Next board"
                    data-testid="button-next-board"
                    className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5"
                  >
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </div>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <style>{`
        @keyframes showroom-in { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        .showroom-in { animation: showroom-in .6s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .showroom-in { animation: none; } }
      `}</style>
    </div>
  );
}
