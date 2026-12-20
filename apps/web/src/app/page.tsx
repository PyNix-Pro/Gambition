import { Marginalia, PageHeader, Plate, Caption } from "@gambition/ui";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-[1440px] px-6 py-12 md:px-12 lg:px-16">
      <PageHeader
        folio="FOLIO 00 / GAMBITION"
        title="Gambition"
        deck="A free, verifiable chess study journal — design foundation active."
        meta="v0.1 · Stage 2"
      />
      <div className="mt-10 flex flex-col gap-10 lg:flex-row lg:items-start">
        <div className="min-w-0 max-w-[680px] flex-1 space-y-6">
          <p className="text-base leading-relaxed text-text">
            Milestone 1 Stage 2 installs the editorial typography, accessible OKLCH colour tokens,
            architectural hybrid geometry, Anime.js motion layer, and core primitives. Full Home and
            Study Board product pages begin in Stage 3.
          </p>
          <Plate
            meta={
              <>
                <span>DESIGN FOUNDATION</span>
                <span>0px · 2px · 4px</span>
              </>
            }
            caption={
              <Caption label="Plate 0">
                Architectural hybrid geometry separates structural plates (0px), interactive
                controls (2px), and floating overlays (4px).
              </Caption>
            }
          >
            <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-6">
                <p className="font-mono-tabular text-xs text-text-muted uppercase">Structural</p>
                <p className="font-display mt-1 text-2xl text-text">0 px</p>
              </div>
              <div className="p-6">
                <p className="font-mono-tabular text-xs text-text-muted uppercase">Control</p>
                <p className="font-display mt-1 text-2xl text-text">2 px</p>
              </div>
              <div className="p-6">
                <p className="font-mono-tabular text-xs text-text-muted uppercase">Overlay</p>
                <p className="font-display mt-1 text-2xl text-text">4 px</p>
              </div>
            </div>
          </Plate>
        </div>
        <Marginalia label="Scope">
          <p>No unimplemented product navigation, engine, or account features appear here.</p>
          <p>All colours consume semantic OKLCH tokens rather than raw brand hex values.</p>
        </Marginalia>
      </div>
    </main>
  );
}
