export function Header() {
  return (
    <header className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="relative mx-auto max-w-4xl px-6 py-10 sm:py-14">
        <div className="mb-8 flex items-center justify-between border-b border-primary-foreground/20 pb-5">
          <div className="flex items-center gap-3">
            <svg viewBox="0 0 48 32" fill="none" className="h-8 w-12" aria-hidden="true">
              <path d="M2 16h5l4-9 7 19 8-24 7 23 5-9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-xs font-medium uppercase tracking-[0.3em]">WAVELENGTH MARKETING STRATEGIST</span>
          </div>
          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-primary-foreground/70 sm:block">CREATE CLARITY BEFORE THE CAMPAIGN</span>
        </div>
        <h1 className="max-w-2xl font-display text-5xl font-normal leading-[1.05] text-primary-foreground sm:text-7xl">
          Find your audience.<br /><span className="italic">Tune your ad strategy.</span>
        </h1>
        <p className="mt-6 max-w-lg text-sm leading-relaxed text-primary-foreground/75">
          Your strategic marketing assistant. Analyze any website and get decision-ready audience insights and platform-native ad copy just from a simple brief.
        </p>
        <div className="mt-8 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-primary-foreground/65">
          <span className="h-px w-8 bg-primary-foreground/40" /> Strategic performance marketing &amp; GTM intelligence
        </div>
      </div>
    </header>
  );
}
