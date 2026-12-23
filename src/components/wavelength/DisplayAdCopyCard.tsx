import { Image } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SectionCopyButton } from './SectionCopyButton';
import { formatDisplayAdCopy } from '@/lib/export/formatters';
import type { DisplayAdGroup, DisplayText } from '@/types/analysis';

function Asset({ asset, limit }: { asset: DisplayText; limit: number }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border py-3 last:border-0">
      <p className="min-w-0 break-words text-sm text-foreground">{asset.text}</p>
      <Badge variant={asset.text.length <= limit ? 'secondary' : 'destructive'} className="shrink-0 tabular-nums">
        {asset.text.length}/{limit}
      </Badge>
    </div>
  );
}

export function DisplayAdCopyCard({ adGroup }: { adGroup: DisplayAdGroup }) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="flex min-w-0 items-start gap-2 text-base">
            <Image className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="break-words">{adGroup.audienceSegment}</span>
          </CardTitle>
          <SectionCopyButton getText={() => formatDisplayAdCopy([adGroup])} />
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground">Business Name</h4>
          <Asset asset={adGroup.businessName} limit={25} />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground">Short Headlines ({adGroup.shortHeadlines.length})</h4>
          {adGroup.shortHeadlines.map((asset, i) => <Asset key={i} asset={asset} limit={30} />)}
        </div>
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground">Long Headline</h4>
          <Asset asset={adGroup.longHeadline} limit={90} />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-muted-foreground">Descriptions ({adGroup.descriptions.length})</h4>
          {adGroup.descriptions.map((asset, i) => <Asset key={i} asset={asset} limit={90} />)}
        </div>
        {adGroup.testingNotes && (
          <div className="border-t border-border pt-3">
            <h4 className="mb-1 text-xs font-medium text-muted-foreground">Testing Notes</h4>
            <p className="text-sm">{adGroup.testingNotes}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}