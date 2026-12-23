import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Sparkles, Upload, Check, X } from 'lucide-react';
import { parseLinkedInTitles } from '@/lib/linkedin/parseTitles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import type { AnalysisInput, Platform } from '@/types/analysis';

const formSchema = z.object({
  websiteUrl: z.string().url('Please enter a valid URL').or(z.string().min(3, 'Please enter a website URL')),
  productDescription: z.string().min(10, 'Please provide at least 10 characters describing your product'),
  platform: z.enum(['meta', 'tiktok', 'youtube', 'reddit', 'linkedin', 'google', 'google_display'] as const),
  brandVoice: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

// Mirrors MAX_LINKEDIN_TITLES in supabase/functions/analyze-website/index.ts — the edge
// function silently truncates beyond this, so we cap and warn here too, before submit,
// rather than showing a "loaded" count that's larger than what actually gets used.
const MAX_LINKEDIN_TITLES = 200;

interface AnalysisFormProps {
  onSubmit: (data: AnalysisInput) => void;
  isLoading: boolean;
  currentStep: string;
}

const platformLabels: Record<Platform, string> = {
  meta: 'Meta (Facebook/Instagram)',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  reddit: 'Reddit',
  linkedin: 'LinkedIn',
  google: 'Google Search',
  google_display: 'Google Display',
};

const stepMessages: Record<string, string> = {
  scraping: 'Fetching website content...',
  analyzing: 'Analyzing your product & market...',
  generating: 'Crafting your marketing strategy...',
};

const validatingMessages: Partial<Record<Platform, string>> = {
  meta: 'Validating audience reach on Meta...',
  google: 'Checking real keyword demand...',
  youtube: 'Validating audience interests on Google Ads...',
  google_display: 'Validating Display audiences on Google Ads...',
};

export function AnalysisForm({ onSubmit, isLoading, currentStep }: AnalysisFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      websiteUrl: '',
      productDescription: '',
      platform: 'meta',
      brandVoice: '',
    },
  });

  const selectedPlatform = watch('platform');

  const [linkedinTitles, setLinkedinTitles] = useState<string[]>([]);
  const [titleFileName, setTitleFileName] = useState<string>('');
  const [titleFileError, setTitleFileError] = useState<string>('');
  const [titleFileWarning, setTitleFileWarning] = useState<string>('');
  const [isParsingTitles, setIsParsingTitles] = useState(false);

  const handleTitleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setTitleFileError('');
    setTitleFileWarning('');
    setIsParsingTitles(true);
    try {
      const parsed = await parseLinkedInTitles(file);
      if (parsed.length === 0) {
        setTitleFileError('No job titles found in that file. Check it has a title column.');
        setLinkedinTitles([]);
        setTitleFileName('');
        return;
      }
      // Truncate to what the edge function will actually use, and say so — otherwise
      // the "N titles loaded" count would overstate what the AI is grounded against.
      const titles = parsed.slice(0, MAX_LINKEDIN_TITLES);
      if (parsed.length > MAX_LINKEDIN_TITLES) {
        setTitleFileWarning(
          `Only the first ${MAX_LINKEDIN_TITLES} titles will be used (${parsed.length} found).`
        );
      }
      setLinkedinTitles(titles);
      setTitleFileName(file.name);
    } catch {
      setTitleFileError('Could not read that file. Use .xlsx, .xls, or .csv.');
      setLinkedinTitles([]);
      setTitleFileName('');
    } finally {
      setIsParsingTitles(false);
    }
  };

  const clearTitleFile = () => {
    setLinkedinTitles([]);
    setTitleFileName('');
    setTitleFileError('');
    setTitleFileWarning('');
  };

  const handleFormSubmit = (data: FormData) => {
    let url = data.websiteUrl.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }
    onSubmit({
      websiteUrl: url,
      productDescription: data.productDescription,
      platform: data.platform,
      brandVoice: data.brandVoice,
      linkedinJobTitles:
        data.platform === 'linkedin' && linkedinTitles.length > 0 ? linkedinTitles : undefined,
    });
  };

  return (
    <Card className="shadow-none border-border">
      <CardHeader className="pb-6 sm:p-8">
        <p className="mb-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground">01 / The starting point</p>
        <CardTitle className="font-display text-3xl font-medium">Start Your Analysis</CardTitle>
        <CardDescription>
          Enter your website, product, and brand details to get tailored marketing insights.
        </CardDescription>
      </CardHeader>
      <CardContent className="sm:px-8 sm:pb-8">
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="websiteUrl">Website URL *</Label>
            <Input
              id="websiteUrl"
              placeholder="example.com"
              {...register('websiteUrl')}
              className="bg-background"
            />
            {errors.websiteUrl && (
              <p className="text-sm text-destructive">{errors.websiteUrl.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="productDescription">Product Description *</Label>
            <Textarea
              id="productDescription"
              placeholder="Describe what your product does and who it's for..."
              rows={3}
              {...register('productDescription')}
              className="bg-background resize-none"
            />
            {errors.productDescription && (
              <p className="text-sm text-destructive">{errors.productDescription.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="platform">Primary Advertising Platform *</Label>
            <Select
              value={selectedPlatform}
              onValueChange={(value: Platform) => setValue('platform', value)}
            >
              <SelectTrigger id="platform" className="bg-background">
                <SelectValue placeholder="Select a platform" />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(platformLabels).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedPlatform === 'linkedin' && (
            <div className="space-y-2">
              <Label htmlFor="linkedinTitles">
                LinkedIn Job-Title List (Optional)
              </Label>
              <p className="text-xs text-muted-foreground">
                Upload your real LinkedIn targeting titles (.xlsx / .csv) and we'll ground job-title
                suggestions to titles that actually exist in your list.
              </p>
              {isParsingTitles ? (
                <div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Reading file…</span>
                </div>
              ) : linkedinTitles.length > 0 ? (
                <div className="flex items-center justify-between gap-2 rounded-md border bg-background px-3 py-2">
                  <span className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="h-4 w-4 text-success" />
                    {titleFileName} — {linkedinTitles.length} titles loaded
                  </span>
                  <Button type="button" variant="ghost" size="sm" aria-label="Remove job-title file" onClick={clearTitleFile}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Input
                    id="linkedinTitles"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleTitleFile}
                    className="bg-background file:mr-2 file:text-sm file:text-muted-foreground"
                  />
                  <Upload className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
              )}
              {titleFileError && <p className="text-sm text-destructive">{titleFileError}</p>}
              {titleFileWarning && <p className="text-sm text-warning">{titleFileWarning}</p>}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="brandVoice">Brand Voice & Messaging Context (Optional)</Label>
            <Textarea
              id="brandVoice"
              placeholder="Describe your brand's tone, vocabulary preferences, or words to avoid..."
              rows={2}
              {...register('brandVoice')}
              className="bg-background resize-none"
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading || isParsingTitles}
            className="w-full h-12 text-base font-medium shadow-warm"
            size="lg"
          >
            {isLoading ? (
              <>
                <span className="wave-loader mr-3" aria-hidden="true">
                  {Array.from({ length: 7 }, (_, i) => <span key={i} />)}
                </span>
                {currentStep === 'validating'
                  ? validatingMessages[selectedPlatform] || 'Validating targeting data...'
                  : stepMessages[currentStep] || 'Analyzing...'}
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Analyze & Generate Strategy
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
