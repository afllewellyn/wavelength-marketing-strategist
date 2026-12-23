import { useState, useCallback, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ExportBar } from '@/components/wavelength/ExportBar';
import { Header } from '@/components/wavelength/Header';
import { AnalysisForm } from '@/components/wavelength/AnalysisForm';
import { ResultsSection } from '@/components/wavelength/ResultsSection';
import { ErrorDisplay } from '@/components/wavelength/ErrorDisplay';
import { analyzeWebsite } from '@/lib/api/analysis';
import type { AnalysisInput, AnalysisState } from '@/types/analysis';

const Index = () => {
  const [state, setState] = useState<AnalysisState>({
    isLoading: false,
    currentStep: 'idle',
  });
  const [showBrief, setShowBrief] = useState(false);
  const briefHeading = useRef<HTMLHeadingElement>(null);
  const inputHeading = useRef<HTMLHeadingElement>(null);
  const hasOpenedBrief = useRef(false);

  useEffect(() => {
    if (showBrief) {
      hasOpenedBrief.current = true;
      briefHeading.current?.focus();
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (hasOpenedBrief.current) {
      inputHeading.current?.focus();
      inputHeading.current?.scrollIntoView({ block: 'start' });
    }
  }, [showBrief]);

  const [lastInput, setLastInput] = useState<AnalysisInput | null>(null);

  const handleSubmit = useCallback(async (input: AnalysisInput) => {
    setShowBrief(false);
    setLastInput(input);
    setState({ isLoading: true, currentStep: 'scraping' });

    const timers: ReturnType<typeof setTimeout>[] = [];
    timers.push(
      setTimeout(() => {
        setState((prev) => (prev.isLoading ? { ...prev, currentStep: 'analyzing' } : prev));
      }, 2000)
    );
    timers.push(
      setTimeout(() => {
        setState((prev) => (prev.isLoading ? { ...prev, currentStep: 'generating' } : prev));
      }, 5000)
    );
    if (['meta', 'google', 'youtube', 'google_display'].includes(input.platform)) {
      timers.push(
        setTimeout(() => {
          setState((prev) => (prev.isLoading ? { ...prev, currentStep: 'validating' } : prev));
        }, 8000)
      );
    }

    try {
      const result = await analyzeWebsite(input);
      timers.forEach(clearTimeout);
      setState({
        isLoading: false,
        currentStep: 'complete',
        result,
      });
      setShowBrief(true);
    } catch (error) {
      timers.forEach(clearTimeout);
      console.error('Analysis failed:', error);
      setState({
        isLoading: false,
        currentStep: 'error',
        error: error instanceof Error ? error.message : 'An unexpected error occurred',
      });
    }
  }, []);


  const handleRetry = useCallback(() => {
    if (lastInput) {
      handleSubmit(lastInput);
    }
  }, [lastInput, handleSubmit]);

  let domain = '';
  if (lastInput) {
    try { domain = new URL(lastInput.websiteUrl).hostname; }
    catch { domain = lastInput.websiteUrl; }
  }
  const platformNames = { meta: 'Meta', tiktok: 'TikTok', youtube: 'YouTube', reddit: 'Reddit', linkedin: 'LinkedIn', google: 'Google Search' };

  return (
    <div className="min-h-screen bg-background">
      {!showBrief && <Header />}
      {showBrief && state.result && (
        <div className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-md">
          <nav aria-label="Brief actions" className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <Button variant="ghost" size="sm" onClick={() => setShowBrief(false)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Edit Inputs
            </Button>
            <div className="min-w-0 text-sm">
              <span className="block max-w-64 truncate font-medium">{domain}</span>
              <span className="text-xs text-muted-foreground">{lastInput && platformNames[lastInput.platform]} Strategy</span>
            </div>
            <ExportBar result={state.result} />
          </nav>
        </div>
      )}
      <main className="mx-auto max-w-4xl px-4 pb-16 sm:px-6">
        {/* Keep the form mounted so all values and uploaded titles survive Edit Inputs. */}
        <div hidden={showBrief} className="space-y-6 pt-8 sm:pt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 ref={inputHeading} tabIndex={-1} className="text-2xl font-medium focus:outline-none">Get a clearer starting point while campaign planning.</h2>
            {state.result && !state.isLoading && (
              <Button variant="outline" size="sm" onClick={() => setShowBrief(true)}>
                View Latest Brief <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
          </div>
          <AnalysisForm onSubmit={handleSubmit} isLoading={state.isLoading} currentStep={state.currentStep} />
          {state.currentStep === 'error' && state.error && (
            <div role="alert"><ErrorDisplay message={state.error} onRetry={handleRetry} /></div>
          )}
        </div>
        {showBrief && state.result && (
          <div className="report-surface space-y-8 pt-10 animate-slide-up">
            <div className="border-b border-border pb-8">
              <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Wavelength / Strategy ready</p>
              <h1 ref={briefHeading} tabIndex={-1} className="text-5xl font-normal focus:outline-none sm:text-6xl">Your executive brief.</h1>
              <p className="mt-3 text-sm text-muted-foreground">Audience insights, platform targeting, and ad copy for {domain}.</p>
            </div>
            <ResultsSection result={state.result} showExportBar={false} />
          </div>
        )}
      </main>
      <footer className="mx-auto flex max-w-4xl items-center justify-between border-t border-border px-6 py-6 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
        <span>Wavelength</span><span>Signal over noise.</span>
      </footer>
    </div>
  );
};

export default Index;
