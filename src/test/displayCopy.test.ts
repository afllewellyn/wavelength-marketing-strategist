import { describe, expect, it } from 'vitest';
import { normalizeDisplayCopy } from '../../supabase/functions/analyze-website/displayCopy';
import { formatAdCopy } from '@/lib/export/formatters';
import { generateReportCSV } from '@/lib/export/csv';
import type { AnalysisResult } from '@/types/analysis';

const group = () => ({
  audienceSegment: 'Laboratory teams',
  shortHeadlines: Array.from({ length: 6 }, (_, i) => ({ text: `Simplify lab workflows ${i}`, charCount: 999 })),
  longHeadline: { text: 'Simplify your laboratory workflow with integrated scientific instruments', charCount: 999 },
  descriptions: Array.from({ length: 6 }, () => ({ text: 'Explore integrated lab instruments for your research workflow.', charCount: 999 })),
  businessName: { text: 'Thermo Fisher', charCount: 999 },
  testingNotes: 'Compare workflow and instrument angles.',
});

describe('Display copy requirements', () => {
  it('keeps exactly five short headlines, each at most 30 characters', () => {
    const input = group();
    input.shortHeadlines[0].text = 'Simplify your laboratory workflow with integrated instruments';
    const [output] = normalizeDisplayCopy([input]);
    expect(output.shortHeadlines).toHaveLength(5);
    expect(output.shortHeadlines[0].text).toBe('Simplify your laboratory');
    output.shortHeadlines.forEach((h) => {
      expect(h.text.length).toBeLessThanOrEqual(30);
      expect(h.charCount).toBe(h.text.length);
    });
  });
  it('keeps one long headline at most 90 characters', () => {
    const input = group();
    input.longHeadline.text = 'Improve laboratory workflows with integrated instruments for research and scientific discovery across teams';
    const [output] = normalizeDisplayCopy([input]);
    expect(output.longHeadline.text).toBe('Improve laboratory workflows with integrated instruments for research and scientific');
    expect(output.longHeadline.charCount).toBe(output.longHeadline.text.length);
    expect(output.longHeadline.charCount).toBeLessThanOrEqual(90);
  });
  it('keeps exactly five descriptions, each at most 90 characters', () => {
    const input = group();
    input.descriptions[0].text = 'Explore integrated instruments for research and laboratory workflows with a range of scientific equipment.';
    const [output] = normalizeDisplayCopy([input]);
    expect(output.descriptions).toHaveLength(5);
    expect(output.descriptions[0].text).toBe('Explore integrated instruments for research and laboratory workflows with a range of');
    output.descriptions.forEach((d) => expect(d.charCount).toBeLessThanOrEqual(90));
  });
  it('includes the business name and recalculates its count', () => {
    expect(normalizeDisplayCopy([group()])[0].businessName).toEqual({ text: 'Thermo Fisher', charCount: 13 });
  });
  it('rejects incomplete sets instead of inventing missing assets', () => {
    expect(() => normalizeDisplayCopy([{ ...group(), shortHeadlines: [] }])).toThrow('Incomplete Display ad copy');
    expect(() => normalizeDisplayCopy([])).toThrow('Incomplete Display ad copy');
  });
  it('exports Display assets and matched and unmatched audiences', () => {
    const result: AnalysisResult = {
      websiteAnalysis: { valueProposition: '', problemSolved: '', targetCustomerType: '', industry: '', pricingSignals: '', buyerAwarenessLevel: 'solution-aware', confidence: 'high', assumptions: [] },
      icps: [], adCopy: [], displayAdCopy: normalizeDisplayCopy([group()]),
      targetingStrategy: {
        platform: 'google_display', audienceTypes: [], interests: ['Biotechnology'], behaviors: ['Scientific webinars'], placements: [], exclusions: [], funnelStage: 'cold', funnelReasoning: '', platformNotes: '',
        youtubeAudience: [
          { name: 'Pharmaceuticals & Biotech', type: 'interest', matched: true, category: 'topic' },
          { name: 'Scientific webinars', type: 'behavior', matched: false },
        ],
      },
    };
    expect(formatAdCopy([], undefined, result.displayAdCopy)).toContain('Simplify lab workflows 0');
    const csv = generateReportCSV(result);
    expect(csv).toContain('Google Display Audience Selection,Pharmaceuticals & Biotech,interest,Yes,topic');
    expect(csv).toContain('Google Display Audience Selection,Scientific webinars,behavior,No,');
    expect(csv).toContain('Display Ad,Laboratory teams,Business Name,Thermo Fisher,13');
  });
});