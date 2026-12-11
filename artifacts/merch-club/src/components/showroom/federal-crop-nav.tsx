import { federalCropCopy, type BackgroundMode } from "@/data/federal-crop-logo-options";

interface FederalCropNavProps {
  mode: BackgroundMode;
  onModeChange: (mode: BackgroundMode) => void;
  className?: string;
}

export default function FederalCropNav({ mode, onModeChange, className = "" }: FederalCropNavProps) {
  const { brand, ariaLabel, jumpLinks, toggle } = federalCropCopy.nav;

  return (
    <nav
      aria-label={ariaLabel}
      className={`sticky top-0 z-30 border-t-2 border-t-[#009934] border-b border-b-[#231F20]/12 bg-[#F2F3F4]/95 backdrop-blur-sm ${className}`}
      data-testid="nav-showroom-federal-crop"
    >
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-2.5 sm:px-10 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="hidden shrink-0 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#231F20] lg:inline">
            {brand}
          </span>
          <ul className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-0.5 [scrollbar-width:thin] sm:gap-2 md:flex-wrap md:overflow-visible">
            {jumpLinks.map((item) => (
              <li key={item.id} className="shrink-0">
                <a
                  href={item.href}
                  data-testid={`link-nav-${item.id}`}
                  className="inline-flex min-h-9 items-center whitespace-nowrap border border-[#231F20]/20 bg-white px-3 text-xs font-semibold text-[#231F20] transition-colors duration-200 hover:border-[#009934] hover:text-[#006634] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2F3F4] motion-reduce:transition-none sm:min-h-10 sm:px-4 sm:text-sm"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div
          role="group"
          aria-label={toggle.ariaLabel}
          data-testid="toggle-background"
          className="inline-flex shrink-0 border border-[#231F20]/25 bg-white p-0.5"
        >
          <button
            type="button"
            aria-pressed={mode === "light"}
            onClick={() => onModeChange("light")}
            data-testid="button-bg-white"
            className={`min-h-8 px-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934] sm:min-h-9 sm:px-3.5 ${
              mode === "light"
                ? "bg-[#006634] text-white"
                : "text-[#231F20] hover:bg-[#231F20]/5"
            }`}
          >
            {toggle.lightLabel}
          </button>
          <button
            type="button"
            aria-pressed={mode === "dark"}
            onClick={() => onModeChange("dark")}
            data-testid="button-bg-black"
            className={`min-h-8 px-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934] sm:min-h-9 sm:px-3.5 ${
              mode === "dark"
                ? "bg-[#231F20] text-white"
                : "text-[#231F20] hover:bg-[#231F20]/5"
            }`}
          >
            {toggle.darkLabel}
          </button>
        </div>
      </div>
    </nav>
  );
}
