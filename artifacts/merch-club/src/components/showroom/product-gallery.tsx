import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";

export interface GalleryItem {
  label: string;
  thumbnail: string;
  image: string;
  width: number;
  height: number;
  kind: "Model" | "Garment" | "Detail";
  group: string;
}

const KIND_ORDER = ["Model", "Garment", "Detail"] as const;
const KIND_LABEL: Record<string, string> = { Model: "On model", Garment: "Garment", Detail: "Detail" };
const GROUP_LABEL: Record<string, string> = { Hologic: "HOLOGIC", Health: "HEALTH", "Champions Club": "Champions Club" };

/** A group is undecorated supplier reference when its name says so; everything else is proposed branding. */
export const isReferenceGroup = (g: string) => /supplier|undecorated|reference|original|base|blank/i.test(g);
const isFinalGroup = (g: string) => /\bfinal\b/i.test(g);
const groupLabel = (g: string) => GROUP_LABEL[g] ?? g;

interface Props { items: GalleryItem[]; productName: string; theme?: "hologic" | "baker" }

export default function ProductGallery({ items: raw, productName, theme = "hologic" }: Props) {
  const isBaker = theme === "baker";
  const bgSection = isBaker ? "bg-[#111111] text-[#F2F3F4]" : "bg-[#1d2a4a] text-[#f3f4f7]";
  const bgDialog = isBaker ? "bg-[#0A0A0A]/97" : "bg-[#121a2f]/97";
  const accentText = isBaker ? "text-[#8A8D8F]" : "text-[#9fb4e0]";
  const mutedText = isBaker ? "text-[#B6B9BB]" : "text-[#c9d1e4]";
  const badgeBranded = isBaker ? "bg-[#111111] text-white" : "bg-[#1d2a4a] text-[#f3f4f7]";
  const zoomBtn = isBaker
    ? "bg-[#111111]/90 text-white hover:bg-[#111111] focus-visible:ring-[#111111]"
    : "bg-[#1d2a4a]/90 text-[#f3f4f7] hover:bg-[#1d2a4a] focus-visible:ring-[#1d2a4a]";
  const ringOffset = isBaker ? "ring-offset-[#111111] focus-visible:ring-[#8A8D8F]" : "ring-offset-[#1d2a4a] focus-visible:ring-[#9fb4e0]";
  const focusRing = isBaker ? "focus-visible:ring-[#8A8D8F]" : "focus-visible:ring-[#9fb4e0]";
  // Preserve supplied order: final mockups first, then on-model ahead of garment/detail, branded ahead of reference.
  const items = useMemo(() => raw
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (Number(!isFinalGroup(a.m.group)) - Number(!isFinalGroup(b.m.group)))
      || (KIND_ORDER.indexOf(a.m.kind) - KIND_ORDER.indexOf(b.m.kind))
      || (Number(isReferenceGroup(a.m.group)) - Number(isReferenceGroup(b.m.group))) || a.i - b.i)
    .map(({ m }) => m), [raw]);
  const groups = useMemo(() => {
    const seen: string[] = [];
    items.forEach((m) => { if (!seen.includes(m.group)) seen.push(m.group); });
    return seen.sort((a, b) =>
      (Number(!isFinalGroup(a)) - Number(!isFinalGroup(b)))
      || (Number(isReferenceGroup(a)) - Number(isReferenceGroup(b))),
    );
  }, [items]);
  const kinds = useMemo(() => KIND_ORDER.filter((k) => items.some((m) => m.kind === k)), [items]);

  const [group, setGroup] = useState<string>("all");
  const [kind, setKind] = useState<string>("all");
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const galleryRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  const visible = useMemo(() => items.filter((m) => (group === "all" || m.group === group) && (kind === "all" || m.kind === kind)), [items, group, kind]);
  const idx = Math.max(0, Math.min(active, visible.length - 1));
  const current = visible[idx];
  const count = (g: string, k: string) => items.filter((m) => (g === "all" || m.group === g) && (k === "all" || m.kind === k)).length;
  const brandedCount = items.filter((m) => !isReferenceGroup(m.group)).length;

  const select = (i: number) => { setActive(i); setFadeKey((n) => n + 1); };
  const step = useCallback((d: number) => {
    if (!visible.length) return;
    setActive((i) => (i + d + visible.length) % visible.length);
    setFadeKey((n) => n + 1);
  }, [visible.length]);

  useEffect(() => { setActive(0); }, [group, kind]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest("input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='slider']")) return;
      if (!zoom) {
        const gallery = galleryRef.current;
        if (!gallery) return;
        // Do not take arrow keys from the product menu or another page control.
        if (target && target !== document.body && !gallery.contains(target)) return;
        const bounds = gallery.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
      }
      e.preventDefault();
      step(e.key === "ArrowRight" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, step]);

  const chip = (on: boolean) =>
    `inline-flex min-h-10 items-center gap-2 px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ringOffset} ${on ? (isBaker ? "bg-white text-[#111111]" : "bg-[#f3f4f7] text-[#1d2a4a]") : `${mutedText} ring-1 ring-inset ring-white/20 hover:ring-white/60`}`;

  const ref = current ? isReferenceGroup(current.group) : false;
  const statusLine = ref ? "Supplier reference · undecorated" : "Proposed decoration · not approved";
  const alt = (m: GalleryItem) => `${productName}: ${m.label}, ${isReferenceGroup(m.group) ? "undecorated supplier reference" : "proposed decoration mockup"}`;
  const detail = (m: GalleryItem) => m.label.split(" \u2014 ")[1] ?? m.label;

  if (items.length === 0) {
    return (
      <section id="gallery" aria-label={`${productName} gallery`} className={`scroll-mt-4 ${bgSection}`}>
        <div className="mx-auto max-w-[1400px] px-5 py-16 sm:px-10">
          <div className="grid gap-3 sm:grid-cols-4" aria-hidden>
            {[0, 1, 2, 3].map((i) => <div key={i} className={`bg-white/8 ${i === 0 ? "aspect-square sm:col-span-2 sm:row-span-2" : "aspect-square"}`} />)}
          </div>
          <p className={`mt-8 text-center text-sm ${mutedText}`} data-testid="text-gallery-pending">Imagery for this garment is being prepared.</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={galleryRef} id="gallery" aria-label={`${productName} gallery`} aria-roledescription="carousel" tabIndex={0} className={`scroll-mt-4 ${bgSection} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] ${isBaker ? "focus-visible:outline-[#8A8D8F]" : "focus-visible:outline-[#9fb4e0]"}`}>
      <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {groups.length > 1 ? (
            <div role="group" aria-label="Filter by decoration" className="flex flex-wrap gap-2">
              {["all", ...groups].map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={chip(group === g)} data-testid={`filter-logo-${g.replace(/\s+/g, "-").toLowerCase()}`}>
                  {g === "all" ? "All views" : groupLabel(g)}
                  <span className="tabular-nums opacity-60">{count(g, kind)}</span>
                </button>
              ))}
            </div>
          ) : <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${mutedText}`}>{groupLabel(groups[0])} &middot; <span className="tabular-nums">{items.length}</span> views</p>}
          {kinds.length > 1 && (
            <div role="group" aria-label="Filter by view" className="flex flex-wrap gap-2">
              {["all", ...kinds].map((k) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={chip(kind === k)} data-testid={`filter-view-${k.toLowerCase()}`}>
                  {k === "all" ? "Every angle" : KIND_LABEL[k]}
                </button>
              ))}
            </div>
          )}
        </div>

        {current ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <figure className="relative">
              <div className="relative overflow-hidden bg-white shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]" style={{ aspectRatio: `${current.width} / ${current.height}`, maxHeight: "78dvh", marginInline: "auto" }}>
                {!loaded[current.image] && <div className="absolute inset-0 animate-pulse bg-[#e6e8ee] motion-reduce:animate-none" aria-hidden />}
                <img key={fadeKey} src={current.image} alt={alt(current)} width={current.width} height={current.height}
                  onLoad={() => setLoaded((s) => ({ ...s, [current.image]: true }))}
                  className="pg-fade relative h-full w-full object-contain" data-testid="img-gallery-stage" />
                <span className={`absolute left-3 top-3 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${ref ? "bg-[#f3f4f7] text-[#4a5368] ring-1 ring-inset ring-black/20" : badgeBranded}`} data-testid="badge-stage-status">
                  {ref ? "Undecorated" : "Branded"}
                </span>
                <button ref={openerRef} type="button" onClick={() => setZoom(true)} data-testid="button-zoom"
                  className={`absolute right-3 top-3 inline-flex min-h-11 items-center gap-2 px-4 text-xs font-semibold uppercase tracking-[0.18em] focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${zoomBtn}`}>
                  <Maximize2 className="h-4 w-4" aria-hidden /> Full screen
                </button>
              </div>
            </figure>

            <div className="flex flex-col">
              <p className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${ref ? mutedText : accentText}`} data-testid="text-gallery-status">{statusLine}</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight" data-testid="text-gallery-label">{groupLabel(current.group)}</h2>
              <p className={`mt-2 text-base ${mutedText}`}>{detail(current)}</p>
              <p className={`mt-1 text-xs font-semibold uppercase tracking-[0.18em] ${mutedText} opacity-75`}>{KIND_LABEL[current.kind]}</p>
              <p className={`mt-6 text-sm tabular-nums ${mutedText}`} aria-live="polite" data-testid="text-gallery-position">
                {String(idx + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous view" data-testid="button-prev" className={`inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-white/30 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 ${focusRing}`}><ArrowLeft className="h-4 w-4" aria-hidden /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next view" data-testid="button-next" className={`inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-white/30 transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 ${focusRing}`}><ArrowRight className="h-4 w-4" aria-hidden /></button>
              </div>
              <p className={`mt-6 border-t border-white/15 pt-4 text-xs leading-relaxed ${mutedText}`}>
                {ref
                  ? "Original supplier photograph of the base garment, shown without decoration for fit, color and construction."
                  : "Logo placement, size and color are proposals for review and must be confirmed on a final decoration proof."}
              </p>
              {brandedCount > 0 && brandedCount < items.length && (
                <p className={`mt-3 text-xs leading-relaxed ${mutedText} opacity-80`}>{brandedCount} branded &middot; {items.length - brandedCount} undecorated reference</p>
              )}
            </div>
          </div>
        ) : (
          <p className={`mt-10 border border-dashed border-white/25 px-6 py-16 text-center ${mutedText}`} data-testid="text-empty-filter">
            No views match this combination. <button type="button" onClick={() => { setGroup("all"); setKind("all"); }} className="font-semibold text-white underline underline-offset-4" data-testid="button-reset-filters">Show all views</button>
          </p>
        )}

        {visible.length > 0 && (
          <ul className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8" aria-label="Views">
            {visible.map((m, i) => {
              const on = i === idx;
              return (
                <li key={m.image} className="pg-in" style={{ animationDelay: `${Math.min(i, 16) * 35}ms` }}>
                  <button type="button" onClick={() => select(i)} aria-current={on ? "true" : undefined} aria-label={m.label} data-testid={`button-thumb-${i}`}
                    className={`group relative block w-full overflow-hidden bg-white transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ringOffset} ${on ? (isBaker ? "ring-2 ring-[#8A8D8F] ring-offset-2 ring-offset-[#111111]" : "ring-2 ring-[#f3f4f7] ring-offset-2 ring-offset-[#1d2a4a]") : "opacity-70 hover:opacity-100"}`}>
                    <img src={m.thumbnail} alt="" loading={i < 8 ? "eager" : "lazy"} decoding="async" width={m.width} height={m.height} className="aspect-square w-full object-contain transition-transform duration-500 group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
                    {isReferenceGroup(m.group) && <span className="absolute bottom-0 left-0 bg-[#f3f4f7]/90 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#4a5368]">Ref</span>}
                  </button>
                  <span className={`mt-1.5 block truncate text-[10px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>{groupLabel(m.group)} &middot; {KIND_LABEL[m.kind]}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <DialogPrimitive.Root open={zoom && !!current} onOpenChange={setZoom}>
        <DialogPrimitive.Portal>
        {current && (
        <DialogPrimitive.Content aria-describedby={undefined} onOpenAutoFocus={(e) => { e.preventDefault(); closeRef.current?.focus(); }}
          onCloseAutoFocus={(e) => { e.preventDefault(); openerRef.current?.focus(); }} className={`pg-fade fixed inset-0 z-50 flex flex-col ${bgDialog}`} data-testid="dialog-zoom">
          <div className="flex items-center justify-between gap-4 px-5 py-3 text-white sm:px-8">
            <DialogPrimitive.Title className="text-sm"><span className="font-semibold">{groupLabel(current.group)}</span> <span className={mutedText}>&middot; {detail(current)} &middot; {ref ? "undecorated reference" : "proposed, not approved"} &middot; <span className="tabular-nums">{idx + 1}/{visible.length}</span></span></DialogPrimitive.Title>
            <button ref={closeRef} type="button" onClick={() => setZoom(false)} aria-label="Close full screen" data-testid="button-zoom-close" className={`inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-white/30 hover:bg-white/10 focus:outline-none focus-visible:ring-2 ${focusRing}`}><X className="h-5 w-5" aria-hidden /></button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-14 pb-6 sm:px-20">
            <img key={fadeKey} src={current.image} alt={alt(current)} className="pg-fade max-h-full max-w-full object-contain" />
            <button type="button" onClick={() => step(-1)} aria-label="Previous view" data-testid="button-zoom-prev" className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center text-white ring-1 ring-inset ring-white/30 hover:bg-white/10 sm:left-5"><ArrowLeft className="h-5 w-5" aria-hidden /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next view" data-testid="button-zoom-next" className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center text-white ring-1 ring-inset ring-white/30 hover:bg-white/10 sm:right-5"><ArrowRight className="h-5 w-5" aria-hidden /></button>
          </div>
        </DialogPrimitive.Content>
        )}
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <style>{`
        @keyframes pg-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pg-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .pg-fade { animation: pg-fade .45s ease both; }
        .pg-in { animation: pg-in .5s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .pg-fade, .pg-in { animation: none; } }
      `}</style>
    </section>
  );
}
