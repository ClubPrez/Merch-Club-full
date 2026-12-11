import { Link, useLocation } from "wouter";
import {
  earlierSnapOption,
  finalSelectionOptions,
  navyFullZipArchiveOptions,
  whiteApparelArchiveOptions,
} from "@/data/hologic-options";

const ROOT = "/showroom/hologic";
const WHITE_ARCHIVE = "/showroom/hologic/white-apparel-archive";
const NAVY_ARCHIVE = "/showroom/hologic/navy-full-zip-archive";
const QUARTER_ZIP = "/showroom/hologic/quarter-zip";
const QUARTER_ZIP_PATHS = [
  QUARTER_ZIP,
  "/showroom/hologic/herring-mens-quarter-zip",
  "/showroom/hologic/herring-womens-full-zip",
  "/showroom/hologic/loft-ladies-vest",
  "/showroom/hologic/loft-mens-vest",
];

const strip = (p: string) => p.replace(/\/+$/, "") || "/";

export function currentOptionId(path: string): string | null {
  const p = strip(path);
  if (p === ROOT) return "overview";
  const selected = finalSelectionOptions.find((x) => strip(x.presentationPath) === p || strip(x.researchPath) === p);
  if (selected) return selected.id;
  if (
    p === WHITE_ARCHIVE ||
    whiteApparelArchiveOptions.some((x) => strip(x.presentationPath) === p || strip(x.researchPath) === p)
  ) {
    return "white-apparel-archive";
  }
  if (p === strip(earlierSnapOption.presentationPath) || p === strip(earlierSnapOption.researchPath)) {
    return earlierSnapOption.id;
  }
  if (
    p === NAVY_ARCHIVE ||
    navyFullZipArchiveOptions.some((x) => strip(x.presentationPath) === p || strip(x.researchPath) === p)
  ) {
    return "navy-full-zip-archive";
  }
  if (QUARTER_ZIP_PATHS.includes(p)) return "quarter-zip";
  return null;
}

export default function ShowroomNav({ className = "" }: { className?: string }) {
  const [location] = useLocation();
  const current = currentOptionId(location);
  const items = [
    { id: "overview", label: "Final Selection", href: ROOT },
    ...finalSelectionOptions.map((o) => ({ id: o.id, label: o.label, href: o.presentationPath })),
    { id: "white-apparel-archive", label: "White Apparel Archive", href: WHITE_ARCHIVE },
    { id: "navy-full-zip-archive", label: "Navy Full-Zip Archive", href: NAVY_ARCHIVE },
    { id: earlierSnapOption.id, label: earlierSnapOption.label, href: earlierSnapOption.presentationPath },
    { id: "quarter-zip", label: "Quarter Zip archive", href: QUARTER_ZIP },
  ];

  return (
    <nav aria-label="HOLOGIC apparel options" className={`border-b border-[#1d2a4a]/12 bg-[#f3f4f7]/95 ${className}`} data-testid="nav-showroom">
      <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-5 py-3 sm:px-10">
        <span className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#1d2a4a] md:inline">HOLOGIC</span>
        <ul className="-mx-1 flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:thin] md:flex-wrap md:overflow-visible">
          {items.map((it) => {
            const active = current === it.id;
            return (
              <li key={it.id} className="shrink-0">
                <Link
                  href={it.href}
                  aria-current={active ? "page" : undefined}
                  data-testid={`link-nav-${it.id}`}
                  className={`inline-flex min-h-10 items-center whitespace-nowrap border px-4 text-sm font-semibold transition-colors duration-200 motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d2a4a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f3f4f7] ${
                    active
                      ? "border-[#1d2a4a] bg-[#1d2a4a] text-[#f3f4f7]"
                      : "border-[#1d2a4a]/20 bg-[#fbfbfc] text-[#1d2a4a] hover:border-[#1d2a4a]/60"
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
