import { memo } from 'react';
import { BaseNode } from './BaseNode';
import { Square, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const statusConfig = {
  success: { label: 'Success', icon: CheckCircle2, className: 'bg-sim-running/20 text-sim-running' },
  failure: { label: 'Failure', icon: XCircle, className: 'bg-destructive/20 text-destructive' },
  cancelled: { label: 'Cancelled', icon: Ban, className: 'bg-muted text-muted-foreground' },
};

interface EndNodeProps {
  data: {
    label: string;
    configured: boolean;
    status: 'success' | 'failure' | 'cancelled';
    summary?: string;
  };
  selected?: boolean;
}

export const EndNode = memo<EndNodeProps>(({ data, selected }) => {
  const config = statusConfig[data.status] || statusConfig.success;
  const StatusIcon = config.icon;
  
  return (
    <BaseNode
      nodeType="End"
      icon={<Square className="w-4 h-4" />}
      color="end"
      hasSource={false}
      data={data}
      selected={selected}
    >
      <div className="space-y-2">
        {data.summary && (
          <p className="text-xs text-muted-foreground line-clamp-2">{data.summary}</p>
        )}
        
        <Badge variant="secondary" className={cn('text-[10px] px-1.5 py-0 border-0 gap-1', config.className)}>
          <StatusIcon className="w-3 h-3" />
          {config.label}
        </Badge>
      </div>
    </BaseNode>
  );
});

EndNode.displayName = 'EndNode';
