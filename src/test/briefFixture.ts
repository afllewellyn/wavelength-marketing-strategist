import type { AnalysisResult } from '@/types/analysis';

export const briefFixture: AnalysisResult = {
  websiteAnalysis: {
    valueProposition: 'Connect laboratory teams with reliable scientific equipment.',
    problemSolved: 'Fragmented purchasing and research workflows.',
    targetCustomerType: 'Research teams and laboratory procurement leaders',
    industry: 'Life sciences', pricingSignals: 'Contact sales for pricing',
    buyerAwarenessLevel: 'solution-aware', confidence: 'high', assumptions: [],
  },
  icps: [{
    name: 'Laboratory leaders', type: 'primary',
    demographics: { ageRange: 'Adult professionals', gender: 'All', location: 'United States', income: 'Varies', education: 'Scientific training' },
    psychographics: { values: ['Reliability'], interests: ['Genetics'], lifestyle: 'Research-focused' },
    jobTitles: ['Laboratory Director'], behavioralTraits: ['Evaluates equipment'],
    painPoints: ['Fragmented procurement'], emotionalDrivers: ['Confidence'], reasoning: 'Directly responsible for purchasing.',
  }],
  targetingStrategy: {
    platform: 'youtube', audienceTypes: [{ type: 'Topic targeting', description: 'Reach relevant research content.', priority: 'primary' }],
    interests: ['Biotechnology', 'Genetics'], behaviors: ['Frequent attendees of scientific webinars'],
    keywords: ['laboratory equipment'], placements: ['Relevant science videos'], exclusions: ['Unrelated entertainment'],
    funnelStage: 'cold', funnelReasoning: 'Introduce the offering to qualified researchers.', platformNotes: 'Review relevance before launching.',
    youtubeAudience: [
      { name: 'Pharmaceuticals & Biotech', type: 'interest', matched: true, category: 'topic' },
      { name: 'Genetics', type: 'interest', matched: true, category: 'topic' },
      { name: 'Frequent attendees of scientific webinars', type: 'behavior', matched: false },
    ],
  },
  adCopy: [{ audienceSegment: 'Laboratory leaders', platformFormat: 'YouTube video',
    ads: [{ headline: 'Equip your next discovery', hook: 'Research starts with reliable tools.', primaryText: 'Explore laboratory equipment for your team.', cta: 'Explore equipment', testingVariable: 'Benefit-led messaging' }],
    successSignals: ['High Intent Revenue Opportunities', 'Pipeline Velocity'],
  }],
};
