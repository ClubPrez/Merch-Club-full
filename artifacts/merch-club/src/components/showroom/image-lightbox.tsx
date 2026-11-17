import { useCallback, useEffect, useRef } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";

export interface LightboxItem {
  id: string | number;
  title: string;
  caption?: string;
  image: string;
  thumbnail?: string;
  width?: number;
  height?: number;
}

interface Props {
  items: LightboxItem[];
  index: number | null;
  onIndexChange: (i: number | null) => void;
  /** element to return focus to on close */
  getReturnFocus: (i: number) => HTMLElement | null | undefined;
  label?: string;
  showThumbnails?: boolean;
}

export default function ImageLightbox({ items, index, onIndexChange, getReturnFocus, label = "Image", showThumbnails = true }: Props) {
  const last = useRef(0);
  const touchX = useRef<number | null>(null);
  const multi = items.length > 1;

  const go = useCallback(
    (dir: number) => {
      if (index === null) return;
      onIndexChange((index + dir + items.length) % items.length);
    },
    [index, items.length, onIndexChange],
  );

  useEffect(() => {
    if (index === null) return;
    last.current = index;
    if (!multi) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    };
    window.addEventListener("keydown", onKey);
    [-1, 1].forEach((d) => {
      const img = new Image();
      img.src = items[(index + d + items.length) % items.length].image;
    });
    return () => window.removeEventListener("keydown", onKey);
  }, [index, go, multi, items]);

  const item = index !== null ? items[index] : null;

  return (
    <DialogPrimitive.Root open={index !== null} onOpenChange={(o) => { if (!o) onIndexChange(null); }}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0f1628]/94 data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none" />
        <DialogPrimitive.Content
          onCloseAutoFocus={(e) => { e.preventDefault(); getReturnFocus(last.current)?.focus(); }}
          className="fixed inset-0 z-50 flex flex-col text-white focus:outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 motion-reduce:animate-none"
          style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}
          onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX.current === null || !multi) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          {item && index !== null && (
            <>
              <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8 sm:py-5">
                <div className="min-w-0">
                  <DialogPrimitive.Title className="truncate text-base font-semibold sm:text-lg">{item.title}</DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-xs text-white/60 sm:text-sm">
                    {item.caption ? <>{item.caption} &middot; </> : null}
                    <span className="tabular-nums">{label} {index + 1} / {items.length}</span>
                  </DialogPrimitive.Description>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={item.image}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-xs font-semibold uppercase tracking-[0.18em] transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:flex"
                    data-testid="link-lightbox-original"
                  >
                    Full size <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  <DialogPrimitive.Close
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    aria-label="Close viewer"
                    data-testid="button-close-lightbox"
                  >
                    <X className="h-5 w-5" />
                  </DialogPrimitive.Close>
                </div>
              </div>
              <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-3 sm:px-20 sm:pb-5">
                <img
                  key={item.id}
                  src={item.image}
                  alt={item.title}
                  width={item.width}
                  height={item.height}
                  className="max-h-full max-w-full bg-[#f3f4f7] object-contain shadow-2xl animate-in fade-in-0 duration-300 motion-reduce:animate-none"
                  style={item.thumbnail ? { backgroundImage: `url(${item.thumbnail})`, backgroundSize: "cover" } : undefined}
                  data-testid={`img-lightbox-${item.id}`}
                />
                {multi && (
                  <>
                    <button type="button" onClick={() => go(-1)} aria-label={`Previous ${label.toLowerCase()}`} data-testid="button-lightbox-prev"
                      className="absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5">
                      <ChevronLeft className="h-6 w-6" />
                    </button>
                    <button type="button" onClick={() => go(1)} aria-label={`Next ${label.toLowerCase()}`} data-testid="button-lightbox-next"
                      className="absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/12 backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5">
                      <ChevronRight className="h-6 w-6" />
                    </button>
                  </>
                )}
              </div>
              {multi && showThumbnails && (
                <div className="flex justify-start gap-2 overflow-x-auto px-4 pb-4 sm:justify-center sm:px-8 sm:pb-6" role="group" aria-label="Choose image">
                  {items.map((it, i) => (
                    <button
                      key={it.id}
                      type="button"
                      onClick={() => onIndexChange(i)}
                      aria-label={`Show ${it.title}`}
                      aria-current={i === index ? "true" : undefined}
                      data-testid={`button-lightbox-thumb-${it.id}`}
                      className={`h-14 w-14 shrink-0 overflow-hidden bg-[#f3f4f7] transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${i === index ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-80"}`}
                    >
                      <img src={it.thumbnail ?? it.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
