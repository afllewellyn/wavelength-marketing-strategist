export interface DisplayText {
  text: string;
  charCount: number;
}

export interface DisplayAdGroup {
  audienceSegment: string;
  shortHeadlines: DisplayText[];
  longHeadline: DisplayText;
  descriptions: DisplayText[];
  businessName: DisplayText;
  testingNotes: string;
}

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Incomplete Display ad copy. Please try again.');
  }
  return value as Record<string, unknown>;
}

function text(value: unknown, limit: number): DisplayText {
  const raw = typeof value === 'string' ? value : record(value).text;
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new Error('Incomplete Display ad copy. Please try again.');
  }
  let clipped = raw.trim();
  if (clipped.length > limit) {
    clipped = clipped.slice(0, limit);
    const boundary = clipped.lastIndexOf(' ');
    if (boundary > 0) clipped = clipped.slice(0, boundary);
    clipped = clipped.trimEnd();
  }
  return { text: clipped, charCount: clipped.length };
}

function assets(value: unknown, count: number, limit: number): DisplayText[] {
  if (!Array.isArray(value) || value.length < count) {
    throw new Error('Incomplete Display ad copy. Please try again.');
  }
  return value.slice(0, count).map((item) => text(item, limit));
}

export function normalizeDisplayCopy(value: unknown): DisplayAdGroup[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('Incomplete Display ad copy. Please try again.');
  }
  return value.map((item) => {
    const group = record(item);
    if (typeof group.audienceSegment !== 'string' || !group.audienceSegment.trim()) {
      throw new Error('Incomplete Display audience segment. Please try again.');
    }
    return {
      audienceSegment: group.audienceSegment,
      shortHeadlines: assets(group.shortHeadlines, 5, 30),
      longHeadline: text(group.longHeadline, 90),
      descriptions: assets(group.descriptions, 5, 90),
      businessName: text(group.businessName, 25),
      testingNotes: typeof group.testingNotes === 'string' ? group.testingNotes : '',
    };
  });
}