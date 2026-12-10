import { Link, useLocation } from "wouter";
import { bakerGroupProducts } from "@/data/baker-group-products";

const ROOT = "/showroom/baker-group";
const strip = (p: string) => p.replace(/\/+$/, "") || "/";

export default function BakerGroupNav({ className = "" }: { className?: string }) {
  const [location] = useLocation();
  const current = strip(location);
  const items = [
    { id: "overview", label: "Midlayer Options", href: ROOT },
    ...bakerGroupProducts.map((p) => ({ id: p.id, label: p.label, href: p.path })),
  ];

  return (
    <nav aria-label="Baker Group apparel options" className={`border-t-2 border-t-[#8A8D8F] border-b border-b-[#111111]/12 bg-[#F2F3F4]/95 ${className}`} data-testid="nav-showroom-baker-group">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-3 sm:px-10">
        <span className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#111111] md:inline">BAKER GROUP × BELIMO</span>
        <ul className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:thin] md:flex-wrap md:overflow-visible">
          {items.map((it) => {
            const active = current === strip(it.href);
            return (
              <li key={it.id} className="shrink-0">
                <Link
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  data-testid={`link-nav-${it.id}`}
                  className={`inline-flex min-h-10 items-center whitespace-nowrap border px-4 text-sm font-semibold transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F3F4] ${
                    active
                      ? "border-[#111111] bg-[#111111] text-white"
                      : "border-[#8A8D8F]/50 bg-white text-[#111111] hover:border-[#111111]"
                  }`}
                >
                  {it.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
