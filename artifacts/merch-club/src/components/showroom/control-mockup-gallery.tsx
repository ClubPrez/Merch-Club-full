import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowRight, Maximize2, X } from "lucide-react";
import type { ControlMockup } from "@/data/hologic-control-mockups";

const GROUPS = ["Hologic", "Health", "Champions Club"] as const;
const GROUP_LABEL: Record<string, string> = { Hologic: "HOLOGIC", Health: "HEALTH", "Champions Club": "Champions Club" };
const KINDS = [{ id: "all", label: "All views" }, { id: "Model", label: "On model" }, { id: "Garment", label: "Garment" }] as const;

interface Props { items: ControlMockup[]; productName: string }

export default function ControlMockupGallery({ items, productName }: Props) {
  const [group, setGroup] = useState<string>("all");
  const [kind, setKind] = useState<string>("all");
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  const visible = useMemo(() => items.filter((m) => (group === "all" || m.group === group) && (kind === "all" || m.kind === kind)), [items, group, kind]);
  const current = visible[Math.min(active, visible.length - 1)];
  const count = (g: string, k: string) => items.filter((m) => (g === "all" || m.group === g) && (k === "all" || m.kind === k)).length;

  const select = (i: number) => { setActive(i); setFadeKey((n) => n + 1); };
  const step = useCallback((d: number) => {
    if (!visible.length) return;
    setActive((i) => (i + d + visible.length) % visible.length);
    setFadeKey((n) => n + 1);
  }, [visible.length]);

  useEffect(() => { setActive(0); }, [group, kind]);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom, step]);

  const chip = (on: boolean) =>
    `inline-flex min-h-10 items-center gap-2 px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4e0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1d2a4a] ${on ? "bg-[#f3f4f7] text-[#1d2a4a]" : "text-[#c9d1e4] ring-1 ring-inset ring-[#f3f4f7]/20 hover:ring-[#f3f4f7]/60"}`;

  return (
    <section aria-label={`${productName} decoration mockups`} className="bg-[#1d2a4a] text-[#f3f4f7]">
      <div className="mx-auto max-w-[1400px] px-5 py-10 sm:px-10 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Filter by decoration" className="flex flex-wrap gap-2">
            {["all", ...GROUPS.filter((g) => items.some((m) => m.group === g))].map((g) => (
              <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={chip(group === g)} data-testid={`filter-logo-${g.replace(/\s+/g, "-").toLowerCase()}`}>
                {g === "all" ? "All logos" : GROUP_LABEL[g]}
                <span className="tabular-nums opacity-60">{count(g, kind)}</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Filter by view" className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)} className={chip(kind === k.id)} data-testid={`filter-view-${k.id.toLowerCase()}`}>
                {k.label}
              </button>
            ))}
          </div>
        </div>

        {current ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
            <figure className="relative">
              <div className="relative overflow-hidden bg-[#f3f4f7] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]" style={{ aspectRatio: `${current.width} / ${current.height}`, maxHeight: "78dvh", marginInline: "auto" }}>
                <img key={fadeKey} src={current.image} alt={`${productName}: ${current.label}, proposed decoration mockup`} width={current.width} height={current.height}
                  className="cm-fade h-full w-full object-contain" data-testid="img-mockup-stage" />
                <button ref={openerRef} type="button" onClick={() => setZoom(true)} data-testid="button-zoom"
                  className="absolute right-3 top-3 inline-flex min-h-11 items-center gap-2 bg-[#1d2a4a]/90 px-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#f3f4f7] hover:bg-[#1d2a4a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2">
                  <Maximize2 className="h-4 w-4" aria-hidden /> Full screen
                </button>
              </div>
            </figure>

            <div className="flex flex-col">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9fb4e0]">Proposed decoration &middot; not approved</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight" data-testid="text-mockup-label">{GROUP_LABEL[current.group]}</h2>
              <p className="mt-2 text-base text-[#c9d1e4]">{current.label.split(" — ")[1] ?? current.label}</p>
              <p className="mt-6 text-sm tabular-nums text-[#c9d1e4]" aria-live="polite" data-testid="text-mockup-position">
                {String(Math.min(active, visible.length - 1) + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => step(-1)} aria-label="Previous view" data-testid="button-prev" className="inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-[#f3f4f7]/30 hover:bg-[#f3f4f7]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4e0]"><ArrowLeft className="h-4 w-4" aria-hidden /></button>
                <button type="button" onClick={() => step(1)} aria-label="Next view" data-testid="button-next" className="inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-[#f3f4f7]/30 hover:bg-[#f3f4f7]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4e0]"><ArrowRight className="h-4 w-4" aria-hidden /></button>
              </div>
              <p className="mt-6 border-t border-[#f3f4f7]/15 pt-4 text-xs leading-relaxed text-[#c9d1e4]">
                Mockups are shown uncropped, exactly as supplied. Logo placement, size and color are proposals for review and must be confirmed on a final decoration proof.
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-10 border border-dashed border-[#f3f4f7]/25 px-6 py-16 text-center text-[#c9d1e4]" data-testid="text-empty-filter">
            No views match this combination. <button type="button" onClick={() => { setGroup("all"); setKind("all"); }} className="font-semibold text-[#f3f4f7] underline underline-offset-4">Show all views</button>
          </p>
        )}

        {visible.length > 0 && (
          <ul className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-8" aria-label="Views">
            {visible.map((m, i) => {
              const on = i === Math.min(active, visible.length - 1);
              return (
                <li key={m.image} className="cm-in" style={{ animationDelay: `${i * 35}ms` }}>
                  <button type="button" onClick={() => select(i)} aria-current={on ? "true" : undefined} aria-label={`${m.label}`} data-testid={`button-thumb-${i}`}
                    className={`block w-full bg-[#f3f4f7] transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4e0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1d2a4a] ${on ? "ring-2 ring-[#f3f4f7] ring-offset-2 ring-offset-[#1d2a4a]" : "opacity-70 hover:opacity-100"}`}>
                    <img src={m.thumbnail} alt="" loading="lazy" decoding="async" width={m.width} height={m.height} className="aspect-square w-full object-contain" />
                  </button>
                  <span className="mt-1.5 block truncate text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c9d1e4]">{GROUP_LABEL[m.group]} &middot; {m.kind === "Model" ? "Model" : "Garment"}</span>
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
          onCloseAutoFocus={(e) => { e.preventDefault(); openerRef.current?.focus(); }} className="cm-fade fixed inset-0 z-50 flex flex-col bg-[#121a2f]/97" data-testid="dialog-zoom">
          <div className="flex items-center justify-between gap-4 px-5 py-3 text-[#f3f4f7] sm:px-8">
            <DialogPrimitive.Title className="text-sm"><span className="font-semibold">{GROUP_LABEL[current.group]}</span> <span className="text-[#c9d1e4]">&middot; {current.label.split(" — ")[1]} &middot; proposed, not approved</span></DialogPrimitive.Title>
            <button ref={closeRef} type="button" onClick={() => setZoom(false)} aria-label="Close full screen" data-testid="button-zoom-close" className="inline-flex h-11 w-11 items-center justify-center ring-1 ring-inset ring-[#f3f4f7]/30 hover:bg-[#f3f4f7]/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9fb4e0]"><X className="h-5 w-5" aria-hidden /></button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-14 pb-6 sm:px-20">
            <img key={fadeKey} src={current.image} alt={`${productName}: ${current.label}, proposed decoration mockup`} className="cm-fade max-h-full max-w-full object-contain" />
            <button type="button" onClick={() => step(-1)} aria-label="Previous view" data-testid="button-zoom-prev" className="absolute left-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center text-[#f3f4f7] ring-1 ring-inset ring-[#f3f4f7]/30 hover:bg-[#f3f4f7]/10 sm:left-5"><ArrowLeft className="h-5 w-5" aria-hidden /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next view" data-testid="button-zoom-next" className="absolute right-2 top-1/2 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center text-[#f3f4f7] ring-1 ring-inset ring-[#f3f4f7]/30 hover:bg-[#f3f4f7]/10 sm:right-5"><ArrowRight className="h-5 w-5" aria-hidden /></button>
          </div>
        </DialogPrimitive.Content>
        )}
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      <style>{`
        @keyframes cm-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes cm-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .cm-fade { animation: cm-fade .45s ease both; }
        .cm-in { animation: cm-in .5s cubic-bezier(.2,.7,.2,1) both; }
        @media (prefers-reduced-motion: reduce) { .cm-fade, .cm-in { animation: none; } }
      `}</style>
    </section>
  );
}
