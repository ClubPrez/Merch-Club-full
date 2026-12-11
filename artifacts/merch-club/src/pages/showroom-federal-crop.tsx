import { useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, X } from "lucide-react";
import SEO from "@/components/seo";
import FederalCropNav from "@/components/showroom/federal-crop-nav";
import {
  agencyMasterLogo,
  federalCropCopy,
  getStackedVariation,
  logoOptions,
  type BackgroundMode,
  type LogoAsset,
} from "@/data/federal-crop-logo-options";

interface LightboxState {
  asset: LogoAsset;
  mode: BackgroundMode;
  label: string;
}

function LogoTile({
  asset,
  mode,
  caption,
  badge,
  aspectClass = "aspect-[2/1]",
  fixedImgHeight,
  onOpen,
  testId,
}: {
  asset: LogoAsset;
  mode: BackgroundMode;
  caption?: string;
  badge?: string;
  aspectClass?: string;
  fixedImgHeight?: string;
  onOpen: (state: LightboxState) => void;
  testId?: string;
}) {
  const src = mode === "light" ? asset.light : asset.dark;
  const bg = mode === "light" ? asset.lightBg : asset.darkBg;
  const borderClass =
    mode === "light"
      ? "ring-1 ring-[#231F20]/12 hover:ring-[#009934]"
      : "ring-1 ring-white/12 hover:ring-[#33CB66]";

  return (
    <figure className="flex flex-col" data-testid={testId}>
      <button
        type="button"
        onClick={() => onOpen({ asset, mode, label: caption ?? asset.caption })}
        aria-label={caption ? `${asset.alt} — ${caption}` : asset.alt}
        style={{ backgroundColor: bg }}
        className={`group flex w-full items-center justify-center overflow-hidden transition-shadow duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F2F3F4] motion-reduce:transition-none ${borderClass} ${
          fixedImgHeight ? "px-6 py-8 sm:px-10 sm:py-10" : `${aspectClass} p-6 sm:p-10`
        }`}
      >
        <img
          src={src}
          alt={asset.alt}
          width={asset.width}
          height={asset.height}
          loading="eager"
          decoding="sync"
          className={
            fixedImgHeight
              ? `${fixedImgHeight} w-auto max-w-full object-contain`
              : "h-full w-full object-contain"
          }
        />
      </button>
      {(caption || badge) && (
        <figcaption className="mt-3 flex items-baseline justify-between gap-3">
          {badge && (
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#006634]">
              {badge}
            </span>
          )}
          {caption && (
            <span className="text-sm text-[#231F20]/80">{caption}</span>
          )}
        </figcaption>
      )}
    </figure>
  );
}

