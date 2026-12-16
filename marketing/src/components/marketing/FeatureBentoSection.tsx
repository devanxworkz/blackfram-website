export function FeatureBentoSection() {
  return (
    <section
      id="features"
      className="bg-contrast-panel text-on-contrast-panel py-section border-y border-[#332d25]"
    >
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-mono text-mono-sm text-accent-soft uppercase">Everything included</span>
          <h2 className="font-headline text-display-md-mobile sm:text-display-md text-on-contrast-panel">
            Six focused tools in one quiet workspace.
          </h2>
          <p className="font-body text-body-lg text-contrast-panel-muted">
            No bloated dashboards or pop-up upsells. Every tool is built to help creators share work and get paid.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <article className="lg:col-span-2 bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">AI Page Generator</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  auto_awesome
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-contrast-panel">
                Structured page copy in seconds
              </h3>
              <p className="font-body text-body-sm text-contrast-panel-muted">
                Generate a clear bio, section headings, and product descriptions tailored to your audience without sounding robotic.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-contrast-panel-muted">Tone:</span>
                <div className="flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-label text-label-sm">
                    Editorial
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-ink border border-[#332d25] text-contrast-panel-muted font-label text-label-sm">
                    Warm
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-ink border border-[#332d25] text-contrast-panel-muted font-label text-label-sm">
                    Direct
                  </span>
                </div>
              </div>
              <div className="p-2.5 rounded bg-ink border border-[#332d25] flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-on-contrast-panel truncate">
                  &ldquo;Documenting slow travel, coastal light, and analog film.&rdquo;
                </span>
                <span className="px-2.5 py-1 rounded bg-accent-soft text-on-accent-soft font-label text-label-sm shrink-0">
                  Apply
                </span>
              </div>
            </div>
          </article>

          <article className="bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">Media Kit</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  article
                </span>
              </div>
              <h3 className="font-title text-headline-sm text-on-contrast-panel">Live brand-ready kit</h3>
              <p className="font-body text-body-sm text-contrast-panel-muted text-balance">
                Share reach, audience split, and rate packages at /media-kit.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded bg-ink">
                  <span className="font-mono text-mono-sm text-contrast-panel-muted block">LAYOUT</span>
                  <span className="font-mono text-mono-md text-on-contrast-panel">Public URL</span>
                </div>
                <div className="p-2 rounded bg-ink">
                  <span className="font-mono text-mono-sm text-contrast-panel-muted block">EXPORT</span>
                  <span className="font-mono text-mono-md text-on-contrast-panel">PDF</span>
                </div>
              </div>
              <div className="flex items-center justify-between text-label-sm font-label text-accent-soft pt-1">
                <span>Reel + Story Bundle</span>
                <span className="font-mono tabular-nums">Rates</span>
              </div>
            </div>
          </article>

          <article className="bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">Products &amp; UPI</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  shopping_bag
                </span>
              </div>
              <h3 className="font-title text-headline-sm text-on-contrast-panel">Sell digital goods</h3>
              <p className="font-body text-body-sm text-contrast-panel-muted text-balance">
                Accept UPI in India or cards globally for presets, guides, and calls.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-on-contrast-panel">Kyoto Film LUTs</span>
                <span className="font-mono text-mono-md text-accent-soft tabular-nums">₹799</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded bg-success-soft text-on-success-soft font-mono text-mono-sm">
                  UPI
                </span>
                <span className="px-2 py-0.5 rounded bg-ink text-contrast-panel-muted font-mono text-mono-sm">
                  Cards
                </span>
              </div>
            </div>
          </article>

          <article className="bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">Analytics</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  bar_chart
                </span>
              </div>
              <h3 className="font-title text-headline-sm text-on-contrast-panel">Calm, clear metrics</h3>
              <p className="font-body text-body-sm text-contrast-panel-muted">
                See page views, link click-through rates, and top referrers.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex flex-col gap-2">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-mono-md text-on-contrast-panel">7d · 30d · 90d</span>
                <span className="font-mono text-mono-sm text-on-success-soft bg-success-soft px-1.5 py-0.5 rounded">
                  Live
                </span>
              </div>
              <div className="flex items-end gap-1.5 h-10 pt-1" aria-hidden="true">
                <div className="flex-1 bg-ink-muted rounded-t h-4 opacity-40" />
                <div className="flex-1 bg-ink-muted rounded-t h-6 opacity-40" />
                <div className="flex-1 bg-ink-muted rounded-t h-5 opacity-40" />
                <div className="flex-1 bg-ink-muted rounded-t h-8 opacity-40" />
                <div className="flex-1 bg-ink-muted rounded-t h-7 opacity-40" />
                <div className="flex-1 bg-accent rounded-t h-10" />
                <div className="flex-1 bg-accent-soft rounded-t h-9" />
              </div>
            </div>
          </article>

          <article className="bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">QR Code</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  qr_code_2
                </span>
              </div>
              <h3 className="font-title text-headline-sm text-on-contrast-panel">Print-ready QR card</h3>
              <p className="font-body text-body-sm text-contrast-panel-muted">
                Download high-res SVG or PNG codes for events, packaging, and pop-ups.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex items-center gap-3">
              <div className="w-12 h-12 rounded bg-bg p-1.5 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 24 24" className="w-full h-full text-ink" fill="currentColor" aria-hidden="true">
                  <path d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm10-2h2v2h-2v-2zm4 0h2v4h-2v-4zm-4 4h2v4h-2v-4zm2 2h4v2h-4v-2z" />
                </svg>
              </div>
              <div className="min-w-0">
                <span className="font-mono text-mono-sm text-on-contrast-panel block truncate">/u/ananya</span>
                <span className="font-label text-label-sm text-contrast-panel-muted">SVG · PNG</span>
              </div>
            </div>
          </article>

          <article className="lg:col-span-2 bg-ink border border-[#332d25] rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-accent-soft uppercase">Brand Enquiries</span>
                <span className="material-symbols-outlined text-[20px] text-accent-soft" aria-hidden="true">
                  mail
                </span>
              </div>
              <h3 className="font-headline text-headline-md text-on-contrast-panel">
                Structured briefs, not scattered DMs
              </h3>
              <p className="font-body text-body-sm text-contrast-panel-muted">
                Collect campaign budgets, timelines, and deliverables right on your page and reply from one inbox.
              </p>
            </div>
            <div className="bg-contrast-panel border border-[#332d25] rounded p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#332d25]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-accent shrink-0" aria-hidden="true" />
                  <span className="font-label text-label-md text-on-contrast-panel truncate">
                    Sample Brand Brief · Spring Campaign
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-accent-soft shrink-0">New</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-body text-body-sm text-contrast-panel-muted truncate">
                  &ldquo;Looking for 2 Reels + Story set next month.&rdquo;
                </span>
                <span className="px-2.5 py-0.5 rounded bg-ink border border-[#332d25] font-label text-label-sm text-on-contrast-panel shrink-0">
                  Reply
                </span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
