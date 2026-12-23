import { beforeEach, describe, expect, it, vi } from 'vitest';
import { analyzeWebsite } from '@/lib/api/analysis';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));

const input = { websiteUrl: 'https://example.com', productDescription: 'Scientific instruments for laboratory teams', platform: 'google_display' as const };
const result = () => ({ targetingStrategy: { platform: 'google_display', interests: ['Biotechnology'], behaviors: ['Genetics'], keywords: ['laboratory instruments'] }, adCopy: [] });

describe('Google Display enrichment', () => {
  beforeEach(() => invoke.mockReset());
  it('uses the YouTube catalog check, never Search keyword demand or Meta', async () => {
    const selections = [{ name: 'Genetics', type: 'behavior', matched: true, category: 'topic' }];
    invoke.mockResolvedValueOnce({ data: { success: true, result: result() }, error: null });
    invoke.mockResolvedValueOnce({ data: { success: true, selections }, error: null });
    const analysis = await analyzeWebsite(input);
    expect(invoke.mock.calls.map(([name]) => name)).toEqual(['analyze-website', 'estimate-youtube-audience']);
    expect(invoke).toHaveBeenLastCalledWith('estimate-youtube-audience', { body: { interests: ['Biotechnology'], behaviors: ['Genetics'] } });
    expect(analysis.targetingStrategy.youtubeAudience).toEqual(selections);
  });
  it('preserves the report when the catalog check is unavailable', async () => {
    invoke.mockResolvedValueOnce({ data: { success: true, result: result() }, error: null });
    invoke.mockResolvedValueOnce({ data: null, error: { message: 'Catalog temporarily unavailable' } });
    const analysis = await analyzeWebsite(input);
    expect(analysis.targetingStrategy.platform).toBe('google_display');
    expect(analysis.targetingStrategy.youtubeAudienceError).toBe('Catalog temporarily unavailable');
  });
});