export default function ShowroomFederalCrop() {
  const [mode, setMode] = useState<BackgroundMode>("light");
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  return (
    <div
      className="min-h-[100dvh] bg-[#F2F3F4] text-[#231F20]"
      style={{ fontFamily: "'League Spartan', 'Inter', sans-serif" }}
    >
      <SEO
        title={federalCropCopy.seo.title}
        description={federalCropCopy.seo.description}
        path={federalCropCopy.seo.path}
        robots="noindex, nofollow, noimageindex"
      />

      <FederalCropNav mode={mode} onModeChange={setMode} />

      <header className="mx-auto max-w-[1400px] px-5 pt-10 pb-12 sm:px-10 sm:pt-16 sm:pb-16">
        <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#006634]">
          <span className="h-[2px] w-8 bg-[#009934]" aria-hidden />
          {federalCropCopy.header.eyebrow}
        </div>
        <h1
          className="mt-5 text-[2.4rem] font-semibold leading-[0.98] tracking-tight text-[#231F20] sm:text-6xl lg:text-7xl"
          data-testid="text-showroom-title"
        >
          {federalCropCopy.header.title}
        </h1>
        <div className="mt-8 max-w-3xl space-y-4 border-t border-[#231F20]/15 pt-6 text-base leading-relaxed text-[#231F20]/85 sm:text-lg">
          {federalCropCopy.header.intro.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 pb-24 sm:px-10">
        {/* Section 2: The starting point */}
        <section
          aria-labelledby="h-starting-point"
          className="showroom-in border-t-2 border-[#009934] pt-10"
          data-testid="section-starting-point"
        >
          <h2
            id="h-starting-point"
            className="text-2xl font-semibold tracking-tight text-[#231F20] sm:text-4xl"
          >
            {federalCropCopy.startingPoint.heading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <LogoTile
              asset={agencyMasterLogo}
              mode="light"
              badge={federalCropCopy.startingPoint.lightLabel}
              aspectClass="aspect-[4/3]"
              onOpen={setLightbox}
              testId="tile-agency-master-light"
            />
            <LogoTile
              asset={agencyMasterLogo}
              mode="dark"
              badge={federalCropCopy.startingPoint.darkLabel}
              aspectClass="aspect-[4/3]"
              onOpen={setLightbox}
              testId="tile-agency-master-dark"
            />
          </div>
          <p className="mt-4 text-sm text-[#231F20]/80">
            {federalCropCopy.startingPoint.caption}
          </p>
        </section>

        {/* Section 3: Option A, Option B, Option C */}
        {logoOptions.map((option, idx) => {
          const stacked = getStackedVariation(option);
          const blocks = [
            option.blocks.whatItDoes,
            option.blocks.whyItFits,
            option.blocks.chooseThisIf,
            option.blocks.keepInMind,
          ];

          return (
            <section
              key={option.id}
              id={option.id}
              aria-labelledby={`h-${option.id}`}
              data-testid={option.testId}
              className="showroom-in mt-20 scroll-mt-24 border-t-2 border-[#009934] pt-10"
              style={{ animationDelay: `${(idx + 1) * 60}ms` }}
            >
              <div className="max-w-3xl">
                <h2
                  id={`h-${option.id}`}
                  className="text-2xl font-semibold tracking-tight text-[#231F20] sm:text-4xl"
                >
                  {option.title}
                </h2>
                <p className="mt-2 text-lg font-medium text-[#006634] sm:text-xl">
                  {option.tagline}
                </p>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {blocks.map((block) => (
                  <div
                    key={block.label}
                    className="border border-[#231F20]/12 bg-white p-6"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#006634]">
                      {block.label}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#231F20]/85 sm:text-base">
                      {block.text}
                    </p>
                  </div>
                ))}
              </div>

              <div
                className={`mt-8 grid grid-cols-1 gap-6 ${
                  option.variations.length === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3"
                }`}
              >
                {option.variations.map((variation) => {
                  const isStacked = variation.id === option.stackedId;
                  return (
                    <LogoTile
                      key={variation.id}
                      asset={variation}
                      mode={mode}
                      caption={variation.caption}
                      aspectClass={isStacked ? "aspect-[4/3]" : "aspect-[2/1] lg:aspect-[4/3]"}
                      onOpen={setLightbox}
                      testId={`tile-${variation.id}`}
                    />
                  );
                })}
              </div>

              <div className="mt-10 border-t border-[#231F20]/12 pt-8">
                <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-[#006634]">
                  {federalCropCopy.sideBySide.heading}
                </h3>
                <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <LogoTile
                    asset={agencyMasterLogo}
                    mode={mode}
                    badge={federalCropCopy.sideBySide.agencyLabel}
                    fixedImgHeight="h-44 sm:h-56"
                    onOpen={setLightbox}
                    testId={`tile-sidebyside-${option.id}-agency`}
                  />
                  <LogoTile
                    asset={stacked}
                    mode={mode}
                    badge={option.shortLabel}
                    fixedImgHeight="h-44 sm:h-56"
                    onOpen={setLightbox}
                    testId={`tile-sidebyside-${option.id}-stacked`}
                  />
                </div>
              </div>
            </section>
          );
        })}

        {/* Section 4: Compare all three */}
        <section
          id="compare"
          aria-labelledby="h-compare"
          data-testid="section-compare"
          className="mt-20 scroll-mt-24 border-t-2 border-[#009934] pt-10"
        >
          <h2
            id="h-compare"
            className="text-2xl font-semibold tracking-tight text-[#231F20] sm:text-4xl"
          >
            {federalCropCopy.compare.heading}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <LogoTile
              asset={agencyMasterLogo}
              mode={mode}
              badge={federalCropCopy.compare.agencyLabel}
              fixedImgHeight="h-40 sm:h-48"
              onOpen={setLightbox}
              testId="tile-compare-agency"
            />
            {logoOptions.map((option) => (
              <LogoTile
                key={option.id}
                asset={getStackedVariation(option)}
                mode={mode}
                badge={option.compareLabel}
                fixedImgHeight="h-40 sm:h-48"
                onOpen={setLightbox}
                testId={`tile-compare-${option.id}`}
              />
            ))}
          </div>
        </section>

        {/* Section 5: How to choose & What happens next */}
        <section
          aria-labelledby="h-how-to-choose"
          className="mt-20 grid grid-cols-1 gap-8 border-t-2 border-[#009934] pt-10 lg:grid-cols-2"
        >
          <div className="border border-[#231F20]/15 bg-white p-7 sm:p-9">
            <h2
              id="h-how-to-choose"
              className="text-2xl font-semibold tracking-tight text-[#231F20]"
            >
              {federalCropCopy.howToChoose.heading}
            </h2>
            <ul className="mt-5 space-y-3.5 text-base leading-relaxed text-[#231F20]/85">
              {federalCropCopy.howToChoose.items.map((item) => (
                <li key={item.lead} className="flex items-start gap-3">
                  <span
                    className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#33CB66]"
                    aria-hidden
                  />
                  <span>
                    <strong className="font-semibold text-[#231F20]">{item.lead}</strong>{" "}
                    {item.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border border-[#231F20]/15 bg-white p-7 sm:p-9">
            <h2 className="text-2xl font-semibold tracking-tight text-[#231F20]">
              {federalCropCopy.whatHappensNext.heading}
            </h2>
            <ol className="mt-5 list-decimal space-y-3 pl-5 text-base leading-relaxed text-[#231F20]/85">
              {federalCropCopy.whatHappensNext.steps.map((step, index) => (
                <li key={index}>{step}</li>
              ))}
            </ol>
            <div className="mt-8">
              <a
                href={federalCropCopy.whatHappensNext.ctaHref}
                data-testid="link-choose-direction"
                className="inline-flex min-h-12 items-center gap-2.5 bg-[#006634] px-6 py-3 text-sm font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#009934] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934] focus-visible:ring-offset-2"
              >
                {federalCropCopy.whatHappensNext.ctaLabel}
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-[#231F20]/15 px-5 py-8 text-xs uppercase tracking-[0.22em] text-[#231F20]/65 sm:px-10">
        <span>{federalCropCopy.footer}</span>
      </footer>

      {/* Lightbox Dialog */}
      <DialogPrimitive.Root
        open={Boolean(lightbox)}
        onOpenChange={(open) => {
          if (!open) setLightbox(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#100F0D]/90 backdrop-blur-xs" />
          <DialogPrimitive.Content
            className="fixed inset-4 z-50 m-auto flex max-h-[90dvh] max-w-5xl flex-col overflow-hidden bg-white shadow-2xl focus:outline-none sm:inset-10"
            data-testid="dialog-logo-lightbox"
          >
            {lightbox && (
              <>
                <div className="flex items-center justify-between gap-4 border-b border-[#231F20]/12 bg-[#F2F3F4] px-5 py-3.5">
                  <DialogPrimitive.Title className="text-sm font-semibold text-[#231F20]">
                    {lightbox.label}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Close
                    aria-label="Close"
                    data-testid="button-close-lightbox"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#231F20]/20 bg-white text-[#231F20] transition-colors hover:border-[#009934] hover:text-[#006634] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#009934]"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </DialogPrimitive.Close>
                </div>
                <div
                  style={{
                    backgroundColor:
                      lightbox.mode === "light"
                        ? lightbox.asset.lightBg
                        : lightbox.asset.darkBg,
                  }}
                  className="flex min-h-0 flex-1 items-center justify-center p-8 sm:p-14"
                >
                  <img
                    src={
                      lightbox.mode === "light"
                        ? lightbox.asset.light
                        : lightbox.asset.dark
                    }
                    alt={lightbox.asset.alt}
                    width={lightbox.asset.width}
                    height={lightbox.asset.height}
                    className="max-h-[70dvh] w-auto max-w-full object-contain"
                  />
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